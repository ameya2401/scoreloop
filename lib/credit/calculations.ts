import type { UtilisationSummary } from "@/lib/types";

export const DEFAULT_TARGET_UTILISATION_PERCENT = 30;
export const MIN_TARGET_UTILISATION_PERCENT = 5;
export const MAX_TARGET_UTILISATION_PERCENT = 50;

/**
 * Clamp user-selected utilisation target to a safe planning range (5% to 50%).
 */
export function clampTargetUtilisationPercent(targetPercent: number): number {
  if (!Number.isFinite(targetPercent)) {
    return DEFAULT_TARGET_UTILISATION_PERCENT;
  }
  return Math.min(
    MAX_TARGET_UTILISATION_PERCENT,
    Math.max(MIN_TARGET_UTILISATION_PERCENT, Math.round(targetPercent)),
  );
}

/**
 * Calculate credit card utilisation percentage rounded to 1 decimal place.
 * Returns null when creditCardLimitInr <= 0 to prevent division by zero.
 */
export function calculateUtilisationPercent(
  outstandingCardBalanceInr: number,
  creditCardLimitInr: number,
): number | null {
  if (!Number.isFinite(creditCardLimitInr) || creditCardLimitInr <= 0) {
    return null;
  }
  if (
    !Number.isFinite(outstandingCardBalanceInr) ||
    outstandingCardBalanceInr < 0
  ) {
    return 0;
  }
  const rawPercent = (outstandingCardBalanceInr / creditCardLimitInr) * 100;
  return Math.round(rawPercent * 10) / 10;
}

/**
 * Compute full utilisation summary including target balance and rupee paydown needed.
 */
export function calculateUtilisationSummary(
  outstandingCardBalanceInr: number,
  creditCardLimitInr: number,
  targetPercentInput: number = DEFAULT_TARGET_UTILISATION_PERCENT,
): UtilisationSummary {
  const safeLimit =
    Number.isFinite(creditCardLimitInr) && creditCardLimitInr > 0
      ? Math.round(creditCardLimitInr)
      : 0;
  const safeBalance =
    Number.isFinite(outstandingCardBalanceInr) && outstandingCardBalanceInr >= 0
      ? Math.round(outstandingCardBalanceInr)
      : 0;
  const targetPercent = clampTargetUtilisationPercent(targetPercentInput);
  const percent = calculateUtilisationPercent(safeBalance, safeLimit);

  if (safeLimit === 0) {
    return {
      percent: null,
      currentBalanceInr: safeBalance,
      creditLimitInr: 0,
      targetPercent,
      targetBalanceInr: 0,
      paydownNeededInr: 0,
      isOverLimit: false,
    };
  }

  const targetBalanceInr = Math.round(safeLimit * (targetPercent / 100));
  const paydownNeededInr = Math.max(
    0,
    Math.round(safeBalance - targetBalanceInr),
  );

  return {
    percent,
    currentBalanceInr: safeBalance,
    creditLimitInr: safeLimit,
    targetPercent,
    targetBalanceInr,
    paydownNeededInr,
    isOverLimit: safeBalance > safeLimit,
  };
}

/**
 * Format INR currency cleanly using Indian numbering (e.g. ₹42,500).
 */
