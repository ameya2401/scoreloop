# AGENTS.md — ScoreLoop Engineering Guide

**Read this file in full before modifying any code, rules, UI, or documentation in this repository.**

---

## 1. Product Context

ScoreLoop is a focused credit-improvement action workspace for Indian consumers, built as a Product Engineer Intern assignment for Sure Financial, Mumbai.

- **Tagline:** Don't just check your score. Fix what is holding it back.
- **Core differentiator:** Credit report follow-through. ScoreLoop separates **behavioural improvements** (e.g., high credit card utilisation, payment habits) from **credit report accuracy issues** (e.g., a repaid loan still showing as active/outstanding) and guides the user from diagnosis through execution, dispute drafting, and post-report recheck verification.
- **Reference documentation:** Read [`docs/PRODUCT_SPEC.md`](./docs/PRODUCT_SPEC.md), [`docs/CREDIT_RULES.md`](./docs/CREDIT_RULES.md), [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), and [`docs/DATA_MODEL.md`](./docs/DATA_MODEL.md) before starting work.

---

## 2. Technical Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS, aligned with [`DESIGN.md`](./DESIGN.md) and [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)
- **Domain Logic:** Plain deterministic TypeScript (`lib/credit/`) — zero generative AI, zero LLM APIs, zero external scoring APIs
- **Persistence:** Browser `localStorage` (`scoreloop_workspace_v1`) — no backend database, no authentication
- **Analytics:** Optional PostHog integration (`lib/analytics.ts`) functioning as a clean no-op when unconfigured
- **Testing:** Vitest for deterministic unit/logic tests; Playwright for core end-to-end user journeys
- **Deployment:** Vercel

---

## 3. Folder Conventions

```text
scoreloop/
├── AGENTS.md                  # Mandatory agent operating instructions
├── DESIGN.md                  # Existing design specification (preserve untouched)
├── .agents/skills/            # Project-local agent skills
├── docs/                      # Product, rules, architecture, security, and test docs
├── app/                       # Next.js App Router entry points (layout, page, globals.css)
├── components/
│   ├── onboarding/            # Module A: Credit profile intake & demo loader
│   ├── dashboard/             # Workspace shell, summary & experiment toggle
│   ├── diagnosis/             # Module B: Diagnosis finding cards
│   ├── action-centre/         # Module C: Utilisation planner, dispute drafts, checklists
│   ├── progress/              # Module D: Action status, dispute dates, recheck verification
│   └── shared/                # Reusable UI primitives & non-bureau disclaimers
├── lib/
│   ├── credit/                # Pure TypeScript rules, calculations, ranking, recommendations
│   ├── storage.ts             # Versioned localStorage persistence & reset
│   ├── analytics.ts           # Privacy-safe optional PostHog wrapper
│   ├── demo-data.ts           # Synthetic demo profile ("Rohan")
│   ├── dispute-template.ts    # Plain-language non-PII dispute message generator
│   └── types.ts               # Shared TypeScript interfaces
├── hooks/                     # Client state orchestration (use-scoreloop.ts)
└── tests/
    ├── unit/                  # Vitest unit tests
    └── e2e/                   # Playwright E2E tests
```

---

## 4. Coding Guidelines

1. Keep all financial calculations and rules in pure, side-effect-free TypeScript inside `lib/credit/` so they can be unit-tested independently of React.
2. Prefer small, readable components with meaningful validation and explicit empty/error states.
3. Avoid unnecessary dependencies and never introduce unconfigured production integrations.
4. Preserve [`DESIGN.md`](./DESIGN.md) without overwriting it. Keep the UI crisp: near-white canvas, black ink, subtle grey surfaces, fine borders, restrained lime-green accents for positive states, and zero purple gradients or fake animated score gauges.
5. Never claim a test passed unless you actually executed it after your final edit. Record real failures and outcomes in [`docs/FAILURE_LOG.md`](./docs/FAILURE_LOG.md) and update checkboxes in [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md).

---

## 5. Financial Accuracy Requirements

1. **No fabricated weights or predictions:** Never invent CIBIL scoring percentages or output predicted score-point gains (e.g., never display "+25 points").
2. **30% utilisation is a planning target only:** Always label it as a user-adjustable planning target, never as an official CIBIL cutoff or guaranteed threshold.
3. **Conservative financial advice:** Never recommend borrowing money, taking a new loan, applying for unnecessary credit, or skipping essential living expenses to meet a utilisation target.
4. **Regulatory timelines (RBI CIC Amendment Directions, 2025):**
   - Present the **9th, 16th, 23rd, and last day of the month** (effective July 1, 2026 framework) strictly as institutional reporting reference dates, not guaranteed user score-update dates.
   - Reference the **30-calendar-day** dispute resolution framework conservatively without giving legal guarantees or calculating compensation eligibility.
5. **Follow-through honesty:** Submitting a dispute must never automatically mark an issue as corrected. Only explicit user confirmation in the report recheck step records `corrected`, `unchanged`, or `rejected`.
6. **Synthetic demo labelling:** Clearly label Rohan's pre-loaded data as fictional demo data.

---

## 6. Privacy Restrictions

1. **Prohibited inputs:** Never request, collect, or store PAN, Aadhaar, bank login credentials, full credit card numbers, loan account numbers, or raw bureau report uploads.
2. **Local-only storage:** Keep all user inputs in `localStorage`. Never describe `localStorage` as encrypted storage.
3. **Analytics minimisation:** Never send credit scores, rupee limits, balances, loan amounts, or free-text user notes to PostHog or any analytics tool. Only send non-identifying workflow events and enums.
4. **No external AI calls:** Never transmit user profile details to Gemini, OpenAI, or any third-party AI API.

---

## 7. Testing Commands

```bash
# Run deterministic unit tests (Vitest)
npm test

# Watch mode for unit tests during development
npm run test:watch

# Typecheck
npx tsc --noEmit

# Lint
npm run lint

# Run Playwright E2E tests (Phase 3)
npx playwright test
```

---

## 8. Deployment Instructions (Vercel)

1. Verify `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build` all pass locally.
2. Deploy via Vercel CLI (`vercel`) or Git integration with root directory set to the repository root.
3. Analytics environment variables (`NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`) are strictly optional; if omitted, the app must run cleanly with analytics disabled.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
