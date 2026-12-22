# ScoreLoop: Complete Project Overview

**Tagline:** Don't just check your score. Fix what is holding it back.  
**Context:** Product Engineer Intern assignment for Sure Financial, Mumbai.  
**Repository:** `https://github.com/ameya2401/scoreloop`

---

## 1. What ScoreLoop Is (and Why It Exists)

Most consumer credit apps in India (such as CRED, Paisabazaar, Paytm, or OneScore) focus on showing a three-digit credit score alongside generic tips ("pay on time", "keep utilisation low") and cross-selling new loans or credit cards.

When an Indian consumer actually wants to improve their credit profile, generic advice fails to answer:
- Which issue should I fix first?
- How much do I need to pay down on my credit card in rupees?
- What if my score is being held back by an error on my credit report (for example, a loan I already paid off still showing as active)?

**ScoreLoop's core differentiator is credit report follow-through.** It separates **financial behaviour you control** from **credit report inaccuracies that require verification**, ranks what to do first using deterministic rules, and guides the user from diagnosis through dispute drafting, 30-day follow-up tracking, and explicit report re-check verification.

### What ScoreLoop Intentionally Does Not Build
- No passive CIBIL score gauge or score-prediction engine (never claims "+25 points").
- No generative AI / LLM financial chatbot.
- No loan or credit card cross-selling, and no advice to borrow money to improve utilisation.
- No PAN, Aadhaar, bank login, card number, or raw bureau PDF collection.

---

## 2. End-to-End User Flow

1. **Landing Screen (`LandingHero.tsx`):**
   - Explains the two-track model (*Behaviour you control* vs. *Report accuracy you can verify*) and privacy commitments.
   - Offers two entry points: **Build my credit action plan** (guided intake) and **Explore demo profile (Rohan)** (1-click synthetic walkthrough).

2. **Guided 3-Step Profile Onboarding (`ProfileOnboardingForm.tsx`):**
   - **Step 1:** Current credit score (optional, 300 to 900, skippable), total credit card limit (₹), and current outstanding card balance (₹). If balance exceeds limit, the user must provide an explicit brief explanation before continuing.
   - **Step 2:** Payment behaviour (`always_on_time`, `minimum_due_only`, `occasional_delay`, `recent_missed_payment`, `unsure_or_misreported`) and recent credit enquiries (last 6 months, default `0`).
   - **Step 3:** Potential report discrepancies (`none`, `paid_loan_showing_active`, `incorrect_outstanding_balance`, `incorrect_late_payment`, `unknown_account`, `unknown_enquiry`) plus optional non-identifying details.

3. **Credit Diagnosis (`DiagnosisView.tsx`):**
   - Summarises score, exact card utilisation percentage, issue counts (report accuracy vs. behavioural), and top priority focus.
   - Includes an interactive **Credit Utilisation Planner** defaulting to a `30%` adjustable planning target (`10%` to `50%` presets + `5%` to `50%` slider).
   - Displays the **#1 highest-priority action** prominently, with remaining findings below (toggleable between **Top priority first** and **Show all together**).

4. **Action Centre (`ActionCentreView.tsx`, `UtilisationPlanner.tsx`, `DiscrepancyAssistant.tsx`):**
   - Lists every recommended action with 6 statuses (`Not started`, `In progress`, `Completed`, `Verification needed`, `Resolved`, `Unable to resolve`).
   - Provides the interactive **Utilisation Planner** with a responsible-finance reminder.
   - Provides the **Credit Report Discrepancy Assistant**: tells the user which report section to check, gives a tickable evidence checklist, generates an editable dispute message with non-PII placeholders, supports **Copy message** and **Reset message**, links to official CIBIL/RBI channels, and records the dispute submission date.

5. **Progress Tracker & Report Re-check (`ProgressView.tsx`, `ProgressDashboard.tsx`, `DisputeTracker.tsx`, `ReportRecheckPanel.tsx`):**
   - **Progress Dashboard:** Real numeric counts from local storage (total actions, completed/resolved, pending, disputes tracked, reports rechecked).
   - **Dispute & RBI Timeline:** Shows date initiated, days elapsed, 30-day regulatory checkpoint, editable follow-up date, last report review date, and upcoming RBI reporting reference dates.
   - **Report Re-check Verification:** Asks 5 verification questions (*Did account change? Marked closed? Balance corrected? Still unresolved? Dispute rejected?*) and shows a **Before / After comparison** without overwriting original profile inputs.
   - **Reset Data:** Confirmation-gated button that clears `localStorage` back to a clean state.

