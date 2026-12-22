# Failure Log

All verification checks are initially marked `NOT TESTED` at project initialisation. Only real test runs, build failures, and resolved issues encountered during Phases 1 to 3 will be logged here.

## Test Execution Status

| Check / Suite | Scope | Status | Notes |
| :--- | :--- | :--- | :--- |
| TypeScript Check (`npx tsc --noEmit`) | All source and test files | PASSED | Zero errors after final Tier A (Items 1–5) edit |
| ESLint (`npm run lint`) | App, components, hooks, and lib | PASSED | Zero errors/warnings after final Tier A edit |
| Unit Tests (`npm test`) | 5 files (`credit-engine`, `validation-storage`, `phase2-action-progress`, `phase3-edge-cases`, `phase4-tier-a`) | PASSED (42/42) | Covers calculations, rules (`settled_or_written_off`, `oldest_card_closure_risk`), `.ics` builder, statement timing & monthly paydown split, dispute templates, RBI dates, storage, and analytics sanitization |
| Production Build (`npm run build`) | Next.js App Router bundle | PASSED | Static prerender of `/`, `/_not-found`, and `/icon.svg` succeeded |
| E2E Tests (`npm run test:e2e`) | `tests/e2e/scoreloop.spec.ts` (Playwright Chromium) | PASSED (4/4) | Full custom journey, refresh & reset, Rohan demo + official links, zero-limit & 375px mobile overflow check, plus landing quick-check prefill, oldest-card & settled rules, statement pacing, CIR guide, and `.ics` download verification |
| External Human Usability Sessions | `docs/USABILITY_TEST.md` (2 external participants) | NOT TESTED | Protocol prepared; requires two external human participants outside this automated session |

## Recorded Failures & Resolutions

### F-01: ESLint `react-hooks/set-state-in-effect` in `hooks/use-scoreloop.ts` (Phase 1)
- **Failure observed:** Running `npm run lint` failed with `Calling setState synchronously within an effect can trigger cascading renders` when hydrating `localStorage` inside `useEffect`.
- **Root cause:** Synchronous `setState` inside `useEffect` violates React 19's `eslint-config-next` hook lint rule.
- **Resolution:** Refactored `hooks/use-scoreloop.ts` to use `useSyncExternalStore` with cached client/server snapshots (`getClientSnapshot` / `getServerSnapshot`), removing `useEffect` completely.

### F-02: Step 2 `Continue` button triggered premature form submission in `ProfileOnboardingForm.tsx` (Phase 3 E2E)
- **Failure observed:** Playwright E2E Test 1 and Test 3 timed out waiting for Step 3 controls after clicking `Continue` on Step 2, because the form immediately submitted and navigated to Diagnosis.
- **Root cause:** Step 2 rendered `<button type="button" onClick={handleNext}>` and Step 3 rendered `<button type="submit">` in the same JSX slot without `key` props; React reused the DOM `<button>` node during click handling and mutated `type="submit"` before the click finished, triggering browser form submission.
- **Resolution:** Added distinct `key` props (`onboarding-continue` vs `onboarding-submit`) and added a `if (step < 3)` guard inside `handleSubmit`. All 3 Playwright E2E tests subsequently passed.

### F-03: Browser 404 console error for missing app icon (Phase 3 E2E)
- **Failure observed:** Playwright E2E Test 1 detected `Failed to load resource: the server responded with a status of 404 (Not Found)` on initial load because `create-next-app --empty` omitted an icon.
- **Resolution:** Added `app/icon.svg` matching ScoreLoop's brand mark and verified zero console errors in E2E Test 1.

## Unresolved / Pending Items

- **Chrome DevTools MCP remote debugging:** Earlier interactive MCP browser check could not attach because Chrome remote debugging (`DevToolsActivePort`) was disabled on the host; compensated via full headless Playwright E2E runs (`npx playwright test`) against the built Next.js production server.
- **Vercel Deployment:** `vercel` CLI is not installed on this workstation; production build (`npm run build`) is verified and ready for GitHub-to-Vercel import.
- **Real-Person Usability Testing:** Requires two external human participants following `docs/USABILITY_TEST.md`.
