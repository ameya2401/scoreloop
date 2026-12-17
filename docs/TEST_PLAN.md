# Test Plan

This test plan covers deterministic unit logic (Vitest) and core user journeys (Playwright / browser verification).

## Test Matrix

| ID | Area | Scenario | Expected Outcome | Status |
| :--- | :--- | :--- | :--- | :--- |
| T-01 | Utilisation Calculations | Limit ₹50,000, balance ₹42,500, target 30% | Current utilisation `85%`, target balance `₹15,000`, paydown needed `₹27,500`. | PASSED (Vitest) |
| T-02 | Utilisation Edge Cases | Limit `0`, balance `0`; balance `> limit` (over-limit) | Limit `0` returns `null` utilisation without `NaN`/`Infinity`; balance `> limit` computes `>100%` and flags `high` severity. | PASSED (Vitest) |
| T-03 | Invalid Form Inputs | Score `250` or `950`, negative card limit, negative balance, negative enquiries, over-limit without explanation | Inline validation errors shown; invalid data not saved; form stays recoverable. | PASSED (Vitest) |
| T-04 | Profile Diagnosis | Rohan's profile vs. missed payment + unknown enquiry + missing optional score | Rohan yields 2 findings (`paid_loan_showing_active` + `high_utilisation`); missed payment, unknown enquiry, and missing score handled cleanly. | PASSED (Vitest) |
| T-05 | Recommendation Prioritisation | Profile with unknown account, missed payment, 90% utilisation, and 6 enquiries | Deterministic order: (1) report accuracy, (2) missed payment, (3) high utilisation, (4) enquiry review. | PASSED (Vitest) |
| T-06 | Dispute Draft Generation | Paid-but-active loan (`₹8,000`), incorrect balance, unknown account, late payment, unknown enquiry | Draft names the exact field to check, lists closure/payment evidence, uses non-PII placeholders, and excludes PAN/Aadhaar/account numbers. | PASSED (Vitest & Playwright) |
| T-07 | Local Storage | Save profile, 6 action statuses, dispute dates, recheck state, malformed JSON & exception fallbacks | State restores intact; legacy `"pending"` maps safely; corrupted `localStorage` payload and storage exceptions fall back without crashing. | PASSED (Vitest & Playwright) |
| T-08 | Progress & RBI Timeline | Calculate 30-day checkpoint, RBI reference dates (9th, 16th, 23rd, month-end including leap Feb), and days elapsed | `submissionDate + 30 days` and next 4 RBI reference dates calculate accurately in UTC; recheck persistence preserves original profile. | PASSED (Vitest & Playwright) |
| T-09 | Reset Functionality | Clear workspace state via `clearWorkspaceState` and UI Reset confirmation | `scoreloop_workspace_v1` removed from `localStorage`; UI returns cleanly to Landing screen. | PASSED (Vitest & Playwright) |
| T-10 | Small Screens | Render workspace at `375x812` mobile viewport | No horizontal overflow (`scrollWidth <= innerWidth`); readable text; minimum 44px tap targets on buttons and toggles. | PASSED (Playwright) |
| T-11 | Browser Refresh & Analytics | Live browser refresh mid-workflow and privacy-safe analytics sanitization check | Analytics allowlist sanitization unit-tested (`PASSED`); live browser reload persistence verified (`PASSED`). | PASSED (Vitest & Playwright) |
