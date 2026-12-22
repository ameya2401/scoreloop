import { formatInr } from "@/lib/credit/calculations";
import type {
  CreditProfile,
  DiagnosisFinding,
  UtilisationSummary,
} from "@/lib/types";

/**
 * Evaluate deterministic credit rules against a validated CreditProfile.
 * Returns unranked DiagnosisFinding items; sorting is handled by priorities.ts.
 */
export function evaluateCreditRules(
  profile: CreditProfile,
  utilisation: UtilisationSummary,
): Omit<DiagnosisFinding, "priorityRank">[] {
  const findings: Omit<DiagnosisFinding, "priorityRank">[] = [];

  // Rule 1: Fully repaid loan still showing active / outstanding
  if (profile.discrepancyType === "paid_loan_showing_active") {
    const accountLabel =
      profile.reportedAccount?.accountType?.trim() || "Loan account";
    const reportedAmount = profile.reportedAccount?.reportedOutstandingInr ?? 0;
    const amountText =
      reportedAmount > 0 ? ` with ${formatInr(reportedAmount)} shown outstanding` : "";
    const situationNote = profile.reportedAccount?.userStatedSituation?.trim();

    findings.push({
      id: "finding-paid-loan-active",
      ruleId: "paid_loan_showing_active",
      category: "report_accuracy",
      severity: "high",
      title: "Possible reporting discrepancy: repaid loan still showing active",
      whyItMatters:
        "When a fully repaid loan continues to appear active with an outstanding balance, your credit report reflects debt obligations you no longer owe, which can affect lender assessments.",
      evidenceFromInput: `${accountLabel} reported as active${amountText}.${situationNote ? ` Stated situation: ${situationNote}` : " You indicated this loan was fully repaid."}`,
      recommendedNextAction:
        "Verify your closure letter (NOC), final lender statement, and latest credit report, then raise a correction request through the official bureau or lender dispute channel.",
      supportingInformation:
        "Loan closure letter or NOC, final payment receipt, latest lender statement, and the relevant credit-report Accounts section.",
      followUpSuggestion:
        "After raising a dispute with your lender or bureau, record the submission date and recheck your next credit report against the 30-calendar-day resolution framework.",
    });
  }

  // Rule 1B: Incorrect outstanding balance
  if (profile.discrepancyType === "incorrect_outstanding_balance") {
    const accountLabel =
      profile.reportedAccount?.accountType?.trim() || "Reported credit account";
    const reportedAmount = profile.reportedAccount?.reportedOutstandingInr ?? 0;
    const amountText =
      reportedAmount > 0 ? ` (${formatInr(reportedAmount)} reported)` : "";
    const situationNote = profile.reportedAccount?.userStatedSituation?.trim();

    findings.push({
      id: "finding-incorrect-outstanding-balance",
      ruleId: "incorrect_outstanding_balance",
      category: "report_accuracy",
      severity: "high",
      title: "Possible reporting discrepancy: incorrect outstanding balance",
      whyItMatters:
        "An overstated balance can make your debt load or revolving utilisation appear higher than it actually is until the reporting institution updates the record.",
      evidenceFromInput: `Reported discrepancy selected: Incorrect outstanding balance on ${accountLabel}${amountText}.${situationNote ? ` Stated situation: ${situationNote}` : ""}`,
      recommendedNextAction:
        "Compare the Current Balance and Last Reported Date in your credit report against your latest lender statement, then raise a dispute via the lender or bureau's official portal.",
      supportingInformation:
        "Latest lender account statement, recent payment receipts after the statement cutoff date, and the relevant credit-report Accounts entry.",
      followUpSuggestion:
        "Log your dispute submission date and verify whether the balance reflects your statement in a subsequent credit report.",
    });
  }

  // Rule 2: Unknown account reported
  if (profile.discrepancyType === "unknown_account") {
    const accountLabel =
      profile.reportedAccount?.accountType?.trim() || "Unrecognised account";
    const reportedAmount = profile.reportedAccount?.reportedOutstandingInr ?? 0;
    const amountText =
      reportedAmount > 0 ? ` showing ${formatInr(reportedAmount)} balance` : "";

    findings.push({
      id: "finding-unknown-account",
      ruleId: "unknown_account",
      category: "report_accuracy",
      severity: "high",
      title: "Unrecognised account requires lender and bureau verification",
      whyItMatters:
        "An unfamiliar account on your report can result from a lender reporting mismatch, an old co-signed facility, or an account opened without your awareness. Confirming its origin is important before taking further credit.",
      evidenceFromInput: `Reported discrepancy selected: Unknown account (${accountLabel}${amountText}).`,
      recommendedNextAction:
        "Check the institution name, opening date, and ownership type in your latest bureau report, then contact the lender and raise a bureau verification dispute.",
      supportingInformation:
        "Screenshot or copy of the unrecognised Accounts section entry, any written correspondence with the named lender, and government ID requested by the official bureau portal.",
      followUpSuggestion:
        "Keep a copy of your written query or bureau dispute reference and recheck your credit report once the lender responds.",
    });
  }

  // Rule 3: Potentially incorrect late payment reporting
  if (
    profile.discrepancyType === "incorrect_late_payment" ||
    profile.paymentBehaviour === "unsure_or_misreported"
  ) {
    const evidenceParts: string[] = [];
    if (profile.discrepancyType === "incorrect_late_payment") {
      evidenceParts.push("Reported discrepancy: Incorrect late payment");
    }
    if (profile.paymentBehaviour === "unsure_or_misreported") {
      evidenceParts.push(
        "Payment behaviour: Unsure or believes report entry is misreported",
      );
    }

    findings.push({
      id: "finding-incorrect-late-payment",
      ruleId: "incorrect_late_payment",
      category: "report_accuracy",
      severity: "high",
      title: "Potential payment-history reporting mismatch to verify",
      whyItMatters:
        "Payment history is a core input in credit evaluations. Comparing your bank debit records against statement due dates helps establish whether a delay occurred or whether the lender reported the date inaccurately.",
      evidenceFromInput: evidenceParts.join(". ") + ".",
      recommendedNextAction:
        "Verify payment timestamps against the statement due date and bank clearing date; if records show timely payment, submit a bureau and lender dispute with payment proof.",
      supportingInformation:
        "Bank statement or UPI transaction receipt showing payment date, credit card or loan statement showing due date, and the DPD grid in your credit report.",
      followUpSuggestion:
        "Track your dispute submission date and inspect your payment history grid in the next credit report cycle.",
    });
  }

  // Rule 4: Unknown enquiry
  if (profile.discrepancyType === "unknown_enquiry") {
    findings.push({
      id: "finding-unknown-enquiry",
      ruleId: "unknown_enquiry",
      category: "report_accuracy",
      severity: "high",
      title: "Unfamiliar credit enquiry requires record check",
      whyItMatters:
        "Hard enquiries show when an institution checked your report for a credit decision. Verifying unfamiliar entries ensures your report reflects only applications or checks you authorised.",
      evidenceFromInput: `Reported discrepancy: Unknown enquiry (total recent enquiries entered: ${profile.recentEnquiriesCount}).`,
      recommendedNextAction:
        "Review the Enquiries section of your bureau report to identify the lender name and date, check if it relates to a recent BNPL/card/loan check, and raise an enquiry verification request if unrecognised.",
      supportingInformation:
        "Enquiry date, querying institution name, and enquiry purpose from the Enquiries section of your latest credit report.",
      followUpSuggestion:
        "Confirm directly with the named institution and recheck your report after the dispute review window.",
    });
  }

  // Rule 4B: Settled or Written-off status verification
  if (profile.discrepancyType === "settled_or_written_off") {
    const accountLabel =
      profile.reportedAccount?.accountType?.trim() || "Loan or card account";
    const reportedAmount = profile.reportedAccount?.reportedOutstandingInr ?? 0;
    const amountText =
      reportedAmount > 0
        ? ` with ${formatInr(reportedAmount)} reported`
        : "";
    const situationNote = profile.reportedAccount?.userStatedSituation?.trim();

    findings.push({
      id: "finding-settled-or-written-off",
      ruleId: "settled_or_written_off",
      category: "report_accuracy",
      severity: "high",
      title: "Review 'Settled' or 'Written-off' account status",
      whyItMatters:
        "On Indian credit reports, 'Settled' or 'Written-off' means the account was not closed after full contractual repayment. Lenders treat that very differently from a clean 'Closed' status—and if you actually repaid the full dues later, the report may need updating.",
      evidenceFromInput: `Reported discrepancy selected: Settled or written-off status on ${accountLabel}${amountText}.${situationNote ? ` Stated situation: ${situationNote}` : ""}`,
      recommendedNextAction:
        "Check whether all principal, interest, and charges were repaid in full or settled for a lower amount. If paid in full, gather your NOC/full-closure receipt and submit a status update request to the lender and bureau.",
      supportingInformation:
        "No Objection Certificate (NOC) or final closure letter, full repayment receipts, or written settlement-to-closure confirmation from the lender.",
      followUpSuggestion:
        "If the lender confirms a residual balance was waived under settlement, ask whether paying the waived remainder can convert the status to Closed in writing before raising a bureau update.",
    });
  }

  // Rule 5: Active payment problems or payment-management risks
  if (profile.paymentBehaviour === "recent_missed_payment") {
    findings.push({
      id: "finding-recent-missed-payment",
      ruleId: "payment_management_risk",
      category: "behavioural",
      severity: "high",
      title: "Recent missed payment needs immediate regularisation",
      whyItMatters:
        "Repayment consistency is a key factor in credit reports. Bringing any overdue EMI or card bill current stops further delinquency days from being recorded.",
      evidenceFromInput: "Payment behaviour selected: Recent missed payment.",
      recommendedNextAction:
        "Clear any past-due EMI or card bill as soon as your budget allows, and enable payment reminders ahead of future due dates.",
      supportingInformation:
        "Latest lender statement or app showing overdue balance, exact due date, and auto-debit / standing instruction setup options.",
      followUpSuggestion:
        "Confirm the overdue status clears on your next lender statement and verify future cycles remain on time.",
    });
  } else if (
    profile.paymentBehaviour === "occasional_delay" ||
    profile.paymentBehaviour === "minimum_due_only"
  ) {
    const isMinDue = profile.paymentBehaviour === "minimum_due_only";
    findings.push({
      id: "finding-payment-management-risk",
      ruleId: "payment_management_risk",
      category: "behavioural",
      severity: "medium",
      title: isMinDue
        ? "Minimum-due-only payments keep card balances elevated"
        : "Occasional payment delays create repayment risk",
      whyItMatters: isMinDue
        ? "Paying only the minimum amount due avoids a late fee, but leaves most of the balance accruing interest and keeps utilisation high."
        : "Even occasional delays past the due date can be reported as days past due (DPD) and disrupt a clean payment history.",
      evidenceFromInput: isMinDue
        ? "Payment behaviour selected: Paying minimum amount due only."
        : "Payment behaviour selected: Occasional delay on bills or EMIs.",
      recommendedNextAction: isMinDue
        ? "Pay more than the minimum amount due whenever cash flow permits, focusing on reducing the revolving balance."
        : "Set up calendar reminders or auto-debit 3 days before each card and loan due date.",
      supportingInformation:
        "Monthly statement due dates, Total Amount Due vs Minimum Amount Due breakdown, and bank auto-debit mandate.",
      followUpSuggestion:
        "Review your next two billing cycles to ensure every due date is met comfortably ahead of the cutoff.",
    });
  }

  // Rule 6: High credit card utilisation (> 30% planning reference)
  if (utilisation.percent !== null && utilisation.percent > 30) {
    const isHigh = utilisation.percent >= 75;
    const overLimitNote = utilisation.isOverLimit
      ? ` Balance exceeds limit by ${formatInr(utilisation.currentBalanceInr - utilisation.creditLimitInr)}.`
      : "";

    findings.push({
      id: "finding-high-utilisation",
      ruleId: "high_utilisation",
      category: "behavioural",
      severity: isHigh ? "high" : "medium",
      title: utilisation.isOverLimit
        ? `Card balance exceeds credit limit (${utilisation.percent}% utilisation)`
        : `High credit card utilisation (${utilisation.percent}%)`,
      whyItMatters:
        "Using a large share of your revolving card limit signals higher credit reliance to lenders. Paying down the balance reduces utilisation without taking on new debt.",
      evidenceFromInput: `Outstanding balance of ${formatInr(utilisation.currentBalanceInr)} on a ${formatInr(utilisation.creditLimitInr)} total card limit (${utilisation.percent}%).${overLimitNote}`,
      recommendedNextAction:
        utilisation.paydownNeededInr > 0
          ? `Plan to pay down ${formatInr(utilisation.paydownNeededInr)} to reach your ${utilisation.targetPercent}% planning target (${formatInr(utilisation.targetBalanceInr)} balance), as cash flow allows without borrowing or skipping essentials.`
          : `Maintain your balance below your ${utilisation.targetPercent}% planning target (${formatInr(utilisation.targetBalanceInr)}).`,
      supportingInformation: `${utilisation.targetPercent}% is a user-adjustable planning preference, not an official CIBIL cutoff or guaranteed score threshold. Do not take a new loan or sacrifice essential living expenses to hit a target.`,
      followUpSuggestion:
        "Recalculate after your next card payment and check how the updated statement balance appears on your next credit report.",
    });
  }

  // Rule 7: High recent credit enquiries (>= 4)
  if (profile.recentEnquiriesCount >= 4) {
    findings.push({
      id: "finding-concerning-enquiries",
      ruleId: "concerning_enquiries",
      category: "behavioural",
      severity: "medium",
      title: `Multiple recent credit enquiries (${profile.recentEnquiriesCount} in 6 months)`,
      whyItMatters:
        "Several loan or credit card applications within a short window can signal heightened credit demand to lenders reviewing your profile.",
      evidenceFromInput: `Recent credit enquiries entered: ${profile.recentEnquiriesCount} in the last 6 months.`,
      recommendedNextAction:
        "Pause non-essential loan and credit card applications for the next few months while focusing on existing balances and on-time payments.",
      supportingInformation:
        "Dates of your recent credit applications and the Enquiries section of your latest credit report.",
      followUpSuggestion:
        "Avoid submitting multiple parallel loan applications across lenders when comparing offers.",
    });
  }

  // Rule 8: Closing oldest credit card risk
  if (profile.consideringClosingOldestCard) {
    findings.push({
      id: "finding-oldest-card-closure",
      ruleId: "oldest_card_closure_risk",
      category: "behavioural",
      severity: "low",
      title: "Pause before closing your oldest credit card",
      whyItMatters:
        "Closing an oldest active credit card reduces your total available revolving limit—which can push utilisation higher on your other cards—and gradually affects active credit history length.",
      evidenceFromInput:
        "You indicated you are considering closing your oldest credit card.",
      recommendedNextAction:
        "If the card has no heavy annual fee, consider keeping it open with occasional small usage paid in full, or ask the issuer to downgrade it to a lifetime-free variant instead of closing it.",
      supportingInformation:
        "Account opened date in your CIR Accounts section and any annual fee terms on the card.",
      followUpSuggestion:
        "Only close a card after checking how your remaining cards' total limit affects your utilisation ratio and clearing any remaining balance to ₹0.",
    });
  }

  return findings;
}
