# Implementation Plan

This roadmap defines the three delivery phases after project initialisation. Checkboxes will be updated as implementation progresses.

## Phase 0: Project Initialisation (Completed)
- [x] Inspect workspace and preserve existing `DESIGN.md`.
- [x] Initialise Next.js App Router with TypeScript and Tailwind CSS.
- [x] Create required directory structure (`app/`, `components/`, `lib/credit/`, `hooks/`, `tests/`, `docs/`, `.agents/skills/`).
- [x] Author all project documentation, `AGENTS.md`, `README.md`, and `fintech-product-engineering` skill.
- [x] Configure `.gitignore` and `.env.example`.
- [x] User review and approval to begin Phase 1.

## Phase 1: Core Product and Diagnosis Engine (Completed)
- [x] Define TypeScript domain models in `lib/types.ts`.
- [x] Implement deterministic calculations in `lib/credit/calculations.ts` (utilisation %, target paydown INR, 30-day checkpoint, RBI reporting reference dates).
- [x] Implement diagnosis rules in `lib/credit/rules.ts`, priority ranker in `lib/credit/priorities.ts`, recommendation builder in `lib/credit/recommendations.ts`, and engine orchestrator in `lib/credit/engine.ts`.
- [x] Add synthetic demo profile ("Rohan") in `lib/demo-data.ts`.
- [x] Write unit tests in `tests/unit/` for calculations, rules, priority ordering, validation, and `localStorage` persistence.
- [x] Build Module A (Guided Credit Profile intake form, landing screen, validation, and non-PII guardrails) in `components/onboarding/` and `lib/validation.ts`.
- [x] Build Module B (Diagnosis screen, interactive utilisation planner, priority cards, and Phase 2 Action Centre preview path) in `components/diagnosis/`.
- [x] Wire `hooks/use-scoreloop.ts` (using `useSyncExternalStore` + `localStorage` persistence) and `app/page.tsx` workspace shell.

## Phase 2: Action Centre and Progress Tracking
- [ ] Implement plain-language dispute draft generator in `lib/dispute-template.ts` (with non-PII placeholders and evidence checklist).
- [ ] Build Module C (Utilisation target planner, dispute draft & copy control, payment checklist) in `components/action-centre/`.
- [ ] Implement versioned `localStorage` persistence and reset logic in `lib/storage.ts`.
- [ ] Build Module D (Action completion toggles, dispute status & submission date, 30-day follow-up tracker, RBI reference dates display, report recheck verification & outcome selector, reset data button) in `components/progress/`.
- [ ] Add Experiment A/B view switch (`A_all_together` vs. `B_top_priority_first`) in `components/dashboard/` and diagnosis view.
- [ ] Polish mobile responsiveness (375px+), keyboard accessibility, and WCAG AA contrast.

## Phase 3: Testing, Analytics Verification and Deployment
- [ ] Implement privacy-safe analytics wrapper in `lib/analytics.ts` (PostHog optional, clean no-op when env vars absent, zero PII/financial figures).
- [ ] Expand unit tests covering `storage.ts`, `dispute-template.ts`, validation edge cases, and full state transitions.
- [ ] Add Playwright end-to-end tests in `tests/e2e/` covering Rohan demo load, custom profile entry, utilisation target change, dispute copy, progress tracking across reload, and reset.
- [ ] Execute full test suite, typecheck, lint, and production `next build`, recording real results in `docs/FAILURE_LOG.md`.
- [ ] Prepare Vercel deployment configuration and verify public deployment URL.
