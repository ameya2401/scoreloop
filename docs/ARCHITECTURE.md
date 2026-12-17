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
- `components/diagnosis/`: `DiagnosisView.tsx` (profile summary, interactive utilisation planner, Experiment A/B priority switch, top-priority & secondary recommendation cards, and direct navigation to Action Centre and Progress Tracker).
- `components/action-centre/`: `ActionCentreView.tsx` (6-status action list), `UtilisationPlanner.tsx` (interactive target calculator + responsible-finance notice), and `DiscrepancyAssistant.tsx` (5 discrepancy categories, evidence checklist, editable/copyable/resettable dispute draft, and submission date recorder).
- `components/progress/`: `ProgressView.tsx`, `ProgressDashboard.tsx` (real stored metrics without fake charts), `DisputeTracker.tsx` (days elapsed, 30-day checkpoint, follow-up/review dates, RBI reporting reference dates), and `ReportRecheckPanel.tsx` (5-question verification + Before/After comparison).
- `components/shared/`: `WorkspaceShell.tsx` (sticky header, workspace tabs, inline reset confirmation, storage warnings, and non-bureau disclaimer footer).

### 3. Deterministic Domain Logic (`lib/`)
- `lib/types.ts`: Strict TypeScript interfaces for the entire domain.
- `lib/validation.ts`: Pure onboarding input validation (non-negative bounds, score range `300-900`, explicit explanation requirement when `balance > limit`, and PAN/Aadhaar pattern checks).
- `lib/credit/calculations.ts`: Pure math helpers (utilisation percentage, target balance, rupee paydown delta, INR formatting, calendar-day UTC helpers, days elapsed, and next RBI reporting reference dates).
- `lib/credit/rules.ts`: Individual deterministic rules for utilisation, payment management risks, paid-but-active loans, incorrect balances, unknown accounts, late-payment errors, unknown enquiries, and high enquiry counts.
- `lib/credit/priorities.ts`: Deterministic 5-tier comparator ranking findings by urgency and actionability.
- `lib/credit/recommendations.ts`: Generates structured recommendations (title, priority, why it matters, user input, recommended action, supporting information, steps, follow-up).
- `lib/credit/engine.ts`: Single entry point `diagnoseCreditProfile(profile, targetUtilisation)` returning sorted findings, utilisation summary, and recommendations.
- `lib/dispute-template.ts`: Discrepancy guidance, evidence checklists, and editable plain-language dispute draft generator with non-PII placeholders.
- `lib/demo-data.ts`: Pre-configured synthetic profile for Rohan.
- `lib/storage.ts`: Versioned `localStorage` read/write/reset utilities with safe JSON parsing, exception handling, backward-compatible status migration, and schema fallback.
- `lib/analytics.ts`: Privacy-safe event wrapper with strict non-PII allowlist sanitization and optional PostHog `/capture/` transport (no-op when `NEXT_PUBLIC_POSTHOG_KEY` is unconfigured).

### 4. State Hook (`hooks/use-scoreloop.ts`)
Uses React `useSyncExternalStore` to coordinate SSR-safe `localStorage` hydration, live deterministic re-diagnosis on profile or target-utilisation changes, Experiment A/B view switching, demo loading, and full state reset.

## Local Storage Design

- **Key:** `scoreloop_workspace_v1`
- **Format:** Versioned JSON payload containing `version`, `profile`, `targetUtilisationPercent`, `actionStates`, `disputeTracker`, `recheckRecord`, and `experimentVariant`.
- **Resilience:** Malformed or stale schemas fall back cleanly to an empty initial state without crashing the UI.
- **Data Reset:** Explicitly removes the key from `localStorage` and resets in-memory state.