---

## 3. Pre-Loaded Demo Profile ("Rohan")

Clearly badged as **fictional synthetic data** (`lib/demo-data.ts`):
- **Credit score:** `682`
- **Credit card limit:** `₹50,000`
- **Outstanding card balance:** `₹42,500` (**85%** utilisation)
- **Payment behaviour:** Always on time
- **Recent enquiries:** `1`
- **Report discrepancy:** Fully repaid **Personal Loan** still shown as active with **₹8,000** outstanding.
- **Resulting diagnosis:**
  - **#1 Priority (Report Accuracy):** Paid loan still showing active (verify NOC/closure letter, final payment receipt, lender statement, and dispute via official channel).
  - **#2 Priority (Behavioural):** High card utilisation at 85% (`₹27,500` paydown needed to reach a `30%` / `₹15,000` planning target).

---

## 4. Deterministic Credit Engine & Financial Rules

All financial calculations and rules live in pure TypeScript under `lib/credit/` (zero React, DOM, or AI dependencies):

- **Calculations (`lib/credit/calculations.ts`):**
  - `Utilisation % = roundToOneDecimal((outstanding / limit) * 100)` (`null` if `limit <= 0`).
  - `Target balance = round(limit * (targetPercent / 100))`; `Paydown needed = max(0, round(balance - targetBalance))`.
  - **30% rule:** Explicitly framed as a user-adjustable planning preference, never an official CIBIL cutoff or guaranteed score threshold.
- **8 Deterministic Rules (`lib/credit/rules.ts`):**
  1. `paid_loan_showing_active` (`report_accuracy`, high)
  2. `incorrect_outstanding_balance` (`report_accuracy`, high)
  3. `unknown_account` (`report_accuracy`, high; never auto-classified as fraud or guaranteed removal)
  4. `incorrect_late_payment` (`report_accuracy`, high; triggers on discrepancy or `unsure_or_misreported`)
  5. `unknown_enquiry` (`report_accuracy`, high)
  6. `payment_management_risk` (`behavioural`, high for `recent_missed_payment`; medium for `occasional_delay` or `minimum_due_only`)
  7. `high_utilisation` (`behavioural`, high if `>= 75%` or over-limit; medium if `> 30% && < 75%`)
  8. `concerning_enquiries` (`behavioural`, medium if `recentEnquiriesCount >= 4`)
- **5-Tier Priority Ranking (`lib/credit/priorities.ts`):**
  1. Potential inaccurate account reporting (`report_accuracy`)
  2. Active missed payment (`recent_missed_payment`)
  3. High credit utilisation (`>= 75%` before `> 30%`)
  4. Payment-management habits (`occasional_delay`, `minimum_due_only`)
  5. Review of recent enquiries (`>= 4`)

### Regulatory Grounding (CIBIL & RBI 2025 Directions)
- **CIBIL:** Score range `300 to 900`; evaluated from Accounts and Enquiries sections; disputes routed to the reporting Credit Institution for validation (`cibil.com`).
- **RBI CIC Amendment Directions, 2025:** Effective **July 1, 2026**, credit institutions submit data against reference dates of the **9th, 16th, 23rd, and last day of the month** (presented strictly as institutional submission reference dates, not guaranteed user score-update dates). Disputes follow a **30-calendar-day** overall resolution framework.

---

## 5. Technical Stack & Architecture

- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3`.
- **State & Storage:** `hooks/use-scoreloop.ts` uses `useSyncExternalStore` backed by `lib/storage.ts` (`localStorage` key `scoreloop_workspace_v1`). Handled safely for SSR, empty storage, malformed JSON, legacy status migration, and storage access exceptions.
- **Dispute Templates:** `lib/dispute-template.ts` generates editable drafts with bracketed non-PII placeholders (`[LENDER_OR_CREDIT_BUREAU_NAME]`, `[YOUR_ACCOUNT_OR_ENQUIRY_REFERENCE_FROM_REPORT]`) so no unverified facts are fabricated.
- **Privacy-Safe Analytics:** `lib/analytics.ts` supports 8 workflow events (`profile_started`, `profile_completed`, `demo_profile_loaded`, `plan_generated`, `action_viewed`, `action_completed`, `dispute_started`, `report_rechecked`) via optional PostHog (`NEXT_PUBLIC_POSTHOG_KEY`), operates as a silent no-op when unconfigured, and enforces an allowlist (`sanitizeAnalyticsProperties`) that strips all scores, balances, limits, PAN/Aadhaar patterns, names, loan IDs, and dispute text.
- **Design System:** Preserves root `DESIGN.md` untouched and bridges it with restrained lime-green accents (`#ECFCCB` / `#1A2E05`) and near-white/black editorial surfaces (`docs/DESIGN_SYSTEM.md`).

