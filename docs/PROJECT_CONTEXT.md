# Project Context

## Why ScoreLoop Exists

Most Indian credit apps stop at showing a three-digit score and a list of generic tips: pay on time, keep credit card utilisation low, avoid applying for too many loans, and check your report. When a consumer sees a score they want to improve, those tips do not tell them what to do first or how to separate two very different kinds of problems:

1. Financial habits they can change themselves, such as paying down a revolving credit card balance.
2. Errors in their credit report, such as a repaid personal loan still marked active with an open balance, which require formal verification and a dispute with the Credit Information Company (CIC) or lender.

ScoreLoop exists to turn credit-score monitoring into an actionable, trackable improvement workflow. This project is developed as an assignment for the Product Engineer Intern role at Sure Financial, Mumbai, with an emphasis on product judgment, financial accuracy, deterministic logic, and crisp user experience.

## Target User

An Indian retail credit user who already holds at least one active credit card or loan, sees a score they want to improve, and is unsure which issue to fix first. They do not need deep financial jargon; they need plain-language explanations, exact rupee targets where math applies, and step-by-step follow-through.

## User Pain Point

Consider a consumer with both high credit card utilisation and a reporting error on a closed loan. Ordinary dashboards show them a low score and generic advice, leaving them stuck on three questions:

- Which issue matters most right now?
- How much do I actually need to pay down on my card to hit a healthier utilisation level?
- If my loan was already repaid, how do I dispute it, what proof do I need, and when should I recheck my report?

Without structured follow-through, consumers either ignore report errors for months, apply for new credit blindly (which adds hard enquiries), or treat submitting a dispute as the finish line without verifying whether the report actually updated.

## Main Hypothesis

If a consumer receives a transparent, prioritised diagnosis that separates behavioural actions from credit-report disputes, provides concrete execution tools (utilisation rupee calculator, dispute draft generator, evidence checklist), and tracks follow-up dates through report verification, they are far more likely to complete meaningful corrective steps and verify the outcome.

## Differentiation from Ordinary Credit-Score Dashboards

ScoreLoop is intentionally not:

- Another CIBIL score dashboard or gauge.
- A generic financial chatbot or Q&A site.
- A basic EMI calculator.
- A credit-score simulator or point-prediction engine.
- A gamified badges-and-streaks app.

Its single differentiator is **credit report follow-through**:

- Every recommendation is tied to explicit evidence from the user's inputs.
- Behavioural improvements (utilisation reduction, payment habits) are separated cleanly from data-accuracy disputes.
- Users get ready-to-use dispute text, an evidence checklist, and realistic reporting timelines aligned with RBI directions.
- Progress tracking distinguishes between "dispute submitted" and "report rechecked and outcome recorded".
