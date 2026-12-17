# Architecture

## System Overview

ScoreLoop is a client-first Next.js App Router application with zero backend database, zero authentication, and zero external AI dependencies. All financial calculations, diagnostic rules, priority sorting, and dispute drafting run deterministically in plain TypeScript on the client. User state persists locally in `localStorage`.

```mermaid
flowchart TD
    User["User Input or Demo Profile (Rohan)"] --> Hook["useScoreLoop State Hook"]
    Hook --> Storage["Browser localStorage (scoreloop_v1)"]
    Hook --> Engine["Deterministic Credit Engine (lib/credit/engine.ts)"]
    Engine --> Calc["Calculations (utilisation, paydown, dates)"]
    Engine --> Rules["Rules Evaluator (6 core rules)"]
    Rules --> Priorities["Priority Ranker"]
    Priorities --> ActionGen["Action & Dispute Template Generator"]
    ActionGen --> UI["Workspace UI (Profile, Diagnosis, Action Centre, Progress)"]
    UI --> Analytics["Optional PostHog Analytics (no-op if unconfigured, zero PII)"]
```

## Module Responsibilities

### 1. Application Shell (`app/`)
- `app/layout.tsx`: Root typography, metadata, and clean single-workspace frame.
- `app/globals.css`: Tailwind CSS and design tokens aligned with `DESIGN.md` and `docs/DESIGN_SYSTEM.md`.
- `app/page.tsx`: Main workspace entry hosting the four modules (Profile, Diagnosis, Action Centre, Progress Tracker) and the non-bureau disclaimer.

### 2. UI Components (`components/`)
- `components/onboarding/`: Profile intake form (Module A), synthetic demo loader ("Rohan"), and input validation feedback.
- `components/dashboard/`: Workspace header, synthetic-data indicator, priority display mode switch (Experiment A/B), and summary metrics.
- `components/diagnosis/`: Diagnosis cards (Module B) showing issue type, severity, plain-language explanation, user-input evidence, and next step.
- `components/action-centre/`: Interactive utilisation target planner, evidence checklist, copyable dispute draft generator, and payment prevention checklist (Module C).
- `components/progress/`: Action completion checkboxes, dispute lifecycle tracker, 30-day regulatory checkpoint, RBI reporting reference dates, report recheck outcome logger, and data reset (Module D).
- `components/shared/`: Accessible primitives (buttons, cards, status pills, disclaimers, copy-to-clipboard controls).

### 3. Deterministic Domain Logic (`lib/`)
- `lib/types.ts`: Strict TypeScript interfaces for the entire domain.
- `lib/credit/calculations.ts`: Pure math helpers (utilisation percentage, target balance, rupee paydown delta, 30-day checkpoint, next RBI reporting reference dates).
- `lib/credit/rules.ts`: Individual deterministic rules for utilisation, payment management risks, paid-but-active loans, unknown accounts, late-payment errors, and enquiry spikes.
- `lib/credit/priorities.ts`: Deterministic comparator ranking findings by urgency and actionability.
- `lib/credit/recommendations.ts`: Generates structured explanations, checklists, and follow-up guidance per finding.
- `lib/credit/engine.ts`: Single entry point `diagnoseCreditProfile(profile, targetUtilisation)` returning sorted findings and action items.
- `lib/dispute-template.ts`: Plain-language dispute draft generator with non-PII placeholders (`[YOUR_LOAN_ACCOUNT_REF]`).
- `lib/demo-data.ts`: Pre-configured synthetic profile for Rohan.
- `lib/storage.ts`: Versioned `localStorage` read/write/reset utilities with safe JSON parsing and schema fallback.
- `lib/analytics.ts`: Privacy-safe event wrapper using PostHog when `NEXT_PUBLIC_POSTHOG_KEY` is configured, or clean no-op otherwise.

### 4. State Hook (`hooks/use-scoreloop.ts`)
Coordinates `localStorage` hydration, profile updates, live re-diagnosis, action completion toggles, dispute status updates, report recheck outcomes, demo loading, and full state reset.

## Local Storage Design

- **Key:** `scoreloop_workspace_v1`
- **Format:** Versioned JSON payload containing `version`, `profile`, `targetUtilisationPercent`, `actionStates`, `disputeTracker`, `recheckRecord`, and `experimentVariant`.
- **Resilience:** Malformed or stale schemas fall back cleanly to an empty initial state without crashing the UI.
- **Data Reset:** Explicitly removes the key from `localStorage` and resets in-memory state.
