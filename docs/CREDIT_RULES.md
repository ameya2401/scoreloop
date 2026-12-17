# Credit Rules and Calculations

This document defines every calculation, threshold, and deterministic rule used by ScoreLoop's TypeScript engine (`lib/credit/`).

## Separation of Verified Facts vs. Planning Assumptions

| Category | Item | Basis / Source |
| :--- | :--- | :--- |
| **Verified Fact** | CIBIL scores range from 300 to 900. | Official CIBIL FAQ (`cibil.com/faq-brochure`) |
| **Verified Fact** | Major CIBIL score factors include payment history, credit utilisation, credit mix, credit history length, and recent enquiries. | Official CIBIL FAQ & Credit Basics |
| **Verified Fact** | CIBIL online disputes are resolved with lender verification under a 30-calendar-day regulatory framework. | Official CIBIL Dispute Guide & RBI CIC Directions |
| **Verified Fact** | Effective July 1, 2026, RBI reporting framework uses reference dates of the 9th, 16th, 23rd, and last day of the month for Credit Institution submissions (full file at month-end, incremental updates on intermediate cycles). | RBI CIC Amendment Directions, 2025 |
| **Product Planning Target** | 30% credit utilisation target (user-adjustable). | Conservative industry planning convention; **not** an official CIBIL cutoff or guaranteed score threshold. |
| **Product Prioritisation Rule** | Ranking score-impacting accuracy errors and severe utilisation/missed payments above minor preventive items. | ScoreLoop transparent deterministic heuristic for action ordering. |

ScoreLoop **never** invents proprietary CIBIL weights (such as "35% payment history") and **never** outputs projected point gains.

---

## 1. Calculations (`lib/credit/calculations.ts`)

### 1.1 Credit Utilisation Percentage
```
If creditCardLimit <= 0:
  utilisationPercent = null (not applicable)
Else:
  utilisationPercent = roundToOneDecimal((outstandingCardBalance / creditCardLimit) * 100)
```
- **Example (Rohan):** Limit = ₹50,000, Balance = ₹42,500 -> `(42500 / 50000) * 100 = 85.0%`.
- **Edge Case:** Balance > Limit (e.g., ₹55,000 on ₹50,000 limit) -> `110.0%`, flagged as over-limit high severity.

### 1.2 Target Balance & Paydown Amount
Given `targetUtilisationPercent` (default `30`, user-adjustable within `5` to `50`):
```
targetBalance = roundToNearestRupee(creditCardLimit * (targetUtilisationPercent / 100))
paydownNeeded = max(0, roundToNearestRupee(outstandingCardBalance - targetBalance))
```
- **Example (Rohan at 30% target):** `50000 * 0.30 = ₹15,000` target balance. `42500 - 15000 = ₹27,500` paydown needed.
- **Example (Already below target):** Limit = ₹50,000, Balance = ₹10,000 (20%), Target = 30% (₹15,000) -> `paydownNeeded = ₹0`.

### 1.3 Dispute 30-Day Checkpoint & Next Reporting Reference Dates
Given `submissionDate` (ISO `YYYY-MM-DD`):
```
regulatoryCheckpointDate = addCalendarDays(submissionDate, 30)
```
Given any reference date `today`:
```
nextReportingReferenceDates = next occurrences of day 9, 16, 23, and lastDayOfMonth(date) >= today
```
Note: Displayed strictly as CIC reporting reference dates under the July 1, 2026 RBI framework, not guaranteed dates when an individual's score will change.

---

## 2. Deterministic Diagnosis Rules (`lib/credit/rules.ts`)

### Rule R1: Paid Loan Still Showing Active / Outstanding (`paid_loan_showing_active`)
- **Trigger:** `discrepancyType === 'paid_loan_showing_active'`
- **Category:** `report_accuracy`
- **Severity:** `high`
- **Why it matters:** An active loan with a reported outstanding balance inflates apparent debt obligations and can distort lender affordability checks and bureau data.
- **Recommended action:** Gather closure proof (NOC / zero-balance statement) and raise a dispute with the bureau and lender.

### Rule R2: Unknown Account in Report (`unknown_account`)
- **Trigger:** `discrepancyType === 'unknown_account'`
- **Category:** `report_accuracy`
- **Severity:** `high`
- **Why it matters:** An unrecognised loan or card may indicate a reporting mismatch or unauthorised credit activity that requires immediate verification.
- **Recommended action:** Verify account details in the CIR Accounts section and file a dispute immediately with supporting identity/non-association statement.

