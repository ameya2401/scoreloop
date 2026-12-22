import {
  clampTargetUtilisationPercent,
  DEFAULT_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import type {
  ActionStatus,
  ActionStatusEntry,
  CreditProfile,
  DiscrepancyType,
  DisputeRecord,
  DisputeStatus,
  ExperimentVariant,
  PaymentBehaviour,
  RecheckAnswer,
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
  "incorrect_outstanding_balance",
  "unknown_account",
  "incorrect_late_payment",
  "unknown_enquiry",
  "settled_or_written_off",
]);

const VALID_ACTION_STATUSES = new Set<ActionStatus>([
  "not_started",
  "in_progress",
  "completed",
  "verification_needed",
  "resolved",
  "unable_to_resolve",
]);

const VALID_DISPUTE_STATUSES = new Set<DisputeStatus>([
  "not_started",
  "evidence_gathered",
  "submitted",
  "under_review",
  "resolved",
  "unable_to_resolve",
]);

const VALID_RECHECK_OUTCOMES = new Set<RecheckOutcome>([
  "pending",
  "corrected",
  "partially_updated",
  "unchanged",
  "rejected",
]);

export function createDefaultDisputeRecord(): DisputeRecord {
  return {
    status: "not_started",
    discrepancyType: "none",
    fieldToCheck: "",
    lenderOrBureauName: "",
    accountType: "",
    reportedDiscrepancyText: "",
    correctInfoText: "",
    eventDate: "",
    supportingDocsText: "",
    evidenceChecked: {},
  };
}

