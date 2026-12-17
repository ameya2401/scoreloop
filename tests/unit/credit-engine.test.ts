import { describe, expect, it } from "vitest";
import {
  calculateUtilisationPercent,
  calculateUtilisationSummary,
} from "@/lib/credit/calculations";
import { diagnoseCreditProfile } from "@/lib/credit/engine";
import { createRohanDemoProfile } from "@/lib/demo-data";
import type { CreditProfile } from "@/lib/types";

function makeProfile(overrides: Partial<CreditProfile> = {}): CreditProfile {
  return {
    id: "test-profile",
    label: "Test Profile",
    isDemo: false,
    creditScore: 740,
    creditCardLimitInr: 100000,
    outstandingCardBalanceInr: 15000,
    paymentBehaviour: "always_on_time",
    recentEnquiriesCount: 0,
    discrepancyType: "none",
    updatedAt: "2026-12-17T00:00:00.000Z",
    ...overrides,
  };
}

describe("Credit utilisation calculations", () => {
  it("calculates 42,500 / 50,000 utilisation accurately as 85%", () => {
    const percent = calculateUtilisationPercent(42500, 50000);
    expect(percent).toBe(85);

    const summary = calculateUtilisationSummary(42500, 50000, 30);
    expect(summary.percent).toBe(85);
    expect(summary.targetBalanceInr).toBe(15000);
    expect(summary.paydownNeededInr).toBe(27500);
    expect(summary.isOverLimit).toBe(false);
  });

  it("handles zero credit limit safely without NaN or Infinity", () => {
    const percent = calculateUtilisationPercent(0, 0);
    expect(percent).toBeNull();

    const summary = calculateUtilisationSummary(5000, 0, 30);
    expect(summary.percent).toBeNull();
    expect(summary.targetBalanceInr).toBe(0);
    expect(summary.paydownNeededInr).toBe(0);
    expect(summary.isOverLimit).toBe(false);
  });

  it("handles zero balance cleanly", () => {
    const summary = calculateUtilisationSummary(0, 50000, 30);
    expect(summary.percent).toBe(0);
    expect(summary.targetBalanceInr).toBe(15000);
    expect(summary.paydownNeededInr).toBe(0);
    expect(summary.isOverLimit).toBe(false);
  });

  it("recalculates paydown accurately for a custom selected utilisation target", () => {
    const summaryAt20 = calculateUtilisationSummary(42500, 50000, 20);
    expect(summaryAt20.targetPercent).toBe(20);
    expect(summaryAt20.targetBalanceInr).toBe(10000);
    expect(summaryAt20.paydownNeededInr).toBe(32500);

    const summaryAt10 = calculateUtilisationSummary(42500, 50000, 10);
    expect(summaryAt10.targetBalanceInr).toBe(5000);
    expect(summaryAt10.paydownNeededInr).toBe(37500);
  });

  it("handles balance greater than limit as over-limit > 100%", () => {
    const summary = calculateUtilisationSummary(55000, 50000, 30);
    expect(summary.percent).toBe(110);
    expect(summary.isOverLimit).toBe(true);
    expect(summary.paydownNeededInr).toBe(40000);

    const diagnosis = diagnoseCreditProfile(
      makeProfile({
        creditCardLimitInr: 50000,
        outstandingCardBalanceInr: 55000,
        overLimitExplanation: "Accrued annual fee and interest",
      }),
    );

    const utilFinding = diagnosis.findings.find(
      (f) => f.ruleId === "high_utilisation",
    );
    expect(utilFinding).toBeDefined();
    expect(utilFinding?.severity).toBe("high");
    expect(utilFinding?.title).toContain("exceeds credit limit");
  });
});

describe("Credit diagnosis rules & priority ordering", () => {
  it("diagnoses Rohan demo profile with paid-loan discrepancy first and 85% utilisation second", () => {
    const rohan = createRohanDemoProfile();
    const diagnosis = diagnoseCreditProfile(rohan, 30);

    expect(diagnosis.utilisation.percent).toBe(85);
    expect(diagnosis.utilisation.paydownNeededInr).toBe(27500);
    expect(diagnosis.summary.totalIssues).toBe(2);
    expect(diagnosis.summary.accuracyIssuesCount).toBe(1);
    expect(diagnosis.summary.behaviouralIssuesCount).toBe(1);

    expect(diagnosis.findings[0].ruleId).toBe("paid_loan_showing_active");
    expect(diagnosis.findings[0].priorityRank).toBe(1);
    expect(diagnosis.findings[0].recommendedNextAction.toLowerCase()).toContain(
      "closure letter",
    );

    expect(diagnosis.findings[1].ruleId).toBe("high_utilisation");
    expect(diagnosis.findings[1].priorityRank).toBe(2);
    expect(diagnosis.recommendations[0].steps.length).toBeGreaterThanOrEqual(3);
  });

  it("flags missed payment with high severity and explains repayment consistency", () => {
    const diagnosis = diagnoseCreditProfile(
      makeProfile({ paymentBehaviour: "recent_missed_payment" }),
    );

    const missed = diagnosis.findings.find(
      (f) => f.ruleId === "payment_management_risk",
    );
    expect(missed).toBeDefined();
    expect(missed?.severity).toBe("high");
    expect(missed?.whyItMatters.toLowerCase()).toContain("repayment consistency");
  });

  it("flags unknown enquiry conservatively without auto-classifying as fraud or guaranteeing removal", () => {
    const diagnosis = diagnoseCreditProfile(
      makeProfile({
        discrepancyType: "unknown_enquiry",
        recentEnquiriesCount: 2,
      }),
    );

    const enquiryFinding = diagnosis.findings.find(
      (f) => f.ruleId === "unknown_enquiry",
    );
    expect(enquiryFinding).toBeDefined();
    expect(enquiryFinding?.category).toBe("report_accuracy");
    expect(enquiryFinding?.title.toLowerCase()).not.toContain("fraud");
    expect(enquiryFinding?.whyItMatters.toLowerCase()).not.toContain("fraud");
    expect(enquiryFinding?.recommendedNextAction.toLowerCase()).not.toContain(
      "guaranteed",
    );
  });

  it("supports missing optional credit score without errors", () => {
    const diagnosis = diagnoseCreditProfile(
      makeProfile({
        creditScore: undefined,
        creditCardLimitInr: 40000,
        outstandingCardBalanceInr: 20000,
      }),
    );

    expect(diagnosis.utilisation.percent).toBe(50);
    expect(diagnosis.summary.totalIssues).toBe(1);
    expect(diagnosis.recommendations[0].ruleId).toBe("high_utilisation");
  });

  it("orders priorities consistently: accuracy > missed payment > high utilisation > payment habits > enquiries", () => {
    const diagnosis = diagnoseCreditProfile(
      makeProfile({
        creditCardLimitInr: 50000,
        outstandingCardBalanceInr: 45000,
        paymentBehaviour: "recent_missed_payment",
        recentEnquiriesCount: 6,
        discrepancyType: "unknown_account",
      }),
    );

    expect(diagnosis.findings.map((f) => f.ruleId)).toEqual([
      "unknown_account",
      "payment_management_risk",
      "high_utilisation",
      "concerning_enquiries",
    ]);
    expect(diagnosis.findings.map((f) => f.priorityRank)).toEqual([1, 2, 3, 4]);
  });

  it("never claims estimated score point gains in any recommendation", () => {
    const diagnosis = diagnoseCreditProfile(createRohanDemoProfile());
    const text = JSON.stringify(diagnosis);
    expect(text).not.toMatch(/\+\d+\s*points/i);
  });
});
