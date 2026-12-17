import type { CreditProfile, DiscrepancyType } from "@/lib/types";

export interface DiscrepancyGuidance {
  discrepancyType: Exclude<DiscrepancyType, "none">;
  label: string;
  fieldToCheck: string;
  whatToCheck: string;
  evidenceChecklist: string[];
  officialChannelNote: string;
}

export interface DisputeTemplateInput {
  discrepancyType: DiscrepancyType;
  lenderOrBureauName?: string;
  accountType?: string;
  reportedDiscrepancyText?: string;
  correctInfoText?: string;
  eventDate?: string;
  supportingDocsText?: string;
}

export const DISCREPANCY_GUIDANCE: Record<
  Exclude<DiscrepancyType, "none">,
  DiscrepancyGuidance
> = {
  paid_loan_showing_active: {
    discrepancyType: "paid_loan_showing_active",
    label: "Paid loan showing active",
    fieldToCheck: "Accounts Section -> Account Status & Current Balance",
    whatToCheck:
      "Confirm whether the account status still says Active/Open instead of Closed, and inspect the Current Balance and Date Closed fields.",
    evidenceChecklist: [
      "Loan closure letter or No Objection Certificate (NOC)",
      "Final payment receipt or bank debit confirmation",
      "Latest lender statement showing zero balance",
      "Relevant credit-report Accounts section entry",
    ],
    officialChannelNote:
      "Submit this correction directly through your lender's official grievance/nodal desk and the credit bureau's online dispute form (for example, myCIBIL). ScoreLoop prepares the draft locally and cannot submit or resolve disputes on your behalf.",
  },
  incorrect_outstanding_balance: {
    discrepancyType: "incorrect_outstanding_balance",
    label: "Incorrect outstanding balance",
    fieldToCheck: "Accounts Section -> Current Balance & Date Reported",
    whatToCheck:
      "Compare the Current Balance and Date Reported on your credit report against your actual lender statement after your latest repayment.",
    evidenceChecklist: [
      "Latest lender account statement",
      "Recent payment receipts or bank transfer confirmation",
      "Relevant credit-report Accounts section entry",
    ],
    officialChannelNote:
      "Submit this balance verification request through the credit bureau's official dispute portal and your lender's official customer support or grievance channel.",
  },
  incorrect_late_payment: {
    discrepancyType: "incorrect_late_payment",
    label: "Incorrect late payment",
    fieldToCheck: "Accounts Section -> Payment History / DPD Grid",
    whatToCheck:
      "Check the exact month/year marked with Days Past Due (DPD) and compare it against your statement due date and bank clearing timestamp.",
    evidenceChecklist: [
      "Credit card or loan statement showing the due date",
      "Bank statement or UPI transaction receipt showing payment date",
      "Relevant credit-report Payment History / DPD entry",
    ],
    officialChannelNote:
      "Raise the payment-history dispute directly on the bureau's official portal and attach payment proof with your lender's grievance team.",
  },
  unknown_account: {
    discrepancyType: "unknown_account",
    label: "Unknown account",
    fieldToCheck: "Accounts Section -> Lender Name, Ownership & Date Opened",
    whatToCheck:
      "Verify the reporting institution name, ownership type (individual vs joint/guarantor), sanction amount, and date opened.",
    evidenceChecklist: [
      "Copy/reference of the unrecognised Accounts section entry",
      "Written query sent to the named lender's customer care or nodal officer",
      "Identity confirmation requested by the official bureau dispute portal",
    ],
    officialChannelNote:
      "Contact the institution named in the report and file an ownership-verification dispute directly through the credit bureau's official portal.",
  },
  unknown_enquiry: {
    discrepancyType: "unknown_enquiry",
    label: "Unknown enquiry",
    fieldToCheck: "Enquiries Section -> Institution Name, Date & Purpose",
    whatToCheck:
      "Review the enquiry date and institution name, and check whether it relates to a recent BNPL checkout, partner NBFC, or pre-approved loan check.",
    evidenceChecklist: [
      "Copy/reference of the Enquiries section entry (date and lender name)",
      "Written clarification request to the querying lender",
      "Relevant bureau dispute form details",
    ],
    officialChannelNote:
      "Verify directly with the querying lender and submit an enquiry verification request through the credit bureau's official portal.",
  },
};

export function getDiscrepancyGuidance(
  discrepancyType: DiscrepancyType,
): DiscrepancyGuidance {
  if (discrepancyType === "none") {
    return DISCREPANCY_GUIDANCE.paid_loan_showing_active;
  }
  return DISCREPANCY_GUIDANCE[discrepancyType];
}

