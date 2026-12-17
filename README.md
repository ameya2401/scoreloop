# ScoreLoop

**Don't just check your score. Fix what is holding it back.**

ScoreLoop is a focused credit-improvement action workspace for Indian consumers, built as a Product Engineer Intern assignment for Sure Financial, Mumbai.

## What It Does

ScoreLoop helps users distinguish between **financial behaviour they can change** (such as high credit card utilisation or missed payments) and **credit report inaccuracies** (such as a repaid loan still marked active/outstanding), then provides concrete tools to act and verify follow-through:

1. **Module A — Credit Profile:** Lightweight, privacy-safe intake using approximate figures (no PAN, Aadhaar, bank logins, or account numbers) plus a pre-loaded fictional demo profile ("Rohan").
2. **Module B — Deterministic Diagnosis Engine:** Plain TypeScript rules engine ranking findings with explicit evidence from user inputs and zero fabricated score predictions.
3. **Module C — Action Centre:** Adjustable credit utilisation paydown calculator, payment prevention checklist, evidence checklist, and copyable plain-language dispute drafts.
4. **Module D — Progress Tracker:** Local browser persistence (`localStorage`) for action completion, dispute submission dates, 30-day resolution checkpoints, RBI reporting reference dates, and report recheck verification (`corrected`, `unchanged`, or `rejected`).

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Decision Logic:** Deterministic TypeScript rules engine (no generative AI, no paid APIs)
- **Persistence:** `localStorage` (no backend database or authentication)
- **Analytics:** Optional PostHog wrapper (no-op when unconfigured; zero PII or financial figures transmitted)
- **Testing:** Vitest + Playwright
- **Deployment:** Vercel

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Verification Commands

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Important Disclaimers

- ScoreLoop is a prototype workspace and does **not** connect to credit bureaus (CIBIL, Experian, Equifax, CRIF High Mark) or verify real accounts.
- Data is stored unencrypted in your browser's `localStorage` and can be cleared anytime using **Reset Data**.
- Documentation and specifications live in [`docs/`](./docs/). Coding agents must read [`AGENTS.md`](./AGENTS.md) before modifying code.
