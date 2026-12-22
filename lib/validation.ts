import type {
  CreditProfile,
  DiscrepancyType,
  PaymentBehaviour,
} from "@/lib/types";

export interface ProfileFormInput {
  creditScoreText: string;
  creditCardLimitText: string;
  outstandingBalanceText: string;
  overLimitExplanation: string;
  paymentBehaviour: PaymentBehaviour;
  recentEnquiriesText: string;
  consideringClosingOldestCard?: boolean;
  discrepancyType: DiscrepancyType;
  discrepancyAccountType: string;
  discrepancyOutstandingText: string;
  discrepancyNote: string;
}

export interface ProfileValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ProfileFormInput, string>>;
  profile: CreditProfile | null;
}

const PAN_PATTERN = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/i;
const AADHAAR_PATTERN = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;

export function containsSensitiveIdentifier(text: string): boolean {
  return PAN_PATTERN.test(text) || AADHAAR_PATTERN.test(text);
}

/**
 * Validate raw onboarding form input and return a clean CreditProfile or field errors.
 */
export function validateProfileInput(
  input: ProfileFormInput,
): ProfileValidationResult {
  const errors: Partial<Record<keyof ProfileFormInput, string>> = {};

  // 1. Optional credit score (300 to 900)
  let creditScore: number | undefined;
  const trimmedScore = input.creditScoreText.trim();
  if (trimmedScore !== "") {
    const parsed = Number(trimmedScore);
    if (!Number.isInteger(parsed) || parsed < 300 || parsed > 900) {
      errors.creditScoreText =
        "Enter a whole number between 300 and 900, or leave this blank.";
    } else {
      creditScore = parsed;
    }
  }

  // 2. Credit card limit (>= 0)
  const trimmedLimit = input.creditCardLimitText.trim();
  const limit = Number(trimmedLimit);
  if (trimmedLimit === "" || !Number.isFinite(limit) || limit < 0) {
    errors.creditCardLimitText =
      "Enter a valid total credit card limit (0 or more).";
  }

  // 3. Outstanding balance (>= 0)
  const trimmedBalance = input.outstandingBalanceText.trim();
  const balance = Number(trimmedBalance);
  if (trimmedBalance === "" || !Number.isFinite(balance) || balance < 0) {
    errors.outstandingBalanceText =
      "Enter a valid outstanding card balance (0 or more).";
  }

  // 4. Over-limit requires explicit explanation
  if (
    Number.isFinite(limit) &&
    Number.isFinite(balance) &&
    limit >= 0 &&
    balance > limit
  ) {
    const trimmedExplanation = input.overLimitExplanation.trim();
    if (trimmedExplanation.length < 5) {
      errors.overLimitExplanation =
        "Your outstanding amount is above your credit limit. Briefly explain why (for example, accrued interest, fees, or a temporary over-limit spend).";
    } else if (containsSensitiveIdentifier(trimmedExplanation)) {
      errors.overLimitExplanation =
        "Do not enter PAN, Aadhaar, or account numbers here.";
    }
  }

  // 5. Recent enquiries (0 to 50)
  const trimmedEnquiries = input.recentEnquiriesText.trim();
  const enquiries = Number(trimmedEnquiries);
  if (
    trimmedEnquiries === "" ||
    !Number.isInteger(enquiries) ||
    enquiries < 0 ||
    enquiries > 50
  ) {
    errors.recentEnquiriesText =
      "Enter a whole number of enquiries between 0 and 50.";
  }

  // 6. Discrepancy details (non-PII check)
  let discrepancyOutstanding = 0;
  if (input.discrepancyType !== "none") {
    const trimmedDiscAmt = input.discrepancyOutstandingText.trim();
    if (trimmedDiscAmt !== "") {
      const parsedAmt = Number(trimmedDiscAmt);
      if (!Number.isFinite(parsedAmt) || parsedAmt < 0) {
        errors.discrepancyOutstandingText =
          "Reported outstanding amount cannot be negative.";
      } else {
        discrepancyOutstanding = Math.round(parsedAmt);
      }
    }

    if (containsSensitiveIdentifier(input.discrepancyNote)) {
      errors.discrepancyNote =
        "Remove PAN, Aadhaar, or sensitive identifiers from your note.";
    }
    if (containsSensitiveIdentifier(input.discrepancyAccountType)) {
      errors.discrepancyAccountType =
        "Use only a general type like Personal Loan or Credit Card, not an account number.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, profile: null };
  }

  const profile: CreditProfile = {
    id: `user-${Date.now()}`,
    label: "Your Credit Profile",
    isDemo: false,
    creditScore,
    creditCardLimitInr: Math.round(limit),
    outstandingCardBalanceInr: Math.round(balance),
    overLimitExplanation:
      balance > limit ? input.overLimitExplanation.trim() : undefined,
    paymentBehaviour: input.paymentBehaviour,
    recentEnquiriesCount: enquiries,
    consideringClosingOldestCard: input.consideringClosingOldestCard
      ? true
      : undefined,
    discrepancyType: input.discrepancyType,
    reportedAccount:
      input.discrepancyType !== "none"
        ? {
            accountType:
              input.discrepancyAccountType.trim() || "Reported Account",
            reportedStatus:
              input.discrepancyType === "paid_loan_showing_active"
                ? "active"
                : input.discrepancyType === "incorrect_late_payment"
                  ? "overdue"
                  : input.discrepancyType === "settled_or_written_off"
                    ? "settled"
                    : "unknown",
            reportedOutstandingInr: discrepancyOutstanding,
            userStatedSituation:
              input.discrepancyNote.trim() ||
              "Flagged for verification against lender and bureau records.",
          }
        : undefined,
    updatedAt: new Date().toISOString(),
  };

  return { valid: true, errors: {}, profile };
}
