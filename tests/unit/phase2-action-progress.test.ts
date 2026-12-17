import { describe, expect, it } from "vitest";
import {
  sanitizeAnalyticsProperties,
  trackEvent,
  type AnalyticsTransport,
} from "@/lib/analytics";
import {
  addCalendarDaysIso,
  calculateDaysElapsed,
  getNextRbiReportingReferenceDates,
} from "@/lib/credit/calculations";
import { createRohanDemoProfile } from "@/lib/demo-data";
import {
  buildDefaultDisputeInputFromProfile,
  DISCREPANCY_GUIDANCE,
  generateDisputeMessage,
} from "@/lib/dispute-template";
import {
  createInitialState,
  loadWorkspaceState,
  saveWorkspaceState,
  STORAGE_KEY,
  type StorageBackend,
} from "@/lib/storage";

function createMemoryStorage(initial: Record<string, string> = {}): StorageBackend {
  const store = new Map<string, string>(Object.entries(initial));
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

describe("Dispute template generation and discrepancy guidance", () => {
  it("provides paid-loan evidence checklist including NOC, receipt, lender statement, and report section", () => {
    const checklist =
      DISCREPANCY_GUIDANCE.paid_loan_showing_active.evidenceChecklist;
    const joined = checklist.join(" ").toLowerCase();
    expect(joined).toContain("noc");
    expect(joined).toContain("payment receipt");
    expect(joined).toContain("lender statement");
    expect(joined).toContain("credit-report");
  });

  it("uses explicit placeholders and never fabricates user facts when fields are blank", () => {
    const message = generateDisputeMessage({
      discrepancyType: "incorrect_outstanding_balance",
    });

    expect(message).toContain("[LENDER_OR_CREDIT_BUREAU_NAME]");
    expect(message).toContain("[ACCOUNT_TYPE]");
    expect(message).toContain("[CORRECT_INFORMATION_PER_YOUR_RECORDS]");
    expect(message).toContain("[DATE_OF_REPAYMENT_OR_EVENT]");
    expect(message).toContain("[YOUR_ACCOUNT_OR_ENQUIRY_REFERENCE_FROM_REPORT]");
    expect(message).not.toContain("ScoreLoop will resolve");
  });

  it("populates Rohan demo profile defaults without inventing account IDs", () => {
    const rohan = createRohanDemoProfile();
    const defaults = buildDefaultDisputeInputFromProfile(rohan);
    const message = generateDisputeMessage(defaults);

    expect(message).toContain("Personal Loan");
    expect(message).toContain("8,000");
    expect(message).toContain("[LENDER_OR_CREDIT_BUREAU_NAME]");
    expect(message).toContain("[DATE_OF_REPAYMENT_OR_EVENT]");
  });
});

describe("RBI reporting reference dates and dispute timeline math", () => {
  it("computes the next 4 RBI reference dates (9th, 16th, 23rd, month-end) accurately across month boundaries", () => {
    const dates = getNextRbiReportingReferenceDates("2026-07-20", 4);
    expect(dates).toEqual([
      {
        date: "2026-07-23",
        cycleLabel: "23rd of month",
        submissionType: "Incremental update",
      },
      {
        date: "2026-07-31",
        cycleLabel: "Last day of month",
        submissionType: "Full monthly file",
      },
      {
        date: "2026-08-09",
        cycleLabel: "9th of month",
        submissionType: "Incremental update",
      },
      {
        date: "2026-08-16",
        cycleLabel: "16th of month",
        submissionType: "Incremental update",
      },
    ]);
  });

  it("handles February and leap-year month-end reference dates accurately", () => {
    const nonLeap = getNextRbiReportingReferenceDates("2026-02-24", 1);
    expect(nonLeap[0].date).toBe("2026-02-28");

    const leap = getNextRbiReportingReferenceDates("2028-02-24", 1);
    expect(leap[0].date).toBe("2028-02-29");
  });

  it("calculates 30-day checkpoint and days elapsed safely", () => {
    expect(addCalendarDaysIso("2026-07-01", 30)).toBe("2026-07-31");
    expect(calculateDaysElapsed("2026-07-01", "2026-07-15")).toBe(14);
    expect(calculateDaysElapsed("2026-07-20", "2026-07-10")).toBe(0);
  });
});

describe("Phase 2 localStorage persistence", () => {
  it("persists all 6 action statuses, dispute records, and report recheck answers", () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    state.profile = createRohanDemoProfile();
    state.actionStatuses = {
      "rec-paid_loan_showing_active": {
        status: "verification_needed",
        updatedAt: "2026-12-17T10:00:00.000Z",
      },
      "rec-high_utilisation": {
        status: "in_progress",
        updatedAt: "2026-12-17T10:05:00.000Z",
      },
    };
    state.dispute = {
      ...state.dispute,
      status: "submitted",
      discrepancyType: "paid_loan_showing_active",
      submissionDate: "2026-12-01",
      regulatoryCheckpointDate: "2026-12-31",
      followUpDate: "2026-12-31",
      evidenceChecked: {
        "Loan closure letter or No Objection Certificate (NOC)": true,
      },
    };
    state.recheck = {
      rechecked: true,
      recheckCount: 1,
      recheckedDate: "2026-12-17",
      outcome: "corrected",
      accountChanged: "yes",
      markedClosed: "yes",
      outstandingCorrected: "yes",
      stillUnresolved: "no",
      disputeRejected: "no",
    };

    expect(saveWorkspaceState(state, storage)).toBeNull();
    const reloaded = loadWorkspaceState(storage);
    expect(reloaded.error).toBeNull();
    expect(
      reloaded.state.actionStatuses["rec-paid_loan_showing_active"].status,
    ).toBe("verification_needed");
    expect(reloaded.state.dispute.regulatoryCheckpointDate).toBe("2026-12-31");
    expect(reloaded.state.recheck.outcome).toBe("corrected");
    expect(reloaded.state.recheck.recheckCount).toBe(1);
  });

  it("maps legacy Phase 1 'pending' action status cleanly to 'not_started'", () => {
    const storage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        version: 1,
        profile: null,
        targetUtilisationPercent: 30,
        actionStatuses: {
          "rec-high_utilisation": { status: "pending" },
        },
        dispute: { status: "not_started", fieldToCheck: "" },
        recheck: { rechecked: false, outcome: "pending" },
        experimentVariant: "B_top_priority_first",
      }),
    });

    const loaded = loadWorkspaceState(storage);
    expect(
      loaded.state.actionStatuses["rec-high_utilisation"].status,
    ).toBe("not_started");
  });
});