export function formatInr(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safeAmount.toLocaleString("en-IN")}`;
}

/**
 * Parse an ISO YYYY-MM-DD date into UTC Date, or null if invalid.
 */
export function parseIsoDateUtc(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Add calendar days to an ISO YYYY-MM-DD date string using UTC to avoid timezone shifts.
 */
export function addCalendarDaysIso(isoDate: string, days: number): string | null {
  const date = parseIsoDateUtc(isoDate);
  if (!date) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Compute whole calendar days elapsed from startIsoDate to endIsoDate (clamped at 0).
 */
export function calculateDaysElapsed(
  startIsoDate: string,
  endIsoDate: string = new Date().toISOString().slice(0, 10),
): number | null {
  const start = parseIsoDateUtc(startIsoDate);
  const end = parseIsoDateUtc(endIsoDate);
  if (!start || !end) return null;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.floor(diffMs / 86_400_000));
}

export interface RbiReportingReferenceDate {
  date: string;
  cycleLabel: string;
  submissionType: "Incremental update" | "Full monthly file";
}

/**
 * Return the next `count` institutional credit-reporting reference dates
 * under RBI CIC Amendment Directions, 2025 (effective July 1, 2026:
 * 9th, 16th, 23rd, and last day of the month).
 */
export function getNextRbiReportingReferenceDates(
  fromIsoDate: string = new Date().toISOString().slice(0, 10),
  count: number = 4,
): RbiReportingReferenceDate[] {
  const start = parseIsoDateUtc(fromIsoDate) ?? new Date();
  const results: RbiReportingReferenceDate[] = [];
  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();

  while (results.length < count) {
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const candidates: Array<{
      day: number;
      cycleLabel: string;
      submissionType: "Incremental update" | "Full monthly file";
    }> = [
      { day: 9, cycleLabel: "9th of month", submissionType: "Incremental update" },
      { day: 16, cycleLabel: "16th of month", submissionType: "Incremental update" },
      { day: 23, cycleLabel: "23rd of month", submissionType: "Incremental update" },
      {
        day: lastDay,
        cycleLabel: "Last day of month",
        submissionType: "Full monthly file",
      },
    ];

    for (const candidate of candidates) {
      const candidateDate = new Date(Date.UTC(year, month, candidate.day));
      if (candidateDate.getTime() >= start.getTime()) {
        results.push({
          date: candidateDate.toISOString().slice(0, 10),
          cycleLabel: candidate.cycleLabel,
          submissionType: candidate.submissionType,
        });
        if (results.length >= count) break;
      }
    }

    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  return results;
}

export interface StatementTimingSummary {
  statementDayOfMonth: number;
  nextStatementDate: string;
  payBeforeDate: string;
}

/**
 * Compute the next credit card statement generation date and recommended
 * pre-statement paydown cutoff date (default 2 days before statement date).
 * Clamps statement days (e.g., 31) safely to the actual length of the month.
 */
export function getNextStatementReminderDate(
  statementDayOfMonth: number,
  fromIsoDate: string = new Date().toISOString().slice(0, 10),
  bufferDays: number = 2,
): StatementTimingSummary | null {
  if (
    !Number.isInteger(statementDayOfMonth) ||
    statementDayOfMonth < 1 ||
    statementDayOfMonth > 31
  ) {
    return null;
  }

  const start = parseIsoDateUtc(fromIsoDate) ?? new Date();
  const safeBuffer = Number.isInteger(bufferDays) && bufferDays >= 0 ? bufferDays : 2;

  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();

  for (let offset = 0; offset < 3; offset++) {
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const clampedDay = Math.min(statementDayOfMonth, daysInMonth);
    const statementDateObj = new Date(Date.UTC(year, month, clampedDay));
    const nextStatementDate = statementDateObj.toISOString().slice(0, 10);
    const payBeforeDate =
      addCalendarDaysIso(nextStatementDate, -safeBuffer) ?? nextStatementDate;
    const payBeforeObj = parseIsoDateUtc(payBeforeDate);

    if (payBeforeObj && payBeforeObj.getTime() >= start.getTime()) {
      return {
        statementDayOfMonth,
        nextStatementDate,
        payBeforeDate,
      };
    }

    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  return null;
}

export interface MonthlyPaydownPlan {
  cyclesNeeded: number;
  monthlyPaymentInr: number;
  finalCyclePaymentInr: number;
}

/**
 * Split a total rupee paydown target across monthly billing cycles based on
 * the user's affordable monthly surplus. Returns null if paydown <= 0 or budget <= 0.
 */
export function calculateMonthlyPaydownPlan(
  paydownNeededInr: number,
  monthlyBudgetInr: number,
): MonthlyPaydownPlan | null {
  if (
    !Number.isFinite(paydownNeededInr) ||
    !Number.isFinite(monthlyBudgetInr) ||
    paydownNeededInr <= 0 ||
    monthlyBudgetInr <= 0
  ) {
    return null;
  }

  const safePaydown = Math.round(paydownNeededInr);
  const safeBudget = Math.round(monthlyBudgetInr);
  if (safePaydown <= 0 || safeBudget <= 0) {
    return null;
  }

  const cyclesNeeded = Math.ceil(safePaydown / safeBudget);
  const monthlyPaymentInr = Math.min(safePaydown, safeBudget);
  const remainder = safePaydown % safeBudget;
  const finalCyclePaymentInr = remainder === 0 ? monthlyPaymentInr : remainder;

  return {
    cyclesNeeded,
    monthlyPaymentInr,
    finalCyclePaymentInr,
  };
}
