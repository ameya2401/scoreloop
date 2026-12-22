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

## Phase 2: Action Centre and Progress Tracking (Completed)
- [x] Implement plain-language dispute draft generator in `lib/dispute-template.ts` (with non-PII placeholders, 5 discrepancy categories, and evidence checklists).
- [x] Build Module C (`ActionCentreView.tsx`, `UtilisationPlanner.tsx`, `DiscrepancyAssistant.tsx`) with 6 action statuses, copy/edit/reset dispute draft controls, and submission date capture.
- [x] Expand versioned `localStorage` persistence and reset logic in `lib/storage.ts` (supporting 6 action statuses, dispute records, and report recheck state).
- [x] Build Module D (`ProgressView.tsx`, `ProgressDashboard.tsx`, `DisputeTracker.tsx`, `ReportRecheckPanel.tsx`) with 30-day checkpoint, RBI reporting reference dates, 5-question recheck, Before/After comparison, and confirmation-gated data reset.
- [x] Implement privacy-safe analytics wrapper in `lib/analytics.ts` (8 workflow events, strict allowlist sanitization, optional PostHog transport, clean no-op when unconfigured).
- [x] Add Phase 2 unit tests in `tests/unit/phase2-action-progress.test.ts` and verify `npm test`, `tsc --noEmit`, `npm run lint`, and `npm run build`.

## Phase 3: Testing, Analytics Verification and Deployment (QA Complete; External Steps Noted)
- [x] Verify live browser & mobile (`375px`) flows with Playwright E2E tests in `tests/e2e/scoreloop.spec.ts` (full 14-step custom profile journey, Rohan demo load, zero-limit edge case, utilisation target change, dispute edit/reset, progress tracking across refresh, and workspace reset).
- [x] Verify privacy-safe analytics allowlist sanitization (`lib/analytics.ts`) and graceful no-op behaviour when `NEXT_PUBLIC_POSTHOG_KEY` is omitted.
- [x] Add Phase 3 edge-case unit tests (`tests/unit/phase3-edge-cases.test.ts`), interview prep guide (`docs/INTERVIEW_PREP.md`), usability test protocol (`docs/USABILITY_TEST.md`), and complete `README.md`.
- [x] Execute full test suite (`npm test` 42/42, `npm run test:e2e` 4/4), `npx tsc --noEmit`, `npm run lint`, and `npm run build`, recording real results and resolved bugs in `docs/FAILURE_LOG.md`.
- [x] Implement Tier A product enhancements: offline `.ics` calendar reminder exports (`lib/credit/calendar.ts`), statement-date timing & monthly paydown split, CIR section lookup guide & official portal directory, `settled_or_written_off` & `oldest_card_closure_risk` rules + clean/NTC guidance, and landing 2-field quick-check prefill (`tests/unit/phase4-tier-a.test.ts`).
- [ ] Run two external human usability sessions using `docs/USABILITY_TEST.md` and deploy repository via Vercel GitHub integration (`vercel` CLI not installed locally).