### Rule R3: Potentially Incorrect Late Payment Reporting (`incorrect_late_payment` or `paymentBehaviour === 'unsure_or_misreported'`)
- **Trigger:** `discrepancyType === 'incorrect_late_payment'` OR `paymentBehaviour === 'unsure_or_misreported'`
- **Category:** `report_accuracy`
- **Severity:** `high`
- **Why it matters:** Payment history is a primary factor in credit evaluation; an erroneous late-payment marker can suppress a profile even when bills were paid on time.
- **Recommended action:** Cross-check bank/UPI payment timestamps against statement due dates and submit a payment-history correction dispute.

### Rule R4: High Credit Card Utilisation (`high_utilisation`)
- **Trigger:** `utilisationPercent !== null && utilisationPercent > 30`
- **Severity:**
  - `high` if `utilisationPercent >= 75`
  - `medium` if `utilisationPercent >= 30 && utilisationPercent < 75` (strictly `> 30`)
- **Category:** `behavioural`
- **Why it matters:** Using a large share of available revolving credit signals higher credit reliance. Lowering balances reduces utilisation without taking new debt.
- **Recommended action:** Plan affordable repayments toward your chosen target (e.g., 30% planning target) before statement generation, without borrowing or cutting essentials.

### Rule R5: Recent Missed Payment or Minimum-Due Pattern (`payment_management_risk`)
- **Trigger:** `paymentBehaviour === 'recent_missed_payment'` OR `paymentBehaviour === 'occasional_delay'` OR `paymentBehaviour === 'minimum_due_only'`
- **Severity:**
  - `high` if `paymentBehaviour === 'recent_missed_payment'`
  - `medium` if `paymentBehaviour === 'occasional_delay'` or `paymentBehaviour === 'minimum_due_only'`
- **Category:** `behavioural`
- **Why it matters:** Missed or delayed payments directly hurt payment history, while paying only the minimum due keeps balances high and compounds interest.
- **Recommended action:** Clear any past-due amount first if affordable, set up payment reminders 3 days ahead of due dates, and pay more than the minimum due where possible.

### Rule R6: Unknown or High Recent Credit Enquiries (`unknown_enquiry` and `concerning_enquiries`)
- **Trigger A (`unknown_enquiry`):** `discrepancyType === 'unknown_enquiry'` (`report_accuracy`, `high` severity). Suggests checking the querying institution name and raising an enquiry verification request without automatically classifying it as fraud or promising removal.
- **Trigger B (`concerning_enquiries`):** `recentEnquiries >= 4` (`behavioural`, `medium` severity). Explains that multiple applications in a short window can signal credit demand without inventing a point deduction.

---

## 3. Priority Ranking Rules (`lib/credit/priorities.ts`)

Actions are sorted deterministically using `(priorityTier, severityWeight, accuracySubOrder)`:

1. **Tier 1: Potential inaccurate account reporting requiring investigation** (`unknown_account`, `paid_loan_showing_active`, `incorrect_late_payment`, `unknown_enquiry`) — placed first because lender/bureau verification takes external review time (up to the 30-calendar-day framework).
2. **Tier 2: Active payment problems** (`payment_management_risk` with `recent_missed_payment`) — urgent regularisation to stop additional delinquency days.
3. **Tier 3: High credit utilisation** (`high_utilisation` — high severity `>= 75%` ranked ahead of medium severity `> 30%` and `< 75%`).
4. **Tier 4: Payment-management risks** (`payment_management_risk` with `occasional_delay` or `minimum_due_only`).
5. **Tier 5: Review of recent enquiries** (`concerning_enquiries` when `recentEnquiries >= 4`).

### Expected Output for Rohan's Demo Profile
Inputs: Score `682`, Card Limit `₹50,000`, Card Balance `₹42,500` (85%), Payment Behaviour `always_on_time`, Enquiries `1`, Discrepancy `paid_loan_showing_active` (Personal Loan, ₹8,000 reported outstanding, actually repaid).

Expected Diagnosis Findings (in priority order):
1. **Paid Loan Still Showing Outstanding** (`report_accuracy`, `high` severity) -> Evidence: Personal loan reported active with ₹8,000 outstanding despite full repayment.
2. **High Credit Card Utilisation** (`behavioural`, `high` severity) -> Evidence: 85.0% utilisation (₹42,500 of ₹50,000 limit); ₹27,500 paydown needed to reach a 30% (₹15,000) planning target.
