# Failure Log

All verification checks are initially marked `NOT TESTED` at project initialisation. Only real test runs, build failures, and resolved issues encountered during Phases 1 to 3 will be logged here.

## Test Execution Status

| Check / Suite | Scope | Status | Notes |
| :--- | :--- | :--- | :--- |
| TypeScript Check (`npx tsc --noEmit`) | All source and test files | PASSED | Zero errors after final Phase 1 edit |
| ESLint (`npm run lint`) | App, components, hooks, and lib | PASSED | Zero errors/warnings after `useSyncExternalStore` refactor |
| Unit Tests (`npm test`) | `tests/unit/credit-engine.test.ts`, `tests/unit/validation-storage.test.ts` | PASSED (17/17) | Covers calculations, edge cases, rules, priority order, validation, and `localStorage` |
| Production Build (`npm run build`) | Next.js App Router bundle | PASSED | Static prerender of `/` and `/_not-found` succeeded |
| E2E Tests (`npx playwright test`) | Core user journeys & 375px mobile layout | NOT TESTED | Scheduled for Phase 3 |

## Recorded Failures & Resolutions

### F-01: ESLint `react-hooks/set-state-in-effect` in `hooks/use-scoreloop.ts` (Phase 1)
- **Failure observed:** Running `npm run lint` failed with `Calling setState synchronously within an effect can trigger cascading renders` when hydrating `localStorage` inside `useEffect`.
- **Root cause:** Synchronous `setState` inside `useEffect` violates React 19's `eslint-config-next` hook lint rule.
- **Resolution:** Refactored `hooks/use-scoreloop.ts` to use `useSyncExternalStore` with cached client/server snapshots (`getClientSnapshot` / `getServerSnapshot`), removing `useEffect` completely. Re-verified `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passing.
