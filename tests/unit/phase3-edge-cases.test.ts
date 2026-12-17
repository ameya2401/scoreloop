import { describe, expect, it } from "vitest";
import {
  calculateUtilisationSummary,
  clampTargetUtilisationPercent,
} from "@/lib/credit/calculations";
import { diagnoseCreditProfile } from "@/lib/credit/engine";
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

describe("Phase 3 edge cases & financial accuracy", () => {
  it("clamps invalid target utilisation percentages safely", () => {
    expect(clampTargetUtilisationPercent(-10)).toBe(5);
    expect(clampTargetUtilisationPercent(0)).toBe(5);
    expect(clampTargetUtilisationPercent(150)).toBe(50);
    expect(clampTargetUtilisationPercent(Number.NaN)).toBe(30);
    expect(clampTargetUtilisationPercent(Number.POSITIVE_INFINITY)).toBe(30);
  });

  it("handles no-credit-card profile (0 limit, 0 balance) cleanly", () => {
    const profile: CreditProfile = {
      id: "no-card",
      label: "No Card",
      isDemo: false,
      creditCardLimitInr: 0,
      outstandingCardBalanceInr: 0,
      paymentBehaviour: "always_on_time",
      recentEnquiriesCount: 0,
      discrepancyType: "none",
      updatedAt: "2026-12-17T00:00:00.000Z",
    };

    const diagnosis = diagnoseCreditProfile(profile, 30);
    expect(diagnosis.utilisation.percent).toBeNull();
    expect(diagnosis.utilisation.paydownNeededInr).toBe(0);
    expect(diagnosis.summary.totalIssues).toBe(0);
  });

  it("handles zero limit with leftover balance safely without NaN", () => {
    const summary = calculateUtilisationSummary(5000, 0, 30);
    expect(summary.percent).toBeNull();
    expect(summary.paydownNeededInr).toBe(0);
    expect(summary.isOverLimit).toBe(false);
  });

  it("handles incomplete optional discrepancy fields safely", () => {
    const result = validateProfileInput({
      creditScoreText: "",
      creditCardLimitText: "40000",
      outstandingBalanceText: "10000",
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "0",
      discrepancyType: "unknown_account",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    });

    expect(result.valid).toBe(true);
    expect(result.profile?.reportedAccount?.accountType).toBe("Reported Account");
    const diagnosis = diagnoseCreditProfile(result.profile!, 30);
    expect(diagnosis.summary.totalIssues).toBe(1);
    expect(diagnosis.findings[0].ruleId).toBe("unknown_account");
  });

  it("preserves priority ordering and zero point predictions when multiple issues fire", () => {
    const profile: CreditProfile = {
      id: "multi",
      label: "Multi Issue",
      isDemo: false,
      creditScore: 610,
      creditCardLimitInr: 50000,
      outstandingCardBalanceInr: 45000,
      paymentBehaviour: "recent_missed_payment",
      recentEnquiriesCount: 5,
      discrepancyType: "incorrect_outstanding_balance",
      reportedAccount: {
        accountType: "Personal Loan",
        reportedStatus: "active",
        reportedOutstandingInr: 12000,
        userStatedSituation: "Actual remaining balance is lower.",
      },
      updatedAt: "2026-12-17T00:00:00.000Z",
    };

    const diagnosis = diagnoseCreditProfile(profile, 30);
    expect(diagnosis.findings.map((f) => f.ruleId)).toEqual([
      "incorrect_outstanding_balance",
      "payment_management_risk",
      "high_utilisation",
      "concerning_enquiries",
    ]);

    const serialized = JSON.stringify(diagnosis);
    expect(serialized).not.toMatch(/\+\d+\s*points?/i);
  });

  it("persists very long custom dispute messages without crashing", () => {
    const storage = createMemoryStorage();
    const state = createInitialState();
    const longMsg = "Dispute detail line.\n".repeat(400);
    state.dispute.customMessage = longMsg;

    expect(saveWorkspaceState(state, storage)).toBeNull();
    const loaded = loadWorkspaceState(storage);
    expect(loaded.error).toBeNull();
    expect(loaded.state.dispute.customMessage).toBe(longMsg);
  });
});