### Folder Structure
- `app/`: `layout.tsx`, `page.tsx`, `globals.css`, `icon.svg`
- `components/onboarding/`: `LandingHero.tsx`, `ProfileOnboardingForm.tsx`
- `components/diagnosis/`: `DiagnosisView.tsx`
- `components/action-centre/`: `ActionCentreView.tsx`, `UtilisationPlanner.tsx`, `DiscrepancyAssistant.tsx`
- `components/progress/`: `ProgressView.tsx`, `ProgressDashboard.tsx`, `DisputeTracker.tsx`, `ReportRecheckPanel.tsx`
- `components/shared/`: `WorkspaceShell.tsx`
- `hooks/`: `use-scoreloop.ts`
- `lib/credit/`: `calculations.ts`, `rules.ts`, `priorities.ts`, `recommendations.ts`, `engine.ts`
- `lib/`: `types.ts`, `validation.ts`, `demo-data.ts`, `dispute-template.ts`, `storage.ts`, `analytics.ts`
- `tests/unit/` & `tests/e2e/`: Vitest unit suites and Playwright E2E suite
- `docs/`: Full product, rules, architecture, security, analytics, experiment, test, and interview documentation

---

## 6. Metrics, Experiment & Quality Verification

- **North-Star Metric:** **Verified Action Rate** (percentage of diagnosed users who complete at least one action and record a report re-check outcome).
- **A/B Experiment (`EXPERIMENT_PLAN.md`):** Compares `A_all_together` (all recommendations shown equally) vs. `B_top_priority_first` (#1 priority highlighted first, secondary items collapsible), measuring 7-day first-action completion.
- **Automated Verification Results (verified after final code edit):**
  - `npm test` (Vitest): **4 files, 34/34 tests passed**
  - `npx tsc --noEmit`: **0 errors**
  - `npm run lint`: **0 errors**
  - `npm run build`: **Passed** (`/`, `/_not-found`, `/icon.svg`)
  - `npx playwright test` (Chromium): **3/3 E2E tests passed** (full 14-step custom flow + refresh + reset with 0 console errors; Rohan demo + official links + zero point predictions; zero-limit + 375px mobile viewport with 0 horizontal overflow)

---

## 7. Known Limitations, Next Steps & Documentation Index

- **Limitations:** No live CIBIL/bureau API, no Account Aggregator sync, self-reported inputs, unencrypted single-browser `localStorage`, and external two-person human usability sessions + Vercel live deployment remain to be executed by the owner.
- **Key Docs:**
  - Engineering Rules: [`AGENTS.md`](../AGENTS.md)
  - Credit Rules & Math: [`docs/CREDIT_RULES.md`](./CREDIT_RULES.md)
  - Product Spec & Data Model: [`docs/PRODUCT_SPEC.md`](./PRODUCT_SPEC.md), [`docs/DATA_MODEL.md`](./DATA_MODEL.md)
  - Architecture & Security: [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md), [`docs/SECURITY_PRIVACY.md`](./SECURITY_PRIVACY.md)
  - QA, Failures & Usability Protocol: [`docs/TEST_PLAN.md`](./TEST_PLAN.md), [`docs/FAILURE_LOG.md`](./FAILURE_LOG.md), [`docs/USABILITY_TEST.md`](./USABILITY_TEST.md)
  - Product, Analytics & Experiment: [`docs/ANALYTICS_PLAN.md`](./ANALYTICS_PLAN.md), [`docs/EXPERIMENT_PLAN.md`](./EXPERIMENT_PLAN.md)
  - Presentation & Interview Prep: [`docs/DEMO_SCRIPT.md`](./DEMO_SCRIPT.md), [`docs/INTERVIEW_PREP.md`](./INTERVIEW_PREP.md), [`docs/ONE_HOUR_INTERVIEW_MASTER_GUIDE.md`](./ONE_HOUR_INTERVIEW_MASTER_GUIDE.md)
