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
  if (!Number.isFinite(outstandingCardBalanceInr) || outstandingCardBalanceInr < 0) {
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
  const paydownNeededInr = Math.max(0, Math.round(safeBalance - targetBalanceInr));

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
 * Add calendar days to an ISO YYYY-MM-DD date string using UTC to avoid timezone shifts.
 */
export function addCalendarDaysIso(isoDate: string, days: number): string | null {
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

  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
