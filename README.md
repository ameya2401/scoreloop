# ScoreLoop

**Don't just check your score. Fix what is holding it back.**

ScoreLoop is a credit-improvement action workspace for Indian consumers, built as a Product Engineer Intern assignment for Sure Financial, Mumbai.

## Problem Being Solved

Most consumer credit apps show a three-digit score alongside generic tips ("pay on time", "keep utilisation low"). Users who have both high revolving card balances and a credit report error (such as a fully repaid personal loan still appearing active) do not know which problem to tackle first, how much to pay down in rupees, what proof to gather, or how to track a dispute until the report actually updates.

## Product Differentiation

ScoreLoop's core differentiator is **credit report follow-through**:

- Separates **financial behaviour you can change** (card utilisation, payment habits, credit applications) from **report accuracy issues requiring verification** (paid loan showing active, incorrect balance, incorrect late payment, unknown account, unknown enquiry).
- Uses a transparent, deterministic TypeScript rules engine with zero LLM hallucinations, zero fabricated CIBIL scoring weights, and zero fake score-point predictions.
- Guides the user from diagnosis to execution (rupee paydown planner, editable dispute templates, evidence checklists) through post-dispute report verification.

## Main Features

1. **Module A (Guided Profile Onboarding):** Minimal 3-step intake using approximate figures (no PAN, Aadhaar, bank logins, card numbers, or loan account numbers) plus a synthetic demo profile (**Rohan**).
2. **Module B (Deterministic Diagnosis Engine):** Evaluates 7 rules across 5 priority tiers, citing exact user inputs and plain-language steps. Supports Experiment A/B priority display toggle.
3. **Module C (Action Centre):**
   - 6-status action tracker (`Not started`, `In progress`, `Completed`, `Verification needed`, `Resolved`, `Unable to resolve`).
   - Interactive Credit Utilisation Planner defaulting to an adjustable `30%` planning target (explicitly labelled as a planning preference, not an official CIBIL cutoff).
   - Discrepancy Assistant with evidence checklists and editable/copyable/resettable dispute drafts with non-PII placeholders.
4. **Module D (Progress Tracker):** Compact progress metrics, dispute timeline with 30-day regulatory checkpoint, RBI reporting reference dates (9th, 16th, 23rd, and last day of the month effective July 1, 2026), 5-question Report Re-check verification with Before/After comparison, and confirmation-gated local data reset.

## Technology Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`
- **Language & Styling:** TypeScript `^5`, Tailwind CSS `4.3.3`
- **Domain Engine:** Pure deterministic TypeScript (`lib/credit/`)
- **Persistence:** Browser `localStorage` (`scoreloop_workspace_v1`)
- **Analytics:** Optional PostHog wrapper (`lib/analytics.ts`, no-op when unconfigured, strict non-PII allowlist)
- **Testing:** Vitest `^3` (unit tests) + Playwright (E2E desktop & 375px mobile tests)
- **Deployment Target:** Vercel

## Architecture & Folder Structure

```text
scoreloop/
├── AGENTS.md                        # Mandatory agent operating rules
├── DESIGN.md                        # Preserved Notion-derived design tokens
├── playwright.config.ts             # Playwright E2E configuration
├── vitest.config.ts                 # Vitest unit test configuration
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                     # Workspace shell & module routing
├── components/
│   ├── onboarding/                  # LandingHero, ProfileOnboardingForm
│   ├── diagnosis/                   # DiagnosisView
│   ├── action-centre/               # ActionCentreView, UtilisationPlanner, DiscrepancyAssistant
│   ├── progress/                    # ProgressView, ProgressDashboard, DisputeTracker, ReportRecheckPanel
│   └── shared/                      # WorkspaceShell (navigation, reset, disclaimers)
├── hooks/
│   └── use-scoreloop.ts             # useSyncExternalStore state & analytics wiring
├── lib/
│   ├── credit/                      # Pure rules, calculations, priorities, recommendations, engine
│   ├── analytics.ts                 # Privacy-safe optional PostHog wrapper
│   ├── demo-data.ts                 # Fictional demo profile ("Rohan")
│   ├── dispute-template.ts          # Non-PII dispute message generator & checklists
│   ├── storage.ts                   # Versioned localStorage read/write/reset
│   ├── types.ts                     # Domain TypeScript types
│   └── validation.ts                # Onboarding input validation & PII pattern guard
├── docs/                            # Product spec, credit rules, architecture, security, interview prep
└── tests/
    ├── unit/                        # Vitest unit tests
    └── e2e/                         # Playwright E2E tests
```

## Local Installation & Running Commands

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Testing Instructions

```bash
# Deterministic unit tests (Vitest)
npm test

# Typecheck and lint
npx tsc --noEmit
npm run lint

# Production build
npm run build

# End-to-end browser tests (requires production build via `npm run build` or Playwright webServer)
npm run test:e2e
```

## Vercel Deployment Instructions

ScoreLoop requires zero paid APIs or database services and runs with environment variables omitted:

1. Push your branch/repository to GitHub.
2. In Vercel, click **Add New -> Project** and import `ameya2401/scoreloop`.
3. Keep Framework Preset as **Next.js** and Root Directory as `./`.
4. (Optional) Add `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` in Environment Variables if you want analytics enabled; leave them blank to run in silent no-op mode.
5. Click **Deploy** and verify the public `.vercel.app` URL loads the landing screen, Rohan demo profile, Action Centre, and Progress Tracker.

## Limitations

- No live connection to TransUnion CIBIL, Experian, Equifax, CRIF High Mark, or Account Aggregators.
- All inputs and report recheck outcomes are self-reported; ScoreLoop cannot verify real account status or predict score-point gains.
- Browser `localStorage` is unencrypted and stays on one browser/device.
- Does not replace official bureau dispute forms, lender grievance officers, or the RBI Integrated Ombudsman channel.

## Future Roadmap

- Multi-card utilisation breakdown and multiple concurrent dispute trackers.
- Client-side `.ics` calendar export for 30-day dispute checkpoints and payment due dates.
- Opt-in authenticated cloud sync and regulated credit-report ingestion when deployed with licensed partners.
