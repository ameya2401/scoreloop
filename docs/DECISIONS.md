# Architecture & Product Decisions

## D-01: Deterministic TypeScript Rules Engine Instead of Generative AI
- **Decision:** Implement all diagnosis rules, priority ordering, and dispute templates in plain deterministic TypeScript (`lib/credit/`).
- **Reason:** Financial guidance must be predictable, testable, explainable, and free of hallucinated scoring weights or point predictions. Zero external AI APIs also eliminates latency, API cost, and privacy leakage of user financial inputs.

## D-02: Local-Only Persistence (`localStorage`) Without Backend Auth
- **Decision:** Store workspace state solely in browser `localStorage` with a versioned schema and explicit reset control.
- **Reason:** Keeps onboarding friction near zero for an interview prototype and real-user test while eliminating server-side PII risk. Trade-off: state does not sync across devices and is lost if browser storage is cleared.

## D-03: Separate Behavioural Actions from Report-Accuracy Disputes
- **Decision:** Classify every finding as either `behavioural` or `report_accuracy` and reflect that split across Diagnosis, Action Centre, and Progress Tracker.
- **Reason:** Paying down a credit card is completely within the user's control, whereas fixing a paid-but-active loan requires lender/bureau verification and a 30-day dispute loop. Treating both identically confuses users.

## D-04: Conservative 30% Planning Target (User-Adjustable)
- **Decision:** Default the utilisation calculator to 30% while labelling it as an adjustable planning target and letting users pick 10% to 50%.
- **Reason:** CIBIL does not publish an official 30% cutoff. Making the target explicit and adjustable preserves user utility while staying strictly faithful to official CIBIL disclosures.

## D-05: Preserve Existing `DESIGN.md` Visual System with Restrained Fintech Accents
- **Decision:** Keep the existing Notion-derived `DESIGN.md` at repository root untouched and bridge its clean white/grey/black editorial tokens with restrained lime-green positive accents inspired by Sure's brand.
- **Reason:** Avoids overwriting existing workspace design guidance while achieving a calm, high-contrast fintech workspace without visual clutter.

## D-06: Optional No-Op PostHog Wrapper
- **Decision:** Wrap analytics in `lib/analytics.ts` so the app runs cleanly when `NEXT_PUBLIC_POSTHOG_KEY` is absent, and strictly filter out all numeric financial figures.
- **Reason:** Demonstrates production instrumentation thinking (aligned with Sure's stack) without failing local runs or risking financial data leakage.
