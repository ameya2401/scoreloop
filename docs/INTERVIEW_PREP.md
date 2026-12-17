# ScoreLoop: Interview Preparation & Live-Debugging Guide

## 1. Product Problem & Target User
- **Target user:** An Indian consumer who already holds a credit card or loan, sees a credit score they want to improve, and does not know what to fix first.
- **Core pain point:** Ordinary credit apps stop at displaying a score and generic advice ("pay on time", "keep utilisation low"). When someone has both high credit card utilisation and a reporting error (such as a repaid personal loan still marked active), generic tips do not tell them how much to pay down in rupees, what proof to collect, how to write a dispute, or when to recheck their report.
- **Why this product was chosen:** Built for Sure Financial's Product Engineer Intern brief. Sure focuses on liability management and acting on credit/debt obligations rather than passive score viewing. ScoreLoop makes **credit report follow-through** the core workflow.

## 2. How the Diagnosis Engine Works
- Implemented in pure, side-effect-free TypeScript under `lib/credit/`:
  - `calculations.ts`: Computes card utilisation (`balance / limit * 100`), target balance, paydown needed, calendar days elapsed, 30-day regulatory checkpoints, and upcoming RBI reporting reference dates.
  - `rules.ts`: Evaluates 7 deterministic rules (`paid_loan_showing_active`, `incorrect_outstanding_balance`, `unknown_account`, `incorrect_late_payment`, `unknown_enquiry`, `payment_management_risk`, `high_utilisation`, `concerning_enquiries`).
  - `priorities.ts`: Ranks findings deterministically across 5 tiers:
    1. Potential inaccurate account reporting requiring verification (`report_accuracy`)
    2. Active payment problems (`recent_missed_payment`)
    3. High credit utilisation (`>= 75%` ahead of `> 30% && < 75%`)
    4. Payment-management habits (`occasional_delay`, `minimum_due_only`)
    5. High recent enquiries (`>= 4`)
  - `recommendations.ts`: Turns each ranked finding into plain-language steps, supporting document lists, and follow-up guidance.
  - `engine.ts`: Single entry point `diagnoseCreditProfile(profile, targetUtilisationPercent)`.

## 3. Why a Rules-Based System Instead of an LLM
1. **Determinism & Auditability:** Every recommendation traces back to a documented rule and exact user input (`evidenceFromInput`).
2. **Financial Safety:** LLMs can hallucinate CIBIL scoring weights (like "35% payment history") or point predictions ("+30 points"). Deterministic code enforces conservative boundaries and zero fabricated claims.
3. **Privacy & Latency:** Zero user financial figures leave the browser, zero API keys or external inference costs are required, and diagnosis runs instantaneously on the client.

## 4. Important Financial Calculations
- **Utilisation %:** `roundToOneDecimal((outstandingCardBalanceInr / creditCardLimitInr) * 100)`, returning `null` when `creditCardLimitInr <= 0` so there is never `NaN` or `Infinity`.
- **Target Balance & Paydown:** `targetBalanceInr = Math.round(limit * (targetPercent / 100))`, `paydownNeededInr = Math.max(0, Math.round(balance - targetBalanceInr))`. Default `targetPercent` is `30%`, clamped to `5%..50%` and explicitly labelled as a user-adjustable planning preference, not an official CIBIL cutoff.
- **Dispute & RBI Dates (UTC-safe):** `regulatoryCheckpointDate = addCalendarDaysIso(submissionDate, 30)`. `getNextRbiReportingReferenceDates` computes upcoming 9th, 16th, 23rd, and month-end dates under the July 1, 2026 RBI CIC Amendment Directions framework.

## 5. Architecture & Folder Structure
- Next.js App Router (`app/`), React 19, TypeScript, Tailwind CSS.
- Components split by module: `components/onboarding/`, `components/diagnosis/`, `components/action-centre/`, `components/progress/`, `components/shared/`.
- State orchestration in `hooks/use-scoreloop.ts` using `useSyncExternalStore` backed by `lib/storage.ts` (`scoreloop_workspace_v1` in `localStorage`).
- Dispute templates in `lib/dispute-template.ts` and privacy-safe analytics in `lib/analytics.ts`.

## 6. Privacy Decisions
- **Prohibited inputs:** Never collects PAN, Aadhaar, bank credentials, full credit card numbers, loan account numbers, or raw bureau PDFs. `lib/validation.ts` actively warns against PAN/Aadhaar patterns in notes.
- **Local persistence:** All data stays in browser `localStorage` (explicitly disclosed as unencrypted), with confirmation-gated **Reset data**.
- **Analytics allowlist:** `lib/analytics.ts` strips all numeric financial values, free-text notes, and PII via `sanitizeAnalyticsProperties` before dispatching to PostHog.

## 7. Product Metrics & Proposed Experiment
- **Funnel:** Landing -> `profile_started` -> `profile_completed` / `demo_profile_loaded` -> `plan_generated` -> `action_viewed` -> `action_completed` / `dispute_started` -> `report_rechecked`.
- **North-Star Metric:** **Verified Action Rate** (percentage of diagnosed users who complete at least one action and record a report recheck outcome).
- **Proposed Experiment:**
  - **Variant A (`A_all_together`):** All ranked recommendations displayed at equal visual weight.
  - **Variant B (`B_top_priority_first`):** Top #1 priority action highlighted first, with remaining findings collapsible below.
  - **Primary Metric:** First-action completion within 7 days.
  - **Guardrails:** Secondary issue discovery rate, dispute initiation rate, and workspace reset rate.

