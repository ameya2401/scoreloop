---
name: fintech-product-engineering
description: >-
  Product-engineering guide for ScoreLoop: deterministic credit rules, calculation
  debugging, conservative Indian credit/RBI claims, architecture boundaries, and
  test verification commands.
---

# Fintech Product Engineering (ScoreLoop)

Use this skill whenever working on ScoreLoop's credit rules, calculations, dispute templates, UI copy, analytics, or tests.

## 1. Before Writing Code

1. Read `AGENTS.md` at the repository root.
2. Check `docs/CREDIT_RULES.md`, `docs/DATA_MODEL.md`, and `docs/ARCHITECTURE.md` so domain types and rules stay in sync.
3. Keep all financial calculations and rule evaluations in pure TypeScript under `lib/credit/` with zero React, DOM, or `localStorage` imports inside `lib/credit/`.

## 2. Understanding the Financial Rules

ScoreLoop separates every finding into one of two categories:

- `behavioural`: Actions directly under the consumer's control (card utilisation reduction, payment management, pausing new credit enquiries).
- `report_accuracy`: Suspected bureau/lender reporting errors requiring verification and formal dispute (paid loan still showing active/outstanding, unknown account, incorrect late payment marker, unknown enquiry).

Priority ranking order (deterministic):
1. Recent missed payment risk (`recent_missed_payment`)
2. Severe report accuracy issues (`unknown_account`, `paid_loan_showing_active`, `incorrect_late_payment`, `unknown_enquiry`)
3. Very high utilisation (`>= 75%`)
4. Moderate utilisation (`> 30%` and `< 75%`) and occasional delays / minimum-due-only habits
5. High recent enquiry volume (`>= 4` enquiries)

## 3. Debugging Calculation Issues

Check `lib/credit/calculations.ts` for these invariants:

- **Zero or missing card limit:** If `creditCardLimitInr <= 0`, utilisation must return `null` (never `NaN` or `Infinity`), and high-utilisation rules must safely skip.
- **Over-limit balances:** If `outstandingCardBalanceInr > creditCardLimitInr`, utilisation is `> 100%` and still valid (triggers `high` severity).
- **Paydown calculation:** `targetBalance = round(limit * (targetPercent / 100))` and `paydownNeeded = max(0, round(balance - targetBalance))`. Never return negative paydown amounts.
- **Date arithmetic:** Adding 30 calendar days to `submissionDate` must work cleanly across month boundaries and leap years without local timezone off-by-one shifts (use UTC date parsing on `YYYY-MM-DD`).

## 4. Avoiding Unsupported Financial Claims

Reject or rewrite any copy, tooltip, or rule that:

- Claims CIBIL uses fixed proprietary weights (e.g., "35% payment history").
- Outputs a predicted score gain (e.g., "+30 points").
- Describes `30%` utilisation as an official CIBIL cutoff rather than a user-adjustable planning target.
- Advises taking a loan, applying for a new credit card to expand limit, or skipping essential living expenses to reduce utilisation.
- Presents RBI reporting reference dates (9th, 16th, 23rd, and last day of the month, effective July 1, 2026) as guaranteed personal score-update dates.
- Claims a dispute is resolved or corrected merely because `dispute.status === 'submitted'`.
- Promises legal compensation or guarantees dispute outcomes.

## 5. Privacy & Architecture Boundaries

- Never add inputs or template fields for PAN, Aadhaar, bank credentials, full card numbers, or loan account numbers.
- Never add backend APIs, databases, or LLM/AI SDK calls for user financial recommendations.
- Never pass scores, INR balances, limits, or free-text notes into `lib/analytics.ts`.
- Keep `DESIGN.md` untouched at root; follow `docs/DESIGN_SYSTEM.md` for UI decisions.

## 6. Verification Checklist

After any change to `lib/credit/`, `lib/storage.ts`, `lib/dispute-template.ts`, or UI components:

1. Run unit tests: `npm test`
2. Run typecheck: `npx tsc --noEmit`
3. Run lint: `npm run lint`
4. Run build: `npm run build`
5. Update `docs/FAILURE_LOG.md` with actual observed results and `docs/IMPLEMENTATION_PLAN.md` checkboxes.
