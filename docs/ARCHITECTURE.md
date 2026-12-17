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
- `components/onboarding/`: `LandingHero.tsx` (product positioning + entry actions) and `ProfileOnboardingForm.tsx` (3-step guided intake, validation, and demo loader).
- `components/diagnosis/`: `DiagnosisView.tsx` (profile summary, interactive utilisation planner, Experiment A/B priority switch, top-priority & secondary recommendation cards, and Phase 2 Action Centre preview).
- `components/shared/`: `WorkspaceShell.tsx` (sticky navigation header, inline reset confirmation, storage warnings, and non-bureau disclaimer footer).
- `components/dashboard/`, `components/action-centre/`, `components/progress/`: Reserved for Phase 2 workspace expansion.

### 3. Deterministic Domain Logic (`lib/`)
- `lib/types.ts`: Strict TypeScript interfaces for the entire domain.
- `lib/validation.ts`: Pure onboarding input validation (non-negative bounds, score range `300-900`, explicit explanation requirement when `balance > limit`, and PAN/Aadhaar pattern checks).
- `lib/credit/calculations.ts`: Pure math helpers (utilisation percentage, target balance, rupee paydown delta, INR formatting, calendar-day UTC helper).
- `lib/credit/rules.ts`: Individual deterministic rules for utilisation, payment management risks, paid-but-active loans, unknown accounts, late-payment errors, unknown enquiries, and high enquiry counts.
- `lib/credit/priorities.ts`: Deterministic 5-tier comparator ranking findings by urgency and actionability.
- `lib/credit/recommendations.ts`: Generates structured recommendations (title, priority, why it matters, user input, recommended action, steps, follow-up).
- `lib/credit/engine.ts`: Single entry point `diagnoseCreditProfile(profile, targetUtilisation)` returning sorted findings, utilisation summary, and recommendations.
- `lib/demo-data.ts`: Pre-configured synthetic profile for Rohan.
- `lib/storage.ts`: Versioned `localStorage` read/write/reset utilities with safe JSON parsing, exception handling, and schema fallback.
- `lib/dispute-template.ts` & `lib/analytics.ts`: Scheduled for Phase 2 and Phase 3.

### 4. State Hook (`hooks/use-scoreloop.ts`)
Uses React `useSyncExternalStore` to coordinate SSR-safe `localStorage` hydration, live deterministic re-diagnosis on profile or target-utilisation changes, Experiment A/B view switching, demo loading, and full state reset.

## Local Storage Design

- **Key:** `scoreloop_workspace_v1`
- **Format:** Versioned JSON payload containing `version`, `profile`, `targetUtilisationPercent`, `actionStates`, `disputeTracker`, `recheckRecord`, and `experimentVariant`.
- **Resilience:** Malformed or stale schemas fall back cleanly to an empty initial state without crashing the UI.
- **Data Reset:** Explicitly removes the key from `localStorage` and resets in-memory state.
