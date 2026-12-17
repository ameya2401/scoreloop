# Product Specification

## 1. Navigation and Application Shell

ScoreLoop is a single-workspace web application organised into four focused views/sections accessible from a clean top workspace bar:

1. **Profile Intake** (Module A)
2. **Diagnosis** (Module B)
3. **Action Centre** (Module C)
4. **Progress Tracker** (Module D)

A persistent workspace banner/notice clearly states that ScoreLoop runs locally in the browser, does not connect to credit bureaus, and does not verify real account data. A **"Load Demo Profile (Rohan)"** action and **"Reset Data"** action are accessible from the workspace header or profile controls.

---

## 2. Module A: Credit Profile Intake

### Purpose
Collect only the minimum approximate information needed to run the deterministic diagnosis engine, without requesting sensitive identifiers.

### Form Fields and Validation Rules

| Field | Type | Required | Validation / Constraints | Helper / Explanation |
| :--- | :--- | :--- | :--- | :--- |
| Current Credit Score | Number | Optional | Integer between `300` and `900` if provided | Used for context only; never used to predict score changes. |
| Total Credit Card Limit (INR) | Number | Conditional / Required for utilisation | Finite number `>= 0`; if `0`, utilisation is skipped or flagged as no revolving limit | Approximate combined limit across active credit cards. |
| Outstanding Card Balance (INR) | Number | Conditional / Required if limit > 0 | Finite number `>= 0`; if balance exceeds limit (`>100%`), require a short explicit explanation before continuing | Total billed + unbilled balance currently showing on cards. |
| Payment Behaviour | Select | Required | Enum: `always_on_time`, `occasional_delay`, `recent_missed_payment`, `minimum_due_only`, `unsure_or_misreported` | Reflects recent EMI and card bill repayment pattern. |
| Recent Credit Enquiries (last 6 months) | Number | Required | Integer `>= 0` and `<= 50` | Approximate number of new loan/card applications made recently. |
| Potential Report Discrepancy | Select / Structured Sub-fields | Required | Enum: `none`, `paid_loan_showing_active`, `unknown_account`, `incorrect_late_payment`, `unknown_enquiry` | Indicates whether something on the report looks inaccurate. |
| Discrepancy Details (conditional) | Text / Number | Optional when discrepancy != `none` | Account type (e.g., Personal Loan), reported outstanding amount (`>= 0`), and short non-PII note | Never ask for account numbers, PAN, Aadhaar, or card numbers. |

### Privacy Guardrails on Input
- Explicitly state next to inputs: do not enter PAN, Aadhaar, bank credentials, full card numbers, or loan account numbers.
- If a user pastes text matching obvious 10-character PAN or 12-digit Aadhaar patterns into free-text notes, warn them to remove sensitive identifiers before saving.

### Acceptance Criteria (Module A)
- Submitting valid data updates the diagnosis immediately and persists state in `localStorage`.
- Invalid inputs (negative amounts, score outside 300 to 900, non-numeric values) show clear inline error messages without crashing or clearing valid fields.
- Clicking "Load Demo Profile (Rohan)" populates Rohan's synthetic data with a clear **"Fictional Demo Profile"** label.

---

## 3. Module B: Credit Diagnosis Engine

### Purpose
Evaluate the profile through deterministic TypeScript rules and display ranked findings.

### Output Per Finding / Recommendation
Each finding and recommendation card displays:
- **Title & Priority Rank** (`#1..N` with priority tier label)
- **Issue Type** (`Report accuracy` vs. `Financial behaviour`) and **Severity** (`High`, `Medium`, `Low`)
- **Why It Matters** (plain-language explanation grounded in official CIBIL/RBI factors)
- **Based on Your Input** (exact numbers or selections entered by the user)
- **Recommended Next Action** (single clear step)
- **Step-by-Step Instructions** (concrete actionable checklist)
- **Suggested Follow-Up** (when to recheck or confirm)