describe("Privacy-safe analytics wrapper", () => {
  it("strips scores, balances, limits, PAN, names, and dispute message content", () => {
    const sanitized = sanitizeAnalyticsProperties({
      creditScore: 682,
      balance: 42500,
      creditLimit: 50000,
      pan: "ABCDE1234F",
      name: "Rohan",
      loanId: "LN998877",
      disputeMessage: "Full draft text",
      discrepancy_category: "paid_loan_showing_active",
      finding_count: 2,
      is_demo: true,
    });

    expect(sanitized).toEqual({
      discrepancy_category: "paid_loan_showing_active",
      finding_count: 2,
      is_demo: true,
    });
  });

  it("rejects PAN or Aadhaar patterns even if placed in allowed string keys", () => {
    const sanitized = sanitizeAnalyticsProperties({
      action_kind: "ABCDE1234F",
      discrepancy_category: "1234 5678 9012",
      experiment_variant: "B_top_priority_first",
    });

    expect(sanitized).toEqual({
      experiment_variant: "B_top_priority_first",
    });
  });

  it("dispatches only sanitized properties and degrades gracefully on transport errors", () => {
    const captured: Array<{ event: string; props: Record<string, unknown> }> =
      [];
    const mockTransport: AnalyticsTransport = {
      send(event, props) {
        captured.push({ event, props });
      },
    };

    trackEvent(
      "report_rechecked",
      {
        recheck_outcome: "corrected",
        creditScore: 682,
        outstandingBalance: 42500,
      },
      mockTransport,
    );

    expect(captured).toEqual([
      {
        event: "report_rechecked",
        props: { recheck_outcome: "corrected" },
      },
    ]);

    const failingTransport: AnalyticsTransport = {
      send() {
        throw new Error("Network blocked");
      },
    };
    expect(
      trackEvent("action_viewed", { is_demo: false }, failingTransport),
    ).toBeNull();
  });
});
