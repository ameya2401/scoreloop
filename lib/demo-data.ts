import type { CreditProfile } from "@/lib/types";

/**
 * Fictional synthetic demo profile for demonstrating ScoreLoop without
 * entering personal financial data. All values are synthetic.
 */
export function createRohanDemoProfile(): CreditProfile {
  return {
    id: "demo-rohan",
    label: "Rohan (Fictional Demo Profile)",
    isDemo: true,
    creditScore: 682,
    creditCardLimitInr: 50000,
    outstandingCardBalanceInr: 42500,
    paymentBehaviour: "always_on_time",
    recentEnquiriesCount: 1,
    discrepancyType: "paid_loan_showing_active",
    reportedAccount: {
      accountType: "Personal Loan",
      reportedStatus: "active",
      reportedOutstandingInr: 8000,
      userStatedSituation:
        "The personal loan was fully repaid, yet the credit report still lists it as active with ₹8,000 outstanding.",
    },
    updatedAt: "2026-12-17T00:00:00.000Z",
  };
}