### Experiment Support (Priority Display Mode)
Supports toggling or configuring display mode per `EXPERIMENT_PLAN.md`:
- **Variant A:** All ranked recommendations shown together.
- **Variant B:** Highest-priority next action highlighted first, with secondary findings expandable below.

### Acceptance Criteria (Module B)
- Every finding cites the exact user input that triggered it.
- Zero fabricated score weights or projected point gains are shown.
- Behavioural issues and potential report discrepancies are visually and conceptually distinct.

---

## 4. Module C: Action Centre

### 4.1 Credit Utilisation Planner
- Displays current utilisation percentage (`(balance / limit) * 100`).
- Provides an adjustable target utilisation selector (e.g., presets `10%`, `20%`, `30%`, or custom slider/input from `5%` to `50%`).
- Labels `30%` explicitly as a **user-adjustable planning target**, never an official CIBIL cutoff.
- Computes:
  - Target balance: `limit * (targetPercent / 100)`
  - Amount to pay down: `max(0, currentBalance - targetBalance)`
- Explains the paydown amount in plain INR language.
- Displays a conservative reminder: do not borrow money, take personal loans, or skip essential household expenses to hit a utilisation target.

### 4.2 Report Discrepancy & Dispute Helper
- Identifies the exact report section/field to inspect (e.g., Account Status and Current Balance in the Accounts section, or Enquiries section).
- Generates a tailored **Evidence Checklist** (e.g., No Objection Certificate / Closure Letter, final payment receipt/bank statement reference, loan closure confirmation email).
- Generates a plain-language **Dispute Draft Message** suitable for the lender's nodal/grievance desk or the bureau's online dispute form, using placeholders like `[YOUR_LOAN_ACCOUNT_REF]` instead of storing real identifiers.
- Provides a **Copy Message** button with accessible feedback ("Copied to clipboard").

### 4.3 Payment Behaviour Checklist
- Shown when payment risk, minimum-due-only usage, or recent delays are present (or available as preventive steps).
- Provides practical actions (e.g., enable auto-debit for at least total amount due if cash flow allows, align billing dates, keep a 3-day buffer before due date).
- Never advises delaying or ignoring essential living obligations.

### Acceptance Criteria (Module C)
- Adjusting the target utilisation recalculates the rupee paydown target instantaneously.
- Copy button copies the full dispute draft cleanly and works across desktop and mobile browsers.

---

## 5. Module D: Progress Tracker

### Purpose
Track execution from diagnosis through post-dispute report verification.

### Interactions
- **Action Checklist:** Toggle each generated action between `pending` and `completed`, with timestamp.
- **Dispute Lifecycle Tracking:**
  - Status selector: `not_started`, `evidence_gathered`, `submitted`, `under_review`, `resolved`
  - **Dispute Submission Date** input (date picker)
  - Auto-calculated **30-Day Regulatory Checkpoint** (`submissionDate + 30 calendar days`) and **Suggested Follow-Up Date** (editable by user)
  - Display upcoming **RBI Reporting Reference Dates** (9th, 16th, 23rd, and last day of the month, effective July 1, 2026 framework) clearly labelled as institutional submission reference dates, not guaranteed user score-update dates.
- **Report Recheck Verification:**
  - Checkbox / button to mark **"Report Rechecked"** with recheck date.
  - Outcome selector: `corrected`, `unchanged`, `rejected`.
  - Guidance if `unchanged` or `rejected` after 30 days (escalate to lender grievance officer / RBI Ombudsman channel as appropriate).
- **Reset Data:** Clears `localStorage` state after confirmation and restores clean initial state (or offers loading Rohan's demo again).

### Acceptance Criteria (Module D)
- Refreshing the browser preserves all profile inputs, action completions, dispute dates, and recheck outcomes.
- Submitting a dispute never automatically marks the issue as resolved or corrected; only explicit user verification records `corrected`.
- Works cleanly on mobile (375px+) and desktop viewports with no horizontal overflow.
