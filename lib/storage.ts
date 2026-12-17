import {
  clampTargetUtilisationPercent,
  DEFAULT_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import type {
  CreditProfile,
  DiscrepancyType,
  DisputeStatus,
  ExperimentVariant,
  PaymentBehaviour,
  RecheckOutcome,
  ScoreLoopState,
} from "@/lib/types";

export const STORAGE_KEY = "scoreloop_workspace_v1";

const VALID_PAYMENT_BEHAVIOURS = new Set<PaymentBehaviour>([
  "always_on_time",
  "occasional_delay",
  "recent_missed_payment",
  "minimum_due_only",
  "unsure_or_misreported",
]);

const VALID_DISCREPANCIES = new Set<DiscrepancyType>([
  "none",
  "paid_loan_showing_active",
  "unknown_account",
  "incorrect_late_payment",
  "unknown_enquiry",
]);

const VALID_DISPUTE_STATUSES = new Set<DisputeStatus>([
  "not_started",
  "evidence_gathered",
  "submitted",
  "under_review",
  "resolved",
]);

const VALID_RECHECK_OUTCOMES = new Set<RecheckOutcome>([
  "pending",
  "corrected",
  "unchanged",
  "rejected",
]);

export function createInitialState(): ScoreLoopState {
  return {
    version: 1,
    profile: null,
    targetUtilisationPercent: DEFAULT_TARGET_UTILISATION_PERCENT,
    actionStatuses: {},
    dispute: {
      status: "not_started",
      fieldToCheck: "",
    },
    recheck: {
      rechecked: false,
      outcome: "pending",
    },
    experimentVariant: "B_top_priority_first",
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseProfile(raw: unknown): CreditProfile | null {
  if (!isPlainObject(raw)) return null;

  const limit = Number(raw.creditCardLimitInr);
  const balance = Number(raw.outstandingCardBalanceInr);
  const enquiries = Number(raw.recentEnquiriesCount);

  if (
    typeof raw.id !== "string" ||
    typeof raw.label !== "string" ||
    typeof raw.isDemo !== "boolean" ||
    !Number.isFinite(limit) ||
    limit < 0 ||
    !Number.isFinite(balance) ||
    balance < 0 ||
    !Number.isFinite(enquiries) ||
    enquiries < 0 ||
    !VALID_PAYMENT_BEHAVIOURS.has(raw.paymentBehaviour as PaymentBehaviour) ||
    !VALID_DISCREPANCIES.has(raw.discrepancyType as DiscrepancyType)
  ) {
    return null;
  }

  let creditScore: number | undefined;
  if (raw.creditScore !== undefined && raw.creditScore !== null) {
    const parsedScore = Number(raw.creditScore);
    if (!Number.isInteger(parsedScore) || parsedScore < 300 || parsedScore > 900) {
      return null;
    }
    creditScore = parsedScore;
  }

  let reportedAccount: CreditProfile["reportedAccount"];
  if (isPlainObject(raw.reportedAccount)) {
    const reportedOutstanding = Number(raw.reportedAccount.reportedOutstandingInr);
    if (
      typeof raw.reportedAccount.accountType === "string" &&
      typeof raw.reportedAccount.userStatedSituation === "string" &&
      Number.isFinite(reportedOutstanding) &&
      reportedOutstanding >= 0
    ) {
      reportedAccount = {
        accountType: raw.reportedAccount.accountType,
        reportedStatus:
          raw.reportedAccount.reportedStatus === "active" ||
          raw.reportedAccount.reportedStatus === "overdue" ||
          raw.reportedAccount.reportedStatus === "closed_with_balance"
            ? raw.reportedAccount.reportedStatus
            : "unknown",
        reportedOutstandingInr: reportedOutstanding,
        userStatedSituation: raw.reportedAccount.userStatedSituation,
      };
    }
  }

  return {
    id: raw.id,
    label: raw.label,
    isDemo: raw.isDemo,
    creditScore,
    creditCardLimitInr: limit,
    outstandingCardBalanceInr: balance,
    overLimitExplanation:
      typeof raw.overLimitExplanation === "string"
        ? raw.overLimitExplanation
        : undefined,
    paymentBehaviour: raw.paymentBehaviour as PaymentBehaviour,
    recentEnquiriesCount: Math.round(enquiries),
    discrepancyType: raw.discrepancyType as DiscrepancyType,
    reportedAccount,
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export interface StorageLoadResult {
  state: ScoreLoopState;
  error: string | null;
}

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageBackend | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Safely load ScoreLoopState from localStorage, falling back on empty,
 * corrupted, or inaccessible storage without throwing.
 */
export function loadWorkspaceState(
  storage: StorageBackend | null = getDefaultStorage(),
): StorageLoadResult {
  const initial = createInitialState();
  if (!storage) {
    return { state: initial, error: null };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      state: initial,
      error: "Browser storage is unavailable. Changes will stay active for this session only.",
    };
  }

  if (!raw) {
    return { state: initial, error: null };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed) || parsed.version !== 1) {
      return {
        state: initial,
        error: "Saved workspace data had an invalid format and was reset.",
      };
    }

    const profile =
      parsed.profile === null ? null : parseProfile(parsed.profile);
    if (parsed.profile !== null && profile === null) {
      return {
        state: initial,
        error: "Saved profile values were invalid and could not be restored.",
      };
    }

    const experimentVariant: ExperimentVariant =
      parsed.experimentVariant === "A_all_together"
        ? "A_all_together"
        : "B_top_priority_first";

    const disputeRaw = isPlainObject(parsed.dispute) ? parsed.dispute : {};
    const recheckRaw = isPlainObject(parsed.recheck) ? parsed.recheck : {};

    return {
      state: {
        version: 1,
        profile,
        targetUtilisationPercent: clampTargetUtilisationPercent(
          Number(parsed.targetUtilisationPercent),
        ),
        actionStatuses: isPlainObject(parsed.actionStatuses)
          ? (parsed.actionStatuses as ScoreLoopState["actionStatuses"])
          : {},
        dispute: {
          status: VALID_DISPUTE_STATUSES.has(disputeRaw.status as DisputeStatus)
            ? (disputeRaw.status as DisputeStatus)
            : "not_started",
          fieldToCheck:
            typeof disputeRaw.fieldToCheck === "string"
              ? disputeRaw.fieldToCheck
              : "",
          submissionDate:
            typeof disputeRaw.submissionDate === "string"
              ? disputeRaw.submissionDate
              : undefined,
          regulatoryCheckpointDate:
            typeof disputeRaw.regulatoryCheckpointDate === "string"
              ? disputeRaw.regulatoryCheckpointDate
              : undefined,
          followUpDate:
            typeof disputeRaw.followUpDate === "string"
              ? disputeRaw.followUpDate
              : undefined,
          notes:
            typeof disputeRaw.notes === "string" ? disputeRaw.notes : undefined,
        },
        recheck: {
          rechecked: recheckRaw.rechecked === true,
          recheckedDate:
            typeof recheckRaw.recheckedDate === "string"
              ? recheckRaw.recheckedDate
              : undefined,
          outcome: VALID_RECHECK_OUTCOMES.has(recheckRaw.outcome as RecheckOutcome)
            ? (recheckRaw.outcome as RecheckOutcome)
            : "pending",
          summaryNote:
            typeof recheckRaw.summaryNote === "string"
              ? recheckRaw.summaryNote
              : undefined,
        },
        experimentVariant,
      },
      error: null,
    };
  } catch {
    return {
      state: initial,
      error: "Saved workspace data was corrupted and has been reset.",
    };
  }
}

/**
 * Safely persist ScoreLoopState to localStorage.
 * Returns an optional warning message if storage write fails.
 */
export function saveWorkspaceState(
  state: ScoreLoopState,
  storage: StorageBackend | null = getDefaultStorage(),
): string | null {
  if (!storage) return null;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return "Could not save to browser storage. Your current session remains active.";
  }
}

/**
 * Clear persisted ScoreLoop state from localStorage.
 */
export function clearWorkspaceState(
  storage: StorageBackend | null = getDefaultStorage(),
): string | null {
  if (!storage) return null;
  try {
    storage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return "Could not clear browser storage directly, but your session was reset.";
  }
}
