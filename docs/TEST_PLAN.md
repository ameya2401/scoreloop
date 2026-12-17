# Test Plan

This test plan covers deterministic unit logic (Vitest) and core user journeys (Playwright / browser verification).

## Test Matrix

| ID | Area | Scenario | Expected Outcome | Status |
| :--- | :--- | :--- | :--- | :--- |
| T-01 | Utilisation Calculations | Limit ₹50,000, balance ₹42,500, target 30% | Current utilisation `85.0%`, target balance `₹15,000`, paydown needed `₹27,500`. | NOT TESTED |
| T-02 | Utilisation Edge Cases | Limit `0`, balance `0`; balance `> limit` (over-limit) | Limit `0` returns `null` utilisation without `NaN`/`Infinity`; balance `> limit` computes `>100%` and flags `high` severity. | NOT TESTED |
| T-03 | Invalid Form Inputs | Score `250` or `950`, negative card limit, negative balance, negative enquiries, missing discrepancy note | Inline validation errors shown; invalid data not saved; form stays recoverable. | NOT TESTED |
| T-04 | Profile Diagnosis | Rohan's profile vs. clean profile vs. missed payment + unknown account | Rohan yields 2 findings (`paid_loan_showing_active` + `high_utilisation`); clean profile yields zero critical issues; missed payment + unknown account flags both. | NOT TESTED |
| T-05 | Recommendation Prioritisation | Profile with missed payment, paid-but-active loan, and 85% utilisation | Deterministic order: (1) recent missed payment, (2) report inaccuracy, (3) 85% utilisation. | NOT TESTED |
| T-06 | Dispute Draft Generation | Paid-but-active loan (`₹8,000`), unknown account, incorrect late payment | Draft names the exact field to check, lists closure/payment evidence, uses non-PII placeholders, and excludes PAN/Aadhaar/account numbers. | NOT TESTED |
| T-07 | Local Storage | Save profile, reload browser, inspect malformed JSON fallback | State restores intact on reload; corrupted `localStorage` payload falls back safely without crashing. | NOT TESTED |
| T-08 | Progress Tracking | Mark action complete, set dispute submission date, record recheck outcome | 30-day checkpoint calculates `submissionDate + 30 days`; submitting a dispute does not auto-mark `corrected`; recheck outcome persists. | NOT TESTED |
| T-09 | Reset Functionality | Click Reset Data and confirm | `scoreloop_workspace_v1` removed from `localStorage`; UI returns to clean initial state. | NOT TESTED |
| T-10 | Small Screens | Render workspace at `375x812` mobile viewport | No horizontal overflow; readable text; minimum 44px tap targets on buttons and toggles. | NOT TESTED |
| T-11 | Browser Refresh | Refresh mid-workflow after editing target utilisation and dispute date | Target utilisation, checked actions, dispute dates, and recheck state remain intact. | NOT TESTED |