export function buildDefaultDisputeInputFromProfile(
  profile: CreditProfile | null,
): DisputeTemplateInput {
  if (!profile || profile.discrepancyType === "none") {
    return {
      discrepancyType: "paid_loan_showing_active",
      lenderOrBureauName: "",
      accountType: "",
      reportedDiscrepancyText: "",
      correctInfoText: "",
      eventDate: "",
      supportingDocsText: "",
    };
  }

  const accountType = profile.reportedAccount?.accountType?.trim() || "";
  const outstanding = profile.reportedAccount?.reportedOutstandingInr ?? 0;

  let reportedDiscrepancyText = "";
  let correctInfoText = "";

  if (profile.discrepancyType === "paid_loan_showing_active") {
    reportedDiscrepancyText =
      outstanding > 0
        ? `Account still shown as active with ₹${outstanding.toLocaleString("en-IN")} outstanding`
        : "Account still shown as active on the credit report";
    correctInfoText =
      profile.reportedAccount?.userStatedSituation?.trim() ||
      "Loan was fully repaid and should be updated to Closed with zero balance";
  } else if (profile.discrepancyType === "incorrect_outstanding_balance") {
    reportedDiscrepancyText =
      outstanding > 0
        ? `Outstanding balance reported as ₹${outstanding.toLocaleString("en-IN")}`
        : "";
    correctInfoText = profile.reportedAccount?.userStatedSituation?.trim() || "";
  } else if (profile.reportedAccount?.userStatedSituation?.trim()) {
    reportedDiscrepancyText = profile.reportedAccount.userStatedSituation.trim();
  }

  const guidance = getDiscrepancyGuidance(profile.discrepancyType);

  return {
    discrepancyType: profile.discrepancyType,
    lenderOrBureauName: "",
    accountType,
    reportedDiscrepancyText,
    correctInfoText,
    eventDate: "",
    supportingDocsText: guidance.evidenceChecklist.join(", "),
  };
}

/**
 * Generate an editable, plain-language dispute draft using only user-supplied
 * details or explicit bracketed placeholders. Never fabricates account numbers
 * or facts not provided by the user.
 */
export function generateDisputeMessage(input: DisputeTemplateInput): string {
  const effectiveType: Exclude<DiscrepancyType, "none"> =
    input.discrepancyType === "none"
      ? "paid_loan_showing_active"
      : input.discrepancyType;
  const guidance = DISCREPANCY_GUIDANCE[effectiveType];

  const lenderOrBureau =
    input.lenderOrBureauName?.trim() || "[LENDER_OR_CREDIT_BUREAU_NAME]";
  const accountType = input.accountType?.trim() || "[ACCOUNT_TYPE]";
  const reportedIssue =
    input.reportedDiscrepancyText?.trim() ||
    `[${guidance.label.toUpperCase()}: DESCRIBE_REPORTED_ENTRY]`;
  const correctInfo =
    input.correctInfoText?.trim() || "[CORRECT_INFORMATION_PER_YOUR_RECORDS]";
  const eventDate =
    input.eventDate?.trim() || "[DATE_OF_REPAYMENT_OR_EVENT]";
  const supportingDocs =
    input.supportingDocsText?.trim() || "[LIST_SUPPORTING_DOCUMENTS]";

  return [
    `Subject: Request for Credit Report Verification and Correction: ${guidance.label}`,
    "",
    `To: ${lenderOrBureau} (Grievance / Dispute Resolution Team)`,
    "",
    "Hello,",
    "",
    `I am writing to request verification of an entry in my Credit Information Report under ${guidance.fieldToCheck}.`,
    "",
    "Details from my review:",
    `- Account type: ${accountType}`,
    `- Reference in report: [YOUR_ACCOUNT_OR_ENQUIRY_REFERENCE_FROM_REPORT]`,
    `- Reported discrepancy: ${reportedIssue}`,
    `- Information per my records: ${correctInfo}`,
    `- Relevant repayment / event date: ${eventDate}`,
    "",
    `Supporting documentation available: ${supportingDocs}`,
    "",
    "Could you please verify this record with the reporting records and update the entry if confirmed inaccurate, and share the dispute reference number for tracking?",
    "",
    "Thank you,",
    "[YOUR_FULL_NAME]",
    "[YOUR_REGISTERED_CONTACT_DETAILS]",
  ].join("\n");
}
