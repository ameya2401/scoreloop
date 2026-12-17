# Failure Log

All verification checks are initially marked `NOT TESTED` at project initialisation. Only real test runs, build failures, and resolved issues encountered during Phases 1 to 3 will be logged here.

## Test Execution Status

| Check / Suite | Scope | Status | Notes |
| :--- | :--- | :--- | :--- |
| TypeScript Check (`npx tsc --noEmit`) | All source and test files | NOT TESTED | Scheduled for Phase 1 onwards |
| ESLint (`npm run lint`) | App, components, and lib | NOT TESTED | Scheduled for Phase 1 onwards |
| Unit Tests (`npm test`) | `lib/credit/*`, `lib/storage.ts`, `lib/dispute-template.ts` | NOT TESTED | Scheduled for Phase 1 & 2 |
| Production Build (`npm run build`) | Next.js App Router bundle | NOT TESTED | Scheduled for Phase 1 onwards |
| E2E Tests (`npx playwright test`) | Core user journeys & 375px mobile layout | NOT TESTED | Scheduled for Phase 3 |

## Recorded Failures & Resolutions

_No runtime or test failures recorded yet (project initialisation phase)._
