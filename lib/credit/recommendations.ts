import { formatInr } from "@/lib/credit/calculations";
import { getPriorityLabel, getPriorityTier } from "@/lib/credit/priorities";
import type {
  CreditProfile,
  DiagnosisFinding,
  Recommendation,
  UtilisationSummary,
} from "@/lib/types";

function buildStepsForFinding(
  finding: DiagnosisFinding,
  profile: CreditProfile,
  utilisation: UtilisationSummary,
): string[] {
  switch (finding.ruleId) {
    case "paid_loan_showing_active":
      return [
        "Download your latest credit report and check the Accounts section for the loan's status and reported balance.",
        "Locate your loan closure letter (No Objection Certificate / NOC) and final repayment statement showing zero balance.",
        "Raise an online dispute on the credit bureau portal referencing the account status and outstanding balance fields, and notify the lender's grievance desk with your closure proof.",
        "Record the submission date and recheck your report against the 30-calendar-day resolution framework.",
      ];

    case "incorrect_outstanding_balance":
      return [
        "Inspect the Current Balance and Date Reported fields in the Accounts section of your latest credit report.",
        "Compare those figures against your latest lender statement and any recent payment receipts.",
        "Raise a balance-correction dispute via the credit bureau's official online dispute portal and share the statement with the lender's support desk.",
        "Record the submission date and verify the updated balance in your next credit report check.",
      ];

    case "unknown_account":
      return [
        "Open the Accounts section of your latest credit report and note the lender name, account type, and opening date.",
        "Check whether the entry belongs to a co-signed loan, an old retail finance facility, or a lender name different from a merchant brand.",
        "If you still do not recognise it, contact the reporting lender in writing and submit a bureau dispute for verification.",
        "Monitor the dispute status through the official bureau portal and recheck your report once the lender responds.",
      ];

    case "incorrect_late_payment":
      return [
        "Match the reported late-payment month in your credit report against your bank statement or UPI debit confirmation.",
        "Verify whether the payment cleared on or before the statement due date (considering NEFT/cheque cutoff times).",
        "If your proof confirms timely payment, submit a payment-history dispute on the bureau portal and attach the payment receipt for the lender.",
        "Track the 30-calendar-day review period and verify the payment grid in your next report.",
      ];

    case "unknown_enquiry":
      return [
        "Check the Enquiries section of your latest credit report for the querying institution's name and enquiry date.",
        "Confirm whether it corresponds to a pre-approved offer check, BNPL checkout, or partner NBFC behind a fintech app.",
        "If you did not authorise the check, contact the querying institution for clarification and log an enquiry verification dispute with the bureau.",
        "Recheck your report after the review cycle to confirm the outcome.",
      ];

    case "settled_or_written_off":
      return [
        "Check the Account Status field in the Accounts section of your report to confirm whether it reads Settled, Written-off, or Closed.",
        "Verify with your lender whether all principal, interest, and fees were cleared in full or if a portion was waived during settlement.",
        "If you paid in full and hold a closure letter (NOC), raise a dispute with the bureau and lender grievance team to update the status to Closed.",
        "If a partial settlement occurred, ask the lender in writing whether paying the remaining balance would allow an updated Closed status.",
      ];

    case "payment_management_risk":
      if (profile.paymentBehaviour === "recent_missed_payment") {
        return [
          "Check the exact overdue amount and due date on your lender app or latest statement.",
          "Pay the overdue EMI or card bill as soon as your essential expenses allow to stop further days-past-due reporting.",
          "Enable auto-debit or set a recurring calendar reminder 3 days before every monthly due date.",
          "Confirm the payment reflects on your next statement and avoid missed cycles going forward.",
        ];
      }
      if (profile.paymentBehaviour === "minimum_due_only") {
        return [
          "Review your credit card statement to see the difference between the Minimum Amount Due and Total Amount Due.",
          "Pay more than the minimum due each month from available surplus without taking another loan.",
          "Pause discretionary card spends until your revolving balance trends downward.",
          "Set up reminders 3 days before the due date so every payment is on time.",
        ];
      }
      return [
        "List all active loan EMI dates and credit card billing due dates in one place.",
        "Turn on auto-debit or bank standing instructions for at least the due amount, with a 3-day reminder buffer.",
        "Check after your due date that each debit cleared successfully.",
      ];

    case "high_utilisation":
      return [
        `Your current card utilisation is ${utilisation.percent}% (${formatInr(utilisation.currentBalanceInr)} on a ${formatInr(utilisation.creditLimitInr)} limit).`,
        utilisation.paydownNeededInr > 0
          ? `To reach your selected ${utilisation.targetPercent}% planning target (${formatInr(utilisation.targetBalanceInr)}), your balance would need to decrease by ${formatInr(utilisation.paydownNeededInr)}.`
          : `Your current balance already meets your selected ${utilisation.targetPercent}% planning target.`,
        "Consider paying down part of the balance before the monthly statement generation date if affordable, without borrowing or cutting essential household spending.",
        "Revisit your utilisation percentage after the next statement generates.",
      ];

    case "concerning_enquiries":
      return [
        "Hold off on submitting new credit card or personal loan applications for the next 3 to 6 months.",
        "Focus on keeping existing card balances low and all payments on schedule.",
        "When you do need credit later, compare eligibility criteria first rather than applying to multiple lenders at once.",
      ];

    case "oldest_card_closure_risk":
      return [
        "Check your remaining cards' limits before closing an old card so your overall utilisation does not jump unexpectedly.",
        "If an annual fee is the reason for closing, ask the bank whether the card can be converted to a lifetime-free variant or fee-waiver tier.",
        "If you still decide to close the card, ensure its balance is ₹0 and confirm the closure in writing (NOC/closure email).",
      ];
  }
}

/**
 * Generate structured Recommendation objects for each ranked DiagnosisFinding.
 */
export function buildRecommendations(
  findings: DiagnosisFinding[],
  profile: CreditProfile,
  utilisation: UtilisationSummary,
): Recommendation[] {
  return findings.map((finding) => {
    const tier = getPriorityTier(finding, profile);
    return {
      id: `rec-${finding.ruleId}`,
      findingId: finding.id,
      ruleId: finding.ruleId,
      category: finding.category,
      severity: finding.severity,
      priority: finding.priorityRank,
      priorityLabel: getPriorityLabel(tier, finding.ruleId),
      title: finding.title,
      whyItMatters: finding.whyItMatters,
      relevantInput: finding.evidenceFromInput,
      recommendedAction: finding.recommendedNextAction,
      supportingInformation: finding.supportingInformation,
      steps: buildStepsForFinding(finding, profile, utilisation),
      suggestedFollowUp: finding.followUpSuggestion,
    };
  });
}
