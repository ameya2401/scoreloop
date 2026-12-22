import { describe, expect, it } from "vitest";
import { buildCalendarEventIcs } from "@/lib/credit/calendar";
import {
  calculateMonthlyPaydownPlan,
  getNextStatementReminderDate,
} from "@/lib/credit/calculations";
import { diagnoseCreditProfile } from "@/lib/credit/engine";
import {
  buildDefaultDisputeInputFromProfile,
  CIR_SECTION_GUIDE,
  DISCREPANCY_GUIDANCE,
  generateDisputeMessage,
  OFFICIAL_DISPUTE_PORTALS,
} from "@/lib/dispute-template";
import {
  createInitialState,
  loadWorkspaceState,
  saveWorkspaceState,
  type StorageBackend,
} from "@/lib/storage";
import type { CreditProfile } from "@/lib/types";
import { validateProfileInput } from "@/lib/validation";

function createMemoryStorage(): StorageBackend {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("Item 1: Pure RFC 5545 .ics calendar generation", () => {
  it("generates a valid all-day .ics event across month boundaries and escapes special characters", () => {
    const ics = buildCalendarEventIcs(
      {
        uid: "day30-check",
        title: "ScoreLoop: Day-30 checkpoint, verify report; recheck",
        dateIso: "2026-12-31",
        description: "Line 1\nLine 2; check ABCDE1234F safely",
      },
      new Date("2026-12-22T12:00:00.000Z"),
    );

    expect(ics).not.toBeNull();
    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261231\r\n");
    expect(ics).toContain("DTEND;VALUE=DATE:20270101\r\n");
    expect(ics).toContain(
      "SUMMARY:ScoreLoop: Day-30 checkpoint\\, verify report\\; recheck\r\n",
    );
    expect(ics).toContain("DESCRIPTION:Line 1\\nLine 2\\; check [REDACTED] safely\r\n");
    expect(ics).not.toContain("ABCDE1234F");
    expect(ics).toContain("END:VCALENDAR\r\n");
  });

  it("returns null for invalid ISO dates", () => {
    expect(
      buildCalendarEventIcs({
        uid: "bad",
        title: "Invalid",
        dateIso: "2026-02-30",
        description: "Test",
      }),
    ).toBeNull();
  });
});

describe("Item 2: Statement-date timing & monthly paydown split", () => {
  it("clamps day 31 safely to February month-end and advances when cutoff passed", () => {
    const feb = getNextStatementReminderDate(31, "2026-02-10", 2);
    expect(feb).toEqual({
      statementDayOfMonth: 31,
      nextStatementDate: "2026-02-28",
      payBeforeDate: "2026-02-26",
    });

    // If today is 2026-02-27, the 2026-02-26 cutoff passed, so move to March 31
    const rolled = getNextStatementReminderDate(31, "2026-02-27", 2);
    expect(rolled).toEqual({
      statementDayOfMonth: 31,
      nextStatementDate: "2026-03-31",
      payBeforeDate: "2026-03-29",
    });

    expect(getNextStatementReminderDate(0, "2026-02-10")).toBeNull();
    expect(getNextStatementReminderDate(32, "2026-02-10")).toBeNull();
  });

  it("splits total paydown across monthly billing cycles accurately", () => {
    expect(calculateMonthlyPaydownPlan(27500, 10000)).toEqual({
      cyclesNeeded: 3,
      monthlyPaymentInr: 10000,
      finalCyclePaymentInr: 7500,
    });

    expect(calculateMonthlyPaydownPlan(20000, 10000)).toEqual({
      cyclesNeeded: 2,
      monthlyPaymentInr: 10000,
      finalCyclePaymentInr: 10000,
    });

    expect(calculateMonthlyPaydownPlan(0, 10000)).toBeNull();
    expect(calculateMonthlyPaydownPlan(27500, 0)).toBeNull();
  });

  it("persists optional statementDayOfMonth and monthlyPaydownBudgetInr in localStorage", () => {
    const storage = createMemoryStorage();
    const state = {
      ...createInitialState(),
      statementDayOfMonth: 15,
      monthlyPaydownBudgetInr: 9500,
    };

    expect(saveWorkspaceState(state, storage)).toBeNull();
    const reloaded = loadWorkspaceState(storage);
    expect(reloaded.error).toBeNull();
    expect(reloaded.state.statementDayOfMonth).toBe(15);
    expect(reloaded.state.monthlyPaydownBudgetInr).toBe(9500);
  });
});

describe("Item 3 & 4: CIR guide, settled/written-off status, and oldest-card rule", () => {
  it("provides CIR lookup guide and official https portal links", () => {
    expect(CIR_SECTION_GUIDE.length).toBeGreaterThanOrEqual(4);
    expect(
      CIR_SECTION_GUIDE.some((item) => item.section.includes("DPD")),
    ).toBe(true);
    expect(OFFICIAL_DISPUTE_PORTALS.length).toBeGreaterThanOrEqual(4);
    for (const portal of OFFICIAL_DISPUTE_PORTALS) {
      expect(portal.url.startsWith("https://")).toBe(true);
    }
  });

  it("diagnoses settled_or_written_off and oldest_card_closure_risk deterministically", () => {
    const profile: CreditProfile = {
      id: "settled-check",
      label: "Settled Test",
      isDemo: false,
      creditCardLimitInr: 50000,
      outstandingCardBalanceInr: 10000,
      paymentBehaviour: "always_on_time",
      recentEnquiriesCount: 1,
      consideringClosingOldestCard: true,
      discrepancyType: "settled_or_written_off",
      reportedAccount: {
        accountType: "Personal Loan",
        reportedStatus: "settled",
        reportedOutstandingInr: 0,
        userStatedSituation: "Paid full closure dues later.",
      },
      updatedAt: "2026-12-22T00:00:00.000Z",
    };

    const diagnosis = diagnoseCreditProfile(profile, 30);
    expect(diagnosis.findings.map((f) => f.ruleId)).toEqual([
      "settled_or_written_off",
      "oldest_card_closure_risk",
    ]);
    expect(diagnosis.findings[0].category).toBe("report_accuracy");
    expect(diagnosis.findings[0].severity).toBe("high");
    expect(diagnosis.findings[1].category).toBe("behavioural");
    expect(diagnosis.findings[1].severity).toBe("low");

    const draft = generateDisputeMessage(
      buildDefaultDisputeInputFromProfile(profile),
    );
    expect(draft).toContain(
      DISCREPANCY_GUIDANCE.settled_or_written_off.label,
    );
    expect(draft).toContain("Personal Loan");
  });

  it("validates and persists consideringClosingOldestCard and settled discrepancy", () => {
    const validated = validateProfileInput({
      creditScoreText: "705",
      creditCardLimitText: "60000",
      outstandingBalanceText: "12000",
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "1",
      consideringClosingOldestCard: true,
      discrepancyType: "settled_or_written_off",
      discrepancyAccountType: "Credit Card",
      discrepancyOutstandingText: "0",
      discrepancyNote: "Paid in full with NOC",
    });

    expect(validated.valid).toBe(true);
    expect(validated.profile?.consideringClosingOldestCard).toBe(true);
    expect(validated.profile?.reportedAccount?.reportedStatus).toBe("settled");

    const storage = createMemoryStorage();
    const state = {
      ...createInitialState(),
      profile: validated.profile,
    };
    saveWorkspaceState(state, storage);
    const reloaded = loadWorkspaceState(storage);
    expect(reloaded.state.profile?.consideringClosingOldestCard).toBe(true);
    expect(reloaded.state.profile?.reportedAccount?.reportedStatus).toBe(
      "settled",
    );
  });
});
