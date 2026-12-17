# Product Brief

## Problem Statement

Indian credit consumers frequently know their credit score is lower than desired, yet generic advice leaves them unable to act effectively. Specifically, users struggle to prioritise between paying down high revolving card balances and resolving inaccurate bureau entries (such as repaid loans still showing outstanding balances), and they lack a structured way to track disputes until the credit report reflects the correction.

## Target Audience

- **Primary user:** Indian consumers with an active credit card and/or loan who want to improve their credit profile without sharing sensitive identity credentials or uploading raw bureau PDFs.
- **Primary initial scenario:** A user with high credit card utilisation who also notices a previously repaid loan still listed as active with an outstanding balance.

## Value Proposition

**Tagline:** Don't just check your score. Fix what is holding it back.

ScoreLoop gives users:

1. A lightweight, privacy-first profile intake using approximate figures (no PAN, Aadhaar, card numbers, or bank logins).
2. A deterministic, transparent diagnosis engine that ranks issues by severity and actionability.
3. An execution-ready Action Centre with a utilisation paydown calculator, payment management checklists, and a plain-language dispute generator with an evidence checklist.
4. A Progress Tracker that tracks action completion, dispute submission dates, 30-day resolution checkpoints, and final report recheck outcomes (`corrected`, `unchanged`, or `rejected`).

## MVP Scope

The MVP consists of four core modules plus a pre-loaded synthetic demo profile ("Rohan"):

- **Module A (Credit Profile):** Minimal intake for optional credit score, card limit, outstanding card balance, payment behaviour, recent enquiry count, and potential report discrepancies.
- **Module B (Credit Diagnosis Engine):** Deterministic TypeScript rules engine identifying high utilisation, missed or potentially misreported payments, paid loans still showing outstanding, unknown accounts, concerning recent enquiries, and payment-management risks.
- **Module C (Action Centre):** Interactive utilisation target planner (default adjustable 30% planning target), evidence checklist and copyable dispute drafts for discrepancies, and payment prevention checklists.
- **Module D (Progress Tracker):** Local browser persistence (`localStorage`) for completed actions, dispute status, submission date, follow-up reminder date, report recheck status, outcome recording, and full data reset.

## Non-Goals

- Live connections to CIBIL, Experian, Equifax, CRIF High Mark, or Account Aggregator networks.
- Bureau report PDF parsing or OCR.
- Generative AI or LLM-generated financial advice.
- Score-point prediction (never claim "+X points").
- Legal guarantees or RBI compensation eligibility calculators.
- User authentication, backend databases, or server-side storage of personal financial figures.

## Product Success Criteria

1. **Clarity:** A user with limited financial knowledge can inspect Rohan's demo profile or enter their own approximate numbers and identify their top-priority action in under 60 seconds.
2. **Trust and Accuracy:** Every rule, threshold, and regulatory timeline (including the 30-day dispute window and RBI reporting reference dates) is presented conservatively without fabricated scoring weights or score predictions.
3. **End-to-End Follow-Through:** Users can diagnose issues, copy a tailored dispute message, mark actions complete, set a follow-up date, and record a report recheck outcome across browser reloads.
4. **Verified Action Rate (North-Star Metric):** Users progress from diagnosis through at least one completed action and recorded report verification without leaking personal financial data to analytics.