## 8. Technical Limitations, Next Week, and Scaling

### Current Limitations
- No live CIBIL/bureau API or Account Aggregator sync; all data and recheck outcomes are self-reported.
- Browser `localStorage` does not sync across devices and is unencrypted.
- No multi-account ledger (uses combined card limit/balance + single primary discrepancy tracker).

### What Would Be Built Next Week
1. Multi-card and multi-dispute support (tracking multiple open discrepancies concurrently).
2. In-browser ICS calendar export (`.ics` file download) for 30-day follow-up checkpoints and payment due-date reminders without needing a backend.
3. Live usability testing sessions with external Indian credit consumers and funnel verification in PostHog.

### Scaling to 1,000 vs. 100,000 Users
- **At 1,000 users:** Static Next.js deployment on Vercel handles traffic effortlessly at negligible cost; `localStorage` requires zero DB ops; PostHog free tier tracks funnel & A/B experiment cohorts.
- **At 100,000 users:** Add optional authenticated sync (Postgres + encrypted-at-rest user records with explicit consent), background scheduled reminder notifications (email/WhatsApp opt-in for 30-day dispute checkpoints), regulated CIC / Account Aggregator integration via licensed partners (never scraping), and server-side feature flags for A/B experiments.

---

## 9. Five Live-Debugging Exercises

### Exercise 1: Change the default utilisation target from 30% to 20%
- **Files to modify:**
  1. `lib/credit/calculations.ts`: Update `DEFAULT_TARGET_UTILISATION_PERCENT = 20`.
  2. `hooks/use-scoreloop.ts`: Update `loadDemoProfile()` where `targetUtilisationPercent: 30` is seeded if demo should also default to 20%.
  3. `components/action-centre/UtilisationPlanner.tsx`: Update the `(default)` badge condition (`preset === 20 ? " (default)" : ""`).
  4. `tests/unit/credit-engine.test.ts` & `docs/CREDIT_RULES.md`: Update default-target assertions and documentation.

### Exercise 2: Add a new credit-report discrepancy type (e.g., `duplicate_account`)
- **Files to modify:**
  1. `lib/types.ts`: Add `"duplicate_account"` to `DiscrepancyType` and `RuleId`.
  2. `lib/storage.ts`: Add `"duplicate_account"` to `VALID_DISCREPANCIES`.
  3. `components/onboarding/ProfileOnboardingForm.tsx`: Add the radio option to `DISCREPANCY_OPTIONS`.
  4. `lib/credit/rules.ts`, `lib/credit/priorities.ts`, `lib/credit/recommendations.ts`: Add evaluation rule, accuracy sub-order, and step-by-step instructions.
  5. `lib/dispute-template.ts` & `components/action-centre/DiscrepancyAssistant.tsx`: Add guidance entry to `DISCREPANCY_GUIDANCE` and `DISCREPANCY_CATEGORIES`.
  6. `tests/unit/`: Add rule + dispute template tests.

### Exercise 3: Change the prioritisation of two issues (e.g., rank `recent_missed_payment` ahead of `report_accuracy`)
- **Files to modify:**
  1. `lib/credit/priorities.ts`: Swap return tiers in `getPriorityTier` (`recent_missed_payment` -> `1`, `report_accuracy` -> `2`) and align `TIER_LABELS`.
  2. `docs/CREDIT_RULES.md`: Update Section 3 Priority Ranking Rules.
  3. `tests/unit/credit-engine.test.ts` & `tests/unit/phase3-edge-cases.test.ts`: Update priority-order test expectations.

### Exercise 4: Add another action status (e.g., `deferred`)
- **Files to modify:**
  1. `lib/types.ts`: Add `"deferred"` to `ActionStatus`.
  2. `lib/storage.ts`: Add `"deferred"` to `VALID_ACTION_STATUSES`.
  3. `components/action-centre/ActionCentreView.tsx`: Add `{ value: "deferred", label: "Deferred", badgeStyle: "..." }` to `ACTION_STATUS_OPTIONS`.
  4. `components/progress/ProgressDashboard.tsx`: Confirm whether `deferred` counts under pending/non-completed actions (already handled by `else { pendingActions += 1 }` unless a separate counter is desired).
  5. `tests/unit/phase2-action-progress.test.ts`: Test persistence of `"deferred"`.

### Exercise 5: Add a new analytics event without transmitting financial data (e.g., `dispute_draft_copied`)
- **Files to modify:**
  1. `lib/analytics.ts`: Add `"dispute_draft_copied"` to `AnalyticsEventName` (and verify any new metadata keys are non-PII enums in `ALLOWED_PROPERTY_KEYS`).
  2. `components/action-centre/DiscrepancyAssistant.tsx`: Call `trackEvent("dispute_draft_copied", { discrepancy_category: selectedCategory })` inside `handleCopy` after clipboard write succeeds.
  3. `docs/ANALYTICS_PLAN.md`: Document the event and allowed properties.
  4. `tests/unit/phase2-action-progress.test.ts`: Add a test asserting financial fields passed alongside the event are stripped.