export function createInitialState(): ScoreLoopState {
  return {
    version: 1,
    profile: null,
    targetUtilisationPercent: DEFAULT_TARGET_UTILISATION_PERCENT,
    actionStatuses: {},
    dispute: createDefaultDisputeRecord(),
    recheck: {
      rechecked: false,
      recheckCount: 0,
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
    if (
      !Number.isInteger(parsedScore) ||
      parsedScore < 300 ||
      parsedScore > 900
    ) {
      return null;
    }
    creditScore = parsedScore;
  }

  let reportedAccount: CreditProfile["reportedAccount"];
  if (isPlainObject(raw.reportedAccount)) {
    const reportedOutstanding = Number(
      raw.reportedAccount.reportedOutstandingInr,
    );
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
          raw.reportedAccount.reportedStatus === "closed_with_balance" ||
          raw.reportedAccount.reportedStatus === "settled" ||
          raw.reportedAccount.reportedStatus === "written_off"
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
    consideringClosingOldestCard:
      raw.consideringClosingOldestCard === true ? true : undefined,
    discrepancyType: raw.discrepancyType as DiscrepancyType,
    reportedAccount,
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

function parseActionStatuses(raw: unknown): Record<string, ActionStatusEntry> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, ActionStatusEntry> = {};

  for (const [key, entry] of Object.entries(raw)) {
    if (!isPlainObject(entry)) continue;
    const rawStatus = entry.status;
    let mappedStatus: ActionStatus = "not_started";
    if (rawStatus === "pending") {
      mappedStatus = "not_started";
    } else if (VALID_ACTION_STATUSES.has(rawStatus as ActionStatus)) {
      mappedStatus = rawStatus as ActionStatus;
    }

    const updatedAt =
      typeof entry.updatedAt === "string"
        ? entry.updatedAt
        : typeof entry.completedAt === "string"
          ? entry.completedAt
          : undefined;

    result[key] = { status: mappedStatus, updatedAt };
  }

  return result;
}

function parseRecheckAnswer(value: unknown): RecheckAnswer | undefined {
  if (value === "yes" || value === "no" || value === "not_applicable") {
    return value;
  }
  return undefined;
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
      error:
        "Browser storage is unavailable. Changes will stay active for this session only.",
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

    const evidenceChecked: Record<string, boolean> = {};
    if (isPlainObject(disputeRaw.evidenceChecked)) {
      for (const [k, v] of Object.entries(disputeRaw.evidenceChecked)) {
        if (typeof v === "boolean") {
          evidenceChecked[k] = v;
        }
      }
    }

    const recheckCountRaw = Number(recheckRaw.recheckCount);
    const recheckedBool = recheckRaw.rechecked === true;

    const rawStatementDay = Number(parsed.statementDayOfMonth);
    const statementDayOfMonth =
      Number.isInteger(rawStatementDay) &&
      rawStatementDay >= 1 &&
      rawStatementDay <= 31
        ? rawStatementDay
        : undefined;

    const rawMonthlyBudget = Number(parsed.monthlyPaydownBudgetInr);
    const monthlyPaydownBudgetInr =
      Number.isFinite(rawMonthlyBudget) && rawMonthlyBudget > 0
        ? Math.round(rawMonthlyBudget)
        : undefined;

    return {
      state: {
        version: 1,
        profile,
        targetUtilisationPercent: clampTargetUtilisationPercent(
          Number(parsed.targetUtilisationPercent),
        ),
        statementDayOfMonth,
        monthlyPaydownBudgetInr,
        actionStatuses: parseActionStatuses(parsed.actionStatuses),
        dispute: {
          status: VALID_DISPUTE_STATUSES.has(disputeRaw.status as DisputeStatus)
            ? (disputeRaw.status as DisputeStatus)
            : "not_started",
          discrepancyType: VALID_DISCREPANCIES.has(
            disputeRaw.discrepancyType as DiscrepancyType,
          )
            ? (disputeRaw.discrepancyType as DiscrepancyType)
            : "none",
          fieldToCheck:
            typeof disputeRaw.fieldToCheck === "string"
              ? disputeRaw.fieldToCheck
              : "",
          lenderOrBureauName:
            typeof disputeRaw.lenderOrBureauName === "string"
              ? disputeRaw.lenderOrBureauName
              : "",
          accountType:
            typeof disputeRaw.accountType === "string"
              ? disputeRaw.accountType
              : "",
          reportedDiscrepancyText:
            typeof disputeRaw.reportedDiscrepancyText === "string"
              ? disputeRaw.reportedDiscrepancyText
              : "",
          correctInfoText:
            typeof disputeRaw.correctInfoText === "string"
              ? disputeRaw.correctInfoText
              : "",
          eventDate:
            typeof disputeRaw.eventDate === "string"
              ? disputeRaw.eventDate
              : "",
          supportingDocsText:
            typeof disputeRaw.supportingDocsText === "string"
              ? disputeRaw.supportingDocsText
              : "",
          customMessage:
            typeof disputeRaw.customMessage === "string"
              ? disputeRaw.customMessage
              : undefined,
          evidenceChecked,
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
          lastReportReviewDate:
            typeof disputeRaw.lastReportReviewDate === "string"
              ? disputeRaw.lastReportReviewDate
              : undefined,
          notes:
            typeof disputeRaw.notes === "string" ? disputeRaw.notes : undefined,
        },
        recheck: {
          rechecked: recheckedBool,
          recheckCount:
            Number.isInteger(recheckCountRaw) && recheckCountRaw >= 0
              ? recheckCountRaw
              : recheckedBool
                ? 1
                : 0,
          recheckedDate:
            typeof recheckRaw.recheckedDate === "string"
              ? recheckRaw.recheckedDate
              : undefined,
          outcome: VALID_RECHECK_OUTCOMES.has(
            recheckRaw.outcome as RecheckOutcome,
          )
            ? (recheckRaw.outcome as RecheckOutcome)
            : "pending",
          accountChanged: parseRecheckAnswer(recheckRaw.accountChanged),
          markedClosed: parseRecheckAnswer(recheckRaw.markedClosed),
          outstandingCorrected: parseRecheckAnswer(
            recheckRaw.outstandingCorrected,
          ),
          stillUnresolved:
            recheckRaw.stillUnresolved === "yes" ||
            recheckRaw.stillUnresolved === "no"
              ? recheckRaw.stillUnresolved
              : undefined,
          disputeRejected:
            recheckRaw.disputeRejected === "yes" ||
            recheckRaw.disputeRejected === "no"
              ? recheckRaw.disputeRejected
              : undefined,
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
