# ScoreLoop: 1-Hour Complete Interview Preparation Master Guide

**Role:** Product Engineer Intern — Sure Financial (Mumbai)  
**Interviewer:** Jainam Shah  
**Prompt Given in Email:** *"Create a solution that helps users improve their credit score. Please come ready to present it. Your interview will be based on this. Bonus points if you have a developed, working solution."*  
**Your Solution:** **ScoreLoop** (*"Don't just check your score. Fix what is holding it back."*)

> **How to use this document:** You have **60 minutes**. Everything you need—basics, Indian credit domain knowledge, math with examples, how ScoreLoop works, your word-for-word 3-minute presentation script, product/analytics thinking, and tough interview Q&A—is right here in one place. Read straight through from top to bottom.

---

## Your 60-Minute Study Plan

| Time | What to Master | Goal |
| :--- | :--- | :--- |
| **00:00 – 00:15** | **Sections 1 & 2:** What Sure wants + Credit Score Basics & Indian Domain Knowledge | Understand credit scores, utilisation, DPD, enquiries, report errors, and RBI rules with zero confusion. |
| **00:15 – 00:30** | **Sections 3 & 4:** What ScoreLoop Does + Your 3-Minute Presentation Script | Be able to explain and demo "Rohan's profile" smoothly without rushing. |
| **00:30 – 00:45** | **Sections 5 & 6:** How the Code Works + Product Metrics, A/B Test & AI Story | Know *why* you built it this way, how you measure success, and how you checked AI's work. |
| **00:45 – 01:00** | **Sections 7 & 8:** Project Q&A + JD, Technical (Frontend/Backend/SQL/Scale) & AI Engineering Q&A | Be ready for ScoreLoop deep-dives, system design/SQL/React basics, and AI product/workflow questions. |

---

## 1. Decode the Job Description: What Sure Actually Cares About

Before talking about code, understand **who is interviewing you and what they look for**. Look at the exact themes in Sure Financial's JD:

1. **They do NOT care about fancy buzzwords or resumes.** They explicitly say: *"Show us what you've built... We care about what you made and why, not your resume."*
2. **Product-first mindset, not just coding:** *"AI has made building fast. What still matters is knowing what to build, why people would use it, and whether they actually do."*
   - **What this means for you:** Don't just show screens. Always start with **the user's problem**, explain **why existing apps fail**, and show **what happens after the user clicks**.
3. **Own adoption & look at data:** *"A feature nobody uses isn't done."* They want someone who tracks funnels, spots drop-offs, and runs experiments (copy, flows, nudges).
4. **Curiosity about money & human behaviour:** *"You're curious about money and how people decide and why they borrow, save and spend the way they do."*
5. **You build with AI—and know when to check its work:** Show how AI helped you build faster, **and** give real examples of bugs you caught and fixed yourself (you have 3 great examples in Section 6!).
6. **Think beyond the laptop demo:** Know what breaks when 10x or 100,000 people use your app, and what you would ship next week.

---

## 2. Very Basics & Indian Credit Domain Knowledge (With Examples)

If Jainam asks basic credit questions to test if you truly understand the problem space, here is everything explained simply.

### 2.1 What Is a Credit Score and Who Calculates It?
- **Simple definition:** A credit score is a **3-digit trust number** (from **300 to 900** in India) that tells banks and NBFCs how reliably you repay borrowed money. Higher is better; lenders generally feel safer approving loans/cards at lower interest rates when your score is higher.
- **Who makes it in India?** **Credit Information Companies (CICs)**, commonly called **credit bureaus**. India has 4 RBI-licensed bureaus:
  1. **TransUnion CIBIL** (the most widely recognised in India; most consumers just say "CIBIL score")
  2. **Experian**
  3. **Equifax**
  4. **CRIF High Mark**
- **How the loop works in real life:**
  1. You use a credit card or take a loan from a bank/NBFC.
  2. Your bank reports your balance, credit limit, and whether you paid on time to the credit bureaus.
  3. The bureau stores all of this in your **CIR (Credit Information Report)** and computes your 3-digit **Credit Score**.
  4. When you apply for a new loan or card, the new lender pulls your CIR and score (a "hard enquiry") to decide whether to approve you.

### 2.2 The 5 Main Things That Affect an Indian Credit Score
*(Important rule: CIBIL and Indian bureaus do **not** publish exact percentage weights like "35% payment history"—that is an American FICO myth. Never claim exact secret weights in the interview! Instead, explain the 5 verified factors clearly.)*

#### Factor 1: Payment History & DPD (Days Past Due)
- **What it means:** Did you pay your EMIs and credit card bills on or before the due date?
- **What is DPD?** On your CIBIL report, each month has a **DPD** box:
  - `000` (or `STD`) = Paid on time (0 days late). Good!
  - `030`, `060`, `090` = Paid 30, 60, or 90 days late. Hurts your profile.
- **The "Minimum Amount Due" Trap (Great example to share!):**
  - Suppose your credit card bill is **₹40,000**, and the "Minimum Amount Due" is **₹2,000**.
  - If you pay ₹2,000, the bank won't charge a late fee and won't mark you as missed/DPD.
  - **The hidden problem:** The remaining **₹38,000** keeps accruing high credit card interest (often 36%–42% per year) **and** stays on your report as high credit card utilisation! Over months, people get trapped paying minimums while their balance never drops.

#### Factor 2: Credit Utilisation Ratio (CUR)
- **What it means:** Out of the total credit card limit the bank gave you, how much are you currently using?
- **Formula:**
  $$\text{Credit Utilisation \%} = \left(\frac{\text{Outstanding Card Balance}}{\text{Total Credit Card Limit}}\right) \times 100$$
- **Example (Rohan from ScoreLoop's Demo):**
  - Credit card limit = **₹50,000**
  - Current outstanding balance = **₹42,500**
  - $\text{Utilisation} = (42500 / 50000) \times 100 = \mathbf{85.0\%}$
  - **Why this hurts:** Using 85% of your limit makes you look "credit hungry" or financially stretched to lenders, even if you pay on time every month.
- **What is the "30% rule"?**
  - You will hear people say "keep utilisation under 30%."
  - **Crucial nuance for your interview:** **30% is a conservative planning convention, NOT an official CIBIL cutoff.** ScoreLoop explicitly labels 30% as a *user-adjustable planning target* (user can slide it from 5% to 50%).
  - **Paydown math example (Rohan at 30% target):**
    - Target balance = $50000 \times 30\% = \mathbf{₹15,000}$
    - Paydown needed = $42500 - 15000 = \mathbf{₹27,500}$
  - **Over-limit edge case:** If someone has a ₹50,000 limit and ₹55,000 balance (because of fees/interest), utilisation is **110.0%** (`isOverLimit = true`), which ScoreLoop flags as high severity and asks for a brief explanation during onboarding.
  - **Zero-limit edge case:** If someone has no credit card (`limit = 0`), you cannot divide by zero! ScoreLoop returns `null` (not `NaN` or `Infinity`) and skips utilisation advice cleanly.
- **Pro insight (Statement Date vs. Due Date):** Many users think *"I pay my bill in full on the due date, why is my utilisation high?"* Because banks usually report your balance to the bureau **on your statement generation date** (or reporting reference date), not after your due date! Paying part of your balance *before* the statement is generated lowers the reported balance.

#### Factor 3: Recent Credit Enquiries (Hard vs. Soft)
- **Soft enquiry:** You check your own score on an app (like Sure, CRED, or myCIBIL). **Does NOT affect your score.**
- **Hard enquiry:** You apply for a credit card, personal loan, or BNPL (Buy Now Pay Later) checkout loan, and the lender checks your bureau report.
- **Why too many hurt:** If you apply to 5 different banks in 2 months (`>= 4` enquiries in 6 months in ScoreLoop), lenders see multiple hard enquiries in the **Enquiries** section and think you are desperate for cash.

#### Factor 4: Credit Mix (Secured vs. Unsecured)
- **Secured loans:** Backed by collateral (Home loan, Car loan, Gold loan). Lower risk for banks.
- **Unsecured loans:** No collateral (Credit cards, Personal loans, BNPL). Higher risk.
- Having only unsecured high-utilisation cards looks riskier than a balanced mix repaid cleanly over time.

#### Factor 5: Credit History Length (Age of Accounts)
- How long your oldest active credit accounts have been open and cleanly managed. Longer clean history = more data = higher confidence for lenders.

---

### 2.3 Credit Report Accuracy Issues (ScoreLoop's Core Differentiator!)
Most users think a low score is always their fault. **In India, credit report errors are surprisingly common**—and no amount of "paying your card on time" fixes an error where a bank forgot to mark your closed loan as closed!

Here are the **5 real-world report discrepancies** ScoreLoop handles, with concrete examples:

| Discrepancy Type | Simple Real-World Example | Where to Check in Report | Proof Needed to Fix It |
| :--- | :--- | :--- | :--- |
| **1. Paid loan showing active** (`paid_loan_showing_active`) | **Rohan's case:** He repaid his Personal Loan completely, but his report still says **Active** with **₹8,000 outstanding**. | Accounts Section → Account Status & Current Balance | Loan closure letter / **NOC (No Objection Certificate)**, final payment receipt, zero-balance statement. |
| **2. Incorrect outstanding balance** (`incorrect_outstanding_balance`) | You paid ₹20,000 toward your card/loan last month, but the report still shows the old higher balance. | Accounts Section → Current Balance & Date Reported | Latest lender statement + bank/UPI payment receipt. |
| **3. Incorrect late payment** (`incorrect_late_payment`) | You paid via UPI on the due date, but the bank's system processed it a day late or misreported `DPD: 030`. | Accounts Section → Payment History / DPD Grid | Card/loan statement (showing due date) + bank/UPI debit timestamp. |
| **4. Unknown account** (`unknown_account`) | A ₹15,000 consumer durable loan or BNPL account appears under your name that you never took (clerical PAN/mobile mismatch or fraud). | Accounts Section → Lender Name, Ownership & Date Opened | Screenshot of report entry + written query to lender + ID for bureau portal. |
| **5. Unknown enquiry** (`unknown_enquiry`) | An NBFC checked your report last week, and you didn't apply (maybe triggered quietly during an app sign-up or mistake). | Enquiries Section → Institution Name, Date & Purpose | Copy of Enquiries entry + clarification request to lender. |

---

### 2.4 Indian Regulatory Timelines (How Disputes & Reporting Actually Work)
If you mention these accurately in your interview, you will immediately stand out:

1. **The 30-Calendar-Day Dispute Resolution Framework:**
   - A consumer cannot just edit their CIBIL report. They submit a dispute on the bureau portal (e.g., myCIBIL) and/or with the lender's grievance/nodal desk.
   - The bureau forwards it to the reporting bank/NBFC (**Credit Institution**), because only the lender can validate and update their own record.
   - Under CIBIL/RBI guidelines, disputes follow a **30-calendar-day** resolution window.
   - If unresolved or unfairly rejected after 30 days, the user can escalate to the lender's **Principal Nodal Officer** and then the **RBI Integrated Ombudsman** (ScoreLoop guides users on this conservatively without promising legal payouts).

2. **RBI CIC Amendment Directions, 2025 (Effective July 1, 2026):**
   - Previously, lenders reported to credit bureaus once a month (so fixes took 30–45+ days just to show up).
   - Under the RBI CIC Amendment Directions, 2025 (effective **July 1, 2026**), Credit Institutions submit data against **4 reference dates per month**: the **9th, 16th, 23rd, and last day of the month** (incremental updates on the 9th/16th/23rd, full monthly file at month-end).
   - **Important honesty check:** ScoreLoop displays these upcoming dates strictly as *institutional submission reference dates*—**never** as guaranteed dates when the user's personal score will jump.

---

## 3. What ScoreLoop Does (The Product Story)

### 3.1 The Gap in the Market
- **What existing apps do (CRED, Paisabazaar, Paytm, OneScore):** They show a big shiny 3-digit score gauge, give vague advice (*"keep utilisation low"*), and immediately try to sell you another personal loan or credit card.
- **Why users still feel stuck:** If your score is 682, generic tips don't tell you:
  1. Should I worry about my 85% credit card bill first, or this old Personal Loan that still shows ₹8,000 unpaid?
  2. Exactly **how many rupees** do I need to pay down on my card?
  3. How do I actually **dispute** the wrong loan entry, what proof do I attach, what message do I write, and when do I check back?

### 3.2 ScoreLoop's Core Idea: Two Tracks + Follow-Through
ScoreLoop does **two simple, powerful things**:
1. **Separates what's in your control from what's an error:**
   - **Track 1 — Report Accuracy Issues** (needs verification/dispute with lender & bureau)
   - **Track 2 — Financial Behaviour** (card utilisation, payment habits, enquiry pacing)
2. **Stays with the user through follow-through (not just diagnosis):**
   - Guides them from **Profile Intake → Ranked Diagnosis → Action Centre (Calculator + Dispute Draft) → Progress Tracker & Report Re-check**.

### 3.3 What ScoreLoop Intentionally Does NOT Do (And Why)
- **No fake score-point predictions:** Never says *"Do this for +25 points."* Why? Only the bureau's proprietary model knows the exact point change, and faking it destroys user trust.
- **No LLM / AI financial advice:** Pure deterministic TypeScript rules (`lib/credit/`) so advice is 100% auditable, predictable, free, and private.
- **No toxic debt advice:** Never tells users to borrow money, take a new loan, or skip groceries/rent to lower card utilisation.
- **No sensitive PII collection:** Never asks for PAN, Aadhaar, bank logins, full card numbers, loan account numbers, or raw PDF uploads.

### 3.4 Walkthrough of the 4 Modules (Using Rohan's Demo Profile)

1. **Landing (`LandingHero.tsx`) & 3-Step Profile Intake (`ProfileOnboardingForm.tsx`):**
   - User can click **"Explore demo profile (Rohan)"** (1 click, clearly labelled fictional), **"Build my credit action plan"**, or test the **Instant 10-second Utilisation Check** (2 fields: Card Limit + Balance) right on the landing page and prefill those numbers straight into Step 1.
   - **Step 1:** Optional Credit Score (300–900), Total Card Limit (₹), Outstanding Card Balance (₹). *(If balance > limit, requires a brief explanation.)*
   - **Step 2:** Payment behaviour (5 options), Recent enquiries in last 6 months (0–50), plus an optional check for **"Considering closing my oldest credit card"**.
   - **Step 3:** Any report discrepancy (None, or 1 of **6 error types**, including **"Settled / Written-off status"**) + optional non-identifying details.
   - **Privacy guard:** `lib/validation.ts` checks free-text fields with regex and blocks/warns if someone accidentally types a 10-character PAN (`ABCDE1234F`) or 12-digit Aadhaar!

2. **Credit Diagnosis (`DiagnosisView.tsx`):**
   - Runs `diagnoseCreditProfile(profile, targetUtilisationPercent)` from `lib/credit/engine.ts`.
   - For **Rohan** (Score `682`, Card Limit `₹50,000`, Balance `₹42,500`, `always_on_time`, `1` enquiry, Paid Personal Loan showing `₹8,000` active):
     - **#1 Priority (`report_accuracy`, High):** Paid loan still showing active with ₹8,000 outstanding. *(Ranked #1 because bureau/lender disputes take up to 30 calendar days, so starting early saves weeks!)*
     - **#2 Priority (`behavioural`, High):** High credit card utilisation at **85.0%** — needs **₹27,500** paydown to hit the **30% (`₹15,000`)** planning target.
   - Includes a live **Top priority first (Variant B)** vs **Show all together (Variant A)** toggle (our A/B experiment!).

3. **Action Centre (`ActionCentreView.tsx`, `UtilisationPlanner.tsx`, `DiscrepancyAssistant.tsx`):**
   - **Action Checklist:** Every finding gets a trackable status across **6 states** (`Not started`, `In progress`, `Completed`, `Verification needed`, `Resolved`, `Unable to resolve`).
   - **Interactive Utilisation Planner:** Presets (`10%`, `20%`, `30%`, `40%`, `50%`) + slider (`5%–50%`). Sliding from 30% to 20% instantaneously updates Rohan's target balance (`₹10,000`) and paydown needed (`₹32,500`), with optional **Statement generation day** (pre-statement paydown window + **`.ics` calendar reminder**) and **Monthly paydown surplus** (cycles needed without borrowing).
   - **Credit Report Discrepancy Assistant:**
     - Tells the user the exact report section to inspect (`Accounts Section -> Account Status & Current Balance`) plus an expandable **CIR "Where to look" guide & official bureau/RBI CMS portals**.
     - Gives a tickable **Evidence Checklist** (NOC / closure letter, final payment receipt, zero-balance statement, report entry).
     - Generates an **editable plain-language dispute draft** (`lib/dispute-template.ts`) with safe bracketed placeholders like `[LENDER_OR_CREDIT_BUREAU_NAME]` and `[YOUR_ACCOUNT_OR_ENQUIRY_REFERENCE_FROM_REPORT]` so ScoreLoop never invents facts.
     - Supports **Copy message**, **Reset message**, and **Record submission date**, plus links to official channels.

4. **Progress Tracker & Report Re-check (`ProgressView.tsx`, `ProgressDashboard.tsx`, `DisputeTracker.tsx`, `ReportRecheckPanel.tsx`):**
   - **Progress Dashboard:** Real numeric counters from `localStorage` (total actions, completed/resolved, pending, disputes tracked, reports rechecked). Zero fake charts!
   - **Dispute & RBI Timeline + `.ics` Reminders:** Tracks dispute status (`not_started`, `evidence_gathered`, `submitted`, `under_review`, `resolved`, `unable_to_resolve`), auto-calculates **Days Elapsed**, computes the **30-day regulatory checkpoint** (`submissionDate + 30 calendar days`), exports **Day-15 and Day-30 `.ics` calendar reminders** so users return without a backend server, and shows upcoming **RBI reporting reference dates** (9th, 16th, 23rd, month-end).
   - **Honest Follow-Through (`ReportRecheckPanel.tsx`):**
     - Submitting a dispute **NEVER** auto-marks the problem as fixed!
     - When the user comes back later and checks their report, they answer 5 simple verification questions (*Account changed? Marked closed? Balance corrected? Still unresolved? Dispute rejected?*) and record the real outcome (`corrected`, `partially_updated`, `unchanged`, `rejected`).
     - Shows a **Before / After comparison** without overwriting original inputs. If `unchanged` or `rejected` after 30 days, guides them on escalation (Principal Nodal Officer / RBI Integrated Ombudsman).
   - **Reset Data:** Confirmation-gated button that wipes `localStorage` cleanly.

---

## 4. Word-for-Word 3-Minute Presentation Script

When Jainam says *"Walk me through what you built"*, use this exact structure. Keep the app open on **Rohan's demo** or **Landing page** while talking.

### [0:00 – 0:30] The Hook & Problem
> *"Hi Jainam, I built **ScoreLoop**—a credit-improvement action workspace. The problem I noticed with Indian credit apps like CRED or Paisabazaar is that they show you a 3-digit score and generic advice like 'keep utilisation under 30%', and then try to cross-sell a loan. They don't answer two real consumer questions: **'Which issue should I fix first?'** and **'What if my score is low because of a mistake on my credit report, not just my spending?'** So ScoreLoop's core differentiator is **separating behaviour from report errors, and guiding the user all the way through follow-through and re-verification**."*

### [0:30 – 1:15] Load Demo ("Rohan") & Show Diagnosis
> *"Let me show you with a fictional demo profile, **Rohan**. Notice right at the top we're transparent: everything runs locally in the browser, we don't connect to live bureaus, and we never ask for PAN, Aadhaar, card numbers, or bank logins.*
>
> *Rohan has a **682 score**, a **₹50,000 card limit**, and a **₹42,500 balance**—that's **85% utilisation**. On top of that, he has a **fully repaid Personal Loan that still shows as active with ₹8,000 outstanding**.*
>
> *Our deterministic TypeScript rules engine diagnoses both and ranks the **Personal Loan error as #1** and **85% utilisation as #2**. Why rank the report error #1? Because bureau disputes take up to 30 calendar days with lender verification, so starting that clock early saves weeks. Notice also: every card cites the exact user input that triggered it, and there are zero fake '+25 points' predictions."*

### [1:15 – 2:15] Action Centre (Dispute Helper + Utilisation Planner)
> *"Clicking into the **Action Centre**, Rohan gets concrete execution tools, not vague tips:*
> - *First, in the **Dispute Helper**, it tells him the exact report section to check (`Accounts Section -> Account Status & Current Balance`), gives him a tickable evidence checklist (NOC, final receipt, zero-balance statement), and generates an editable dispute draft with safe non-PII placeholders he can copy and submit on the lender or myCIBIL portal.*
> - *Second, in the **Utilisation Planner**, he sees his 85% utilisation and an interactive slider defaulting to a **30% planning target**—explicitly labelled as a planning preference, not an official CIBIL rule. That calculates **₹27,500** paydown needed to reach ₹15,000, alongside a clear reminder never to borrow money or skip essentials just to hit a ratio."*

### [2:15 – 3:00] Progress Tracker, RBI Dates & Report Re-check
> *"Finally, in the **Progress Tracker**, Rohan logs his dispute submission date. The app automatically tracks **days elapsed**, computes his **30-calendar-day regulatory checkpoint**, and shows upcoming **RBI reporting reference dates** (the 9th, 16th, 23rd, and month-end under the July 1, 2026 framework—framed strictly as institutional reporting dates, not guaranteed score-jump dates).*
>
> *Most importantly, submitting a dispute never marks the issue resolved. Once Rohan rechecks his actual credit report later, he logs the real outcome—corrected, unchanged, or rejected—and sees a clean Before/After summary. Everything persists in `localStorage`, and I also instrumented privacy-safe PostHog funnel events and an A/B priority layout toggle to measure whether showing the #1 priority first improves action completion."*

---

## 5. How ScoreLoop Works Under the Hood (Simple Technical Breakdown)

You don't need to memorise every line of code, just understand **why each piece exists** and **where it lives**:

### 5.1 Tech Stack & Clean Separation
- **Framework:** Next.js App Router (`app/`), React 19, TypeScript, Tailwind CSS.
- **Pure Domain Engine (`lib/credit/`):** Zero React, zero DOM, zero network calls. Just pure functions that take a `CreditProfile` and return a `DiagnosisResult`.
  - `calculations.ts`: Utilisation %, target balance, paydown rupees, UTC-safe date math (`addCalendarDaysIso`, `calculateDaysElapsed`), and upcoming RBI reporting reference dates (`getNextRbiReportingReferenceDates`).
  - `rules.ts`: **8 deterministic rules**—5 report-accuracy rules (`paid_loan_showing_active`, `incorrect_outstanding_balance`, `unknown_account`, `incorrect_late_payment`, `unknown_enquiry`) and 3 behavioural rules (`payment_management_risk`, `high_utilisation`, `concerning_enquiries`).
  - `priorities.ts`: **5-tier deterministic ranking comparator**:
    1. Tier 1: Report accuracy issues (because external verification takes up to 30 days)
    2. Tier 2: Active missed payment (`recent_missed_payment`)
    3. Tier 3: High utilisation (`>= 75%` ranked ahead of `> 30% && < 75%`)
    4. Tier 4: Payment habits (`occasional_delay`, `minimum_due_only`)
    5. Tier 5: High recent enquiries (`>= 4` in 6 months)
  - `recommendations.ts`: Formats each finding into plain-language steps and follow-ups.
  - `engine.ts`: Single entry point `diagnoseCreditProfile(profile, targetUtilisationPercent)`.

### 5.2 Why Deterministic Rules Instead of an LLM / Chatbot?
If Jainam asks *"Why didn't you just plug in an OpenAI/Gemini wrapper?"*, give these 3 crisp reasons:
1. **Financial Safety:** LLMs hallucinate fake CIBIL weights ("35% payment history") and dangerous advice or point guarantees ("+30 points"). Deterministic code enforces strict compliance.
2. **Auditability & Testability:** Every recommendation traces back to an exact rule and user input (`evidenceFromInput`), and we can verify 100% of edge cases (like `limit = 0` or `balance > limit`) in fast unit tests.
3. **Zero PII Leakage & Zero Latency:** Sensitive financial inputs never leave the user's browser, no API key or token cost is needed, and recalculating a slider takes <1ms.

### 5.3 State & Persistence (`hooks/use-scoreloop.ts` & `lib/storage.ts`)
- Stored in browser `localStorage` under key `scoreloop_workspace_v1`.
- **Why `useSyncExternalStore` instead of `useEffect`?** In Next.js App Router + React 19, calling `setState` inside `useEffect` to read `localStorage` causes cascading re-renders and fails strict React lint rules (`react-hooks/set-state-in-effect`). Using `useSyncExternalStore` with separate `getServerSnapshot` (SSR-safe empty state) and `getClientSnapshot` avoids hydration mismatches cleanly.
- **Resilience:** `loadWorkspaceState` handles corrupted JSON, invalid schema versions, missing `localStorage` (e.g., private browsing restrictions), and migrates legacy `"pending"` statuses safely without crashing.
- **Honesty:** We explicitly state in the UI and docs that `localStorage` is **unencrypted** and single-device, which is why we provide an explicit **Reset Data** button and collect zero PAN/Aadhaar/account numbers.

---

## 6. Product Analytics, A/B Experiment & How You Built With AI (Sure JD Goldmine!)

This section directly hits Sure's JD lines: *"watch how people use them, find where they get stuck... run experiments... build with AI, and know when to trust them and when to check their work."*

### 6.1 Funnel & North-Star Metric (`lib/analytics.ts`)
- **North-Star Metric:** **Verified Action Rate** — the percentage of diagnosed users who complete at least one recommended action **and** record a report re-check outcome. *(Why? Because viewing a plan is vanity; actually fixing a card balance or verifying a corrected report is real user value!)*
- **8 Tracked Funnel Events:**
  1. `profile_started` → user opens intake
  2. `profile_completed` or `demo_profile_loaded` → user finishes intake or tries Rohan
  3. `plan_generated` → diagnosis runs
  4. `action_viewed` → user enters Action Centre
  5. `action_completed` → user marks an action `completed` or `resolved`
  6. `dispute_started` → user marks a dispute `submitted`
  7. `report_rechecked` → user logs their post-report verification outcome
- **Privacy-by-Design in Analytics:**
  - Works via optional PostHog (`NEXT_PUBLIC_POSTHOG_KEY`); if unconfigured, it's a clean no-op with zero errors.
  - `sanitizeAnalyticsProperties` enforces a **strict allowlist of 13 non-PII metadata keys** (like `experiment_variant`, `discrepancy_category`, `action_status`, `recheck_outcome`, `finding_count`) and runs `PAN_OR_AADHAAR_REGEX` checks. It **completely strips** credit scores, rupee limits, balances, loan amounts, and free-text notes.

### 6.2 Proposed A/B Experiment (`docs/EXPERIMENT_PLAN.md`)
- **Hypothesis:** Users facing multiple credit issues feel overwhelmed when shown a long list of tasks all at once (decision paralysis). Highlighting **one #1 priority action first** will increase early action completion.
- **Variants:**
  - **Control (`A_all_together`):** All ranked recommendations shown at equal visual weight.
  - **Treatment (`B_top_priority_first`):** Top #1 action featured prominently with a direct CTA, while remaining items sit in a collapsible section below. *(Live toggle built right into the Diagnosis screen so you can demo it!)*
- **Primary Metric:** **First-action completion within 7 days** (completing an action or marking a dispute submitted).
- **Guardrail Metrics (What could go wrong?):**
  1. *Secondary Issue Discovery Rate:* Make sure Variant B users with *both* a report error and 85% utilisation don't miss the second issue completely.
  2. *Dispute Initiation Rate:* Ensure hiding secondary items doesn't accidentally lower dispute starts.
  3. *Workspace Reset / Abandonment Rate:* Ensure Variant B doesn't feel limiting.

### 6.3 How You Built With AI—and Checked Its Work (`docs/FAILURE_LOG.md`)
If asked *"How did you use AI tools and where did AI get things wrong?"*, share these **3 real bugs from this project**:
1. **React 19 Hydration / Lint Bug:** Initial `useEffect` hydration of `localStorage` triggered ESLint's `react-hooks/set-state-in-effect` error. Refactored `hooks/use-scoreloop.ts` to `useSyncExternalStore`.
2. **Subtle DOM Reuse Bug in Multi-Step Form (Caught by Playwright E2E!):** In `ProfileOnboardingForm.tsx`, clicking `Continue` on Step 2 immediately submitted the entire Step 3 form! Why? Step 2's `<button type="button">` and Step 3's `<button type="submit">` occupied the exact same JSX slot without React `key` props, so React reused the DOM node and switched it to `type="submit"` mid-click! Fixed by adding distinct `key` props (`onboarding-continue` vs `onboarding-submit`) and a `if (step < 3)` guard in `handleSubmit`.
3. **Silent 404 Console Error:** Playwright E2E caught a 404 for a missing favicon (`app/icon.svg`), which was added so the app runs with zero console errors.

---

## 7. Top 15 Interview Questions & Model Answers

Practice saying these out loud in your own words. Keep answers to **30–60 seconds**, structured as **Direct Answer → Reason/Example → Trade-off**.

### Product & User Thinking
**Q1: Why did you focus on credit report follow-through instead of an AI credit coach or score simulator?**  
> *"Two reasons. First, trust and safety: credit scoring formulas in India are proprietary, so a score simulator or LLM coach easily hallucinates fake '+25 point' promises or bad debt advice. Second, real user pain: Indian users already get their score free on CRED or Paytm, yet still don't know what to fix first—especially when a closed loan is wrongly showing as active. Guiding them from diagnosis to dispute drafting and 30-day re-verification solves a real gap nobody owns."*

**Q2: Look at any existing credit app you use—what is wrong with it and how would you fix it?**  
> *(Great JD question!)* *"Most credit-score apps treat the score screen as a lead-generation funnel for new loans and cards. If a user has 85% utilisation and an inaccurate closed-loan entry, showing them a 'Pre-approved Personal Loan' banner is the exact opposite of helping them. I would separate educational actionability from cross-sell, rank one clear next step in rupees, and add post-dispute follow-up reminders instead of abandoning the user after showing the score."*

**Q3: Who is your target user, and when does ScoreLoop NOT help them?**  
> *"Target user: an Indian consumer who already has a credit card or loan, has checked their score somewhere, and feels stuck on what to do next. ScoreLoop is NOT for someone who is completely 'new to credit' (NTC / zero credit history) looking for their first secured FD card, and it is not a replacement for fetching an official bureau PDF—it helps them act on what they see in their report."*

**Q4: Why ask users to type inputs manually? Won't people drop off in onboarding?**  
> *"Great catch—manual entry is definitely our biggest friction risk in a real funnel. For this MVP, we made it 3 short steps with approximate numbers, made the credit score itself optional, and added a 1-click Demo Profile ('Rohan') so anyone can see value in 5 seconds. In production at Sure, I'd measure Step 1→3 drop-off in PostHog, and integrate licensed Account Aggregator or bureau pull APIs (with explicit user consent) so data pre-fills automatically instead of typing."*

### Domain Knowledge
**Q5: Why is 30% credit utilisation not a hard rule? What if a user has a ₹20,000 limit and spends ₹12,000 every month?**  
> *"30% is a planning convention, not an official CIBIL cutoff. And for someone with a tiny ₹20,000 limit spending ₹12,000 (60% utilisation), telling them to take a loan or stop buying essentials is terrible advice. That's why ScoreLoop lets them adjust the target slider, explains statement-date vs due-date timing (paying down before statement generation if cash flow permits), and explicitly warns against borrowing to hit a ratio."*

**Q6: Why did you rank `report_accuracy` (#1) above `recent_missed_payment` (#2) and `high_utilisation` (#3)? Could you argue the opposite?**  
> *"Yes, there's a real trade-off! We ranked report accuracy #1 because external bureau/lender disputes take up to 30 calendar days, so starting early avoids wasting a whole month. However, if a user currently has an overdue EMI piling up daily late fees and DPD marks, clearing that missed payment immediately is arguably more urgent—which is why our priority engine (`lib/credit/priorities.ts`) is isolated so we can easily swap tiers 1 and 2 and A/B test completion rates."*

**Q7: Why does ScoreLoop not auto-mark a dispute as "Resolved" when the user clicks "Submitted"?**  
> *"Because submitting a dispute only starts the clock with the bureau and lender—around half the work is verifying that the bank actually updated the record! Auto-marking it resolved would be lying to the user. That's why we track the 30-day checkpoint and require explicit user confirmation in the Report Re-check panel (`corrected`, `partially_updated`, `unchanged`, or `rejected`)."*

**Q8: What are the RBI 2025 reporting changes you referenced?**  
> *"Under the RBI CIC Amendment Directions, 2025 (effective July 1, 2026), lenders move toward submitting credit data on four reference dates a month—the 9th, 16th, 23rd, and last day of the month—rather than waiting only for month-end. In ScoreLoop, we show those upcoming dates so users understand reporting cycles, while clearly noting they are institutional submission dates, not guaranteed dates when an individual's score changes."*

### Data, Metrics & Experiments
**Q9: How would you know if ScoreLoop is actually working after launch?**  
> *"I wouldn't just look at page views or 'plans generated.' My North-Star metric is **Verified Action Rate**: the share of diagnosed users who complete at least one action AND return to record a report re-check outcome. Short-term, I'd watch the onboarding funnel (`profile_started` → `profile_completed` → `plan_generated` → `action_completed` / `dispute_started`) to find the exact step where users drop off."*

**Q10: Walk me through your A/B experiment and how you'd avoid hurting users.**  
> *"We test `A_all_together` (showing all findings equally) vs `B_top_priority_first` (featuring only the #1 priority prominently and collapsing the rest), measuring 7-day first-action completion. The risk of Variant B is tunnel vision—e.g., Rohan submits his loan dispute and completely ignores his 85% card utilisation. So we track Secondary Issue Discovery Rate and Reset Rate as guardrails."*

**Q11: Why strip scores and balances from PostHog analytics?**  
> *"Financial figures like exact credit score, card limits, and balances—plus free-text notes where someone might accidentally paste a PAN or Aadhaar—don't belong in third-party analytics by default. Sending only safe enum metadata (`discrepancy_category`, `action_kind`, `experiment_variant`) gives us full funnel and A/B visibility with near-zero privacy risk."*

### Technical, Scaling & Next Steps
**Q12: What happens if 10,000 or 100,000 people use ScoreLoop tomorrow? What breaks first?**  
> *"Right now, serving the Next.js app statically on Vercel scales easily to thousands of users at near-zero cost, because all computation runs client-side. What breaks first for real-world retention is **persistence and reminders**: `localStorage` doesn't sync across phone and laptop, clears if site data is wiped, and can't send a reminder on Day 30 when a dispute checkpoint arrives. At 100k users, I'd add authenticated encrypted-at-rest Postgres storage (with consent), a lightweight job queue for opt-in Day-15/Day-30 email or WhatsApp re-check reminders, server-side feature flags for A/B tests, and regulated bureau/AA APIs."*

**Q13: Tell me about a tricky bug you hit while building this.**  
> *"In our multi-step onboarding form, clicking 'Continue' on Step 2 kept skipping Step 3 and immediately submitting the form. Unit tests passed, so it only showed up in Playwright E2E testing. It turned out React was reusing the exact same `<button>` DOM node between Step 2 (`type="button"`) and Step 3 (`type="submit"`) because neither had a `key`, mutating it to `submit` before the click finished! Adding distinct `key` props and an explicit `if (step < 3)` guard in `handleSubmit` fixed it cleanly."*

**Q14: What would you build next week if you joined Sure?**  
> *"Three concrete things: (1) Run 5 real user usability sessions watching where Indian consumers hesitate on the intake form and dispute wording; (2) Expand from single-card/single-dispute to **multi-card and multi-dispute tracking** with per-card paydown ranking; (3) Connect opt-in Account Aggregator / bureau pull APIs (replacing manual entry) and automated Day-15/Day-30 push or WhatsApp reminders on top of the `.ics` calendar exports we already shipped."*

**Q15: Why did you choose Next.js + pure TypeScript instead of putting rules in a backend API?**  
> *"For an MVP where privacy and iteration speed matter most, pure TypeScript in `lib/credit/` gives us instant UI feedback (like dragging the utilisation slider), zero server hosting complexity, and easy unit testing—while still keeping the rules completely decoupled from React so we can move that exact engine to a Node.js backend API whenever we add database persistence."*

---

## 8. JD-Based Questions & Answers (Beyond the Project)

In a **Product Engineer** interview at Sure Financial, Jainam won't just ask about ScoreLoop—he will test how you think about **users, funnels, numbers, experiments, money behaviour, scale, AI tools, and working in a small startup team**. Here are the exact basics + JD questions + ready-to-use answers with simple examples.

### 8.1 Product Sense & App Critique
*(JD: "You have opinions on product. You can say what's wrong with an app you use and how you'd fix it" / "You think about the user first. You ask who it's for and why before you start building.")*

**Q16: Pick an app you use regularly (fintech or everyday). What is wrong with it, and how would you fix it?**  
*(Pick ONE crisp example like **CRED** or **Google Pay / PhonePe**. Here is a ready-to-speak answer using **CRED**:)*  
> *"I'll take **CRED**. It's great at reminding me of credit card due dates, **but** here is what's broken for a real user trying to stay debt-free: when my ₹45,000 bill arrives, the payment screen makes 'Pay Minimum Due' or 'CRED Cash (take a loan)' feel just as easy as 'Pay Total Due', without showing the real rupee cost of revolving debt.*
>
> ***How I'd fix it:** Right next to 'Pay Minimum Due', add a 1-line warning showing the estimated interest cost if the rest rolls over, and let users set a custom 'Paydown Target' (for example, pay ₹25,000 today to keep utilisation comfortable). Then I'd A/B test whether that reduces repeat minimum-due payments without hurting overall bill-pay completion."*

**Q17: Before building a new feature that a founder or PM asks for, how do you decide what to build first?**  
> *"I ask three questions before writing code:*
> 1. ***Who is this for and what job are they trying to get done?** (Not 'everyone'—a specific user moment.)*
> 2. ***What is the smallest rough version we can ship this week to test if people actually use it?** (Like Sure's JD says: put something rough in front of users rather than polishing something nobody uses.)*
> 3. ***How will we know if it worked?** (Define one success metric before shipping so we don't guess afterwards.)"*

---

### 8.2 Funnels, Numbers & Finding Drop-Offs
*(JD: "You're comfortable with numbers. You can read a funnel, spot where it breaks and form a guess why" / "Own adoption: track whether your feature gets used, find where people drop off, and fix it.")*

**First, know the 30-second Funnel Basics:**
- A **Funnel** is just the step-by-step path a user takes to finish a goal (for example: *Open Screen → Start Form → Finish Form → Complete Action → Come Back Later*).
- **Conversion Rate** = $(\text{Users who finished the step} / \text{Users who entered the step}) \times 100$.
- **Drop-off** = the biggest percentage fall between two steps.

**Q18 (Case Study): Suppose we launch a new 'Bill Reminder' feature. Out of 1,000 users who see it, 700 click 'Set Reminder', 210 finish setting it up, and only 30 actually pay through it next month. Walk me through how you read this funnel.**  
> *"Let's check the numbers step by step:*
> - *Step 1 → 2 (Click rate): $700 / 1000 = \mathbf{70\%}$. That's strong—users clearly **want** the feature and understood the pitch.*
> - *Step 2 → 3 (Setup completion): $210 / 700 = \mathbf{30\%}$. **Huge 70% drop-off!** Something inside the setup flow is broken—maybe we asked for too many fields (like card number or manual bank selection), hit a validation bug on mobile, or asked for confusing permissions.*
> - *Step 3 → 4 (Actual payment / retention): $30 / 210 = \mathbf{14\%}$. Either the reminder arrived at the wrong time (e.g., on the due date when their salary hadn't arrived yet), the notification copy was ignored, or paying inside the app felt harder than paying via GPay.*
>
> ***What I'd do next:** I'd fix the **70% setup drop-off first** because it's the biggest leak. I'd watch **session replays** (in PostHog/Mixpanel) of the 490 users who quit mid-setup to see the exact field where they stalled, talk to 5 of them, simplify the form to 1–2 fields, and re-measure."*

**Q19: How do you combine data, session replays, and user calls? Why not just use one?**  
> *"Each answers a different question:*
> - ***Funnel numbers** tell me **WHERE** users drop off (e.g., 70% quit at Step 2).*
> - ***Session replays** show me **WHAT** happened physically on screen (e.g., rage-clicking a disabled button, scrolling past an error message off-screen).*
> - ***Talking to 5 users** tells me **WHY** in their own head (e.g., 'I didn't trust entering my bank balance here').*
> *Data shows the leak; replays and users explain the reason."*

---

### 8.3 Experiments, Copy, Nudges & Working With Marketing
*(JD: "Run experiments: try changes to flows, copy and nudges, measure what moves the numbers, and keep what works" / "Help launch it: work with marketing on how a feature is explained, announced and pushed to the right users.")*

**Q20: Give a simple example of a copy or nudge experiment you'd run in a fintech app.**  
> *"Suppose users have an overdue card bill or haven't set autopay. Instead of sending a scary or generic notification like `'Complete your profile settings'`, I'd test two variants:*
> - ***Control Copy:** 'Turn on bill reminders so you don't miss a payment.'*
> - ***Variant Copy (Concrete & Timely):** 'Your HDFC card due date is in 3 days—get a 1-tap WhatsApp reminder so you never pay late fees.'*
> *I'd measure **reminder-enabled rate** as the primary metric, and **notification opt-out / mute rate** as a guardrail so we don't annoy users into muting the app."*

**Q21: Why do you need 'guardrail metrics' in an experiment? Give an example.**  
> *"Because you can accidentally 'win' one number while hurting the business or user. For example, if you make a 'Take Loan' button huge and hide the 'Cancel' button, loan clicks might go up 20%—but **support tickets, uninstalls, and 7-day refunds** will spike. Guardrails keep experiments honest."*

**Q22: As a Product Engineer, how do you actually work with Marketing when launching a feature?**  
> *"Two practical ways:*
> 1. ***Translate features into user value & target the right segment:** Instead of blasting all 100,000 users with 'New Utilisation Calculator!', I'd write a quick SQL/analytics query to help marketing target **only users who actually hold a credit card and have >50% utilisation**.*
> 2. ***Track end-to-end attribution, not just clicks:** I'd make sure launch links/push notifications carry campaign tags into PostHog so marketing and product can see not just who **opened** the notification, but which message actually led to **completed actions** inside the app."*

---

### 8.4 Curiosity About Money & Human Behaviour
*(JD: "You're curious about money and how people decide and why they borrow, save and spend the way they do.")*

**Q23: Why do smart people still make expensive money mistakes—like paying only Credit Card Minimum Due or taking multiple BNPL loans?**  
> *"Usually it's **three behavioural reasons**, not stupidity:*
> 1. ***Present Bias (Pain today vs. pain later):** Paying ₹40,000 today feels painful right now; paying ₹2,000 Minimum Due feels like relief today, while the 40% annual interest feels invisible until next month.*
> 2. ***Mental Accounting & Hidden Friction:** Five small ₹2,000 BNPL checkouts across Zomato, Flipkart, and travel apps don't *feel* like taking 5 loans—until 5 hard enquiries or due dates hit at once.*
> 3. ***The 'Ostrich Effect' (Financial Anxiety):** When people miss a payment or see their score drop, they feel ashamed or scared to open their credit report—so errors stay unfixed for years. Good fintech UI removes shame and gives one calm, doable next step."*

---

### 8.5 Building for Scale & Reliability (Simple Backend/System Basics)
*(JD: "Build for scale: design systems that stay fast and reliable as users, data and traffic grow, not just something that works on your laptop" / "care about what happens when ten times more people use what you built.")*

If Jainam asks *"What breaks when 10x or 100x more users hit an app, and how do you fix it?"*, keep these **5 simple, practical concepts** in your pocket:

| Concept (Simple Meaning) | Real Example of What Breaks at Scale | How You Fix It |
| :--- | :--- | :--- |
| **1. Database Indexes (SQL)** | A query `SELECT * FROM loans WHERE user_id = 42` works in 2ms with 100 rows, but scans the whole table and takes 8 seconds with 10 million rows. | Add a **B-tree index** on `user_id` (and `(user_id, created_at)` for sorted lists). |
| **2. N+1 Query Problem** | Loading 50 user accounts and making 1 SQL query *inside a `for` loop* for each account = 51 DB round-trips per page load! | Fetch all related rows in **1 batched `JOIN` or `WHERE id IN (...)` query**. |
| **3. Idempotency (No Double Actions!)** | A user on slow 4G mobile double-taps **"Pay ₹5,000"** or retries a timed-out API request → system charges or creates 2 records! | Send a unique **`idempotencyKey`** (UUID) with the request; if the server sees the same key twice, it returns the original result instead of running again. |
| **4. Async Background Queues** | When 5,000 users upload a report or trigger reminders at 9:00 AM, doing PDF parsing or sending emails inside the HTTP request blocks the server and times out. | Respond immediately (`202 Accepted`) and push heavy work to a **background queue/worker** (e.g., Redis/BullMQ/Go worker). |
| **5. Timeouts, Retries & Rate Limits** | A third-party bureau/bank API hangs for 30 seconds → all your server threads pile up and your whole app crashes. | Set strict **timeouts** (e.g., 5s), **retry with exponential backoff** only on safe/idempotent calls, and show a clean fallback message to the user. |

**Q24: Give a quick SQL / Backend sanity check: if you had a table `user_events(user_id, event_name, created_at)` in Postgres, how would you spot where a funnel breaks?**  
> *"I'd count `COUNT(DISTINCT user_id)` grouped by `event_name` over the last 7 or 30 days (with an index on `(event_name, created_at)`), or check step-by-step cohorts—how many distinct users who fired `profile_started` later fired `profile_completed` and `action_completed`—so one user clicking twice doesn't inflate the conversion rate!"*

---

### 8.6 Technical Deep-Dive: Frontend, Backend, APIs & SQL (Simple Basics + Examples)
*(JD: "App and web: Flutter, React, Next.js; Backend: Go, Python or Node.js, and SQL; build features end to end.")*

**Q25 (Frontend — Next.js / React): What is SSR vs. CSR, and what is a "hydration mismatch"?**  
> - ***CSR (Client-Side Rendering):** The browser downloads an empty HTML page + JavaScript, then React draws the screen on the user's phone. Slower first paint, bad for SEO.*
> - ***SSR (Server-Side Rendering):** The server builds the HTML first and sends a visible page immediately, then React attaches click handlers ("hydration").*
> - ***Hydration Mismatch (Classic Bug):** If the server renders `"empty state"` (because the server has no `window.localStorage`), and the browser immediately renders `"Rohan's profile"` on first paint, React throws a mismatch warning! That's why in ScoreLoop (`hooks/use-scoreloop.ts`) we used `useSyncExternalStore` with a clean `getServerSnapshot` separate from `getClientSnapshot`.*

**Q26 (Frontend — State & Performance): If a user drags the Utilisation Slider from 30% to 15% rapidly, what happens if you recalculate or call an API on every pixel move?**  
> - *For pure math in browser memory (like `calculateUtilisationSummary`), it takes <1 millisecond so instant updates feel great.*
> - *If dragging the slider triggered a **backend API call or analytics event**, firing on every `onChange` pixel would spam 50 requests per second! **Fix:** **Debounce** the API/analytics call (wait ~300ms after the user stops dragging) while updating the local UI number immediately.*

**Q27 (Backend — API Design & Transactions): Suppose we build a real backend for tracking repayments or ledger entries in SQL. What makes a financial API "safe"?**  
> *"Four simple rules:*
> 1. ***Validate inputs on the server, never trust the client:** Even if React checks `amount > 0`, the API (`POST /api/payments`) must reject negative amounts, invalid strings, or unauthenticated users (`400 Bad Request` / `401 Unauthorized`).*
> 2. ***Use Database Transactions (`BEGIN ... COMMIT`):** If transferring money or updating an account balance and inserting a payment log are two SQL queries, wrap them in one ACID transaction—so if query 2 fails, query 1 rolls back instead of leaving half-updated data.*
> 3. ***Store money as integers (paise) or exact `NUMERIC`, never float:** In JavaScript/Python, `0.1 + 0.2 === 0.30000000000000004`! Storing rupees as integer paise (`₹500.50` = `50050`) avoids rounding bugs.*
> 4. ***Idempotency keys:** Prevent double-clicks on slow 4G from creating duplicate transactions."*

**Q28 (SQL Basics): Write or explain a simple SQL query to find users who started onboarding but never completed an action.**  
> *"Suppose we have `users(id)` and `events(user_id, event_name, created_at)`:*
> ```sql
> SELECT COUNT(DISTINCT e1.user_id) AS dropped_users
> FROM events e1
> LEFT JOIN events e2
>   ON e1.user_id = e2.user_id
>   AND e2.event_name = 'action_completed'
> WHERE e1.event_name = 'profile_completed'
>   AND e2.user_id IS NULL;
> ```
> *In plain English: take everyone who completed a profile, try to match them to an `action_completed` event, and keep only the ones where no match exists (`IS NULL`)."*

**Q29 (Security & Privacy Basics): Why shouldn't you store sensitive user tokens or Aadhaar/PAN in `localStorage` in a real production app?**  
> *"`localStorage` is readable by any JavaScript running on the page—so if an app ever suffers an **XSS (Cross-Site Scripting)** attack via a compromised third-party script, an attacker can read `localStorage`. In production with real auth, session tokens belong in **`HttpOnly`, `Secure`, `SameSite` cookies** (which JavaScript cannot read), and sensitive financial/PII data belongs encrypted-at-rest on the backend with explicit user consent—never in `localStorage`. That's why ScoreLoop explicitly avoids collecting PAN/Aadhaar/account numbers at all."*

---

### 8.7 AI Engineering: Using AI Coding Tools & Building Safe AI Features
*(JD: "Build with AI: use AI coding tools to go from idea to working feature fast... Claude Code, Cursor, Codex... you know when to trust them and when to check their work.")*

**Q30 (Workflow): When do you trust AI coding tools (Claude Code / Cursor / Codex), and when do you NOT trust them?**  
> *"I treat AI like a very fast junior developer:*
> - ***Where I trust AI to move fast:** Scaffolding UI components, Tailwind layouts, TypeScript interfaces, writing initial unit test cases, and repetitive CRUD boilerplate.*
> - ***How I steer AI properly:** I give it clear specs and constraints upfront (like `AGENTS.md` and `CREDIT_RULES.md` in ScoreLoop) instead of vague 1-line prompts—otherwise AI invents features or fake numbers.*
> - ***Where I ALWAYS double-check AI manually:***
>   1. ***Domain math & edge cases:** Division by zero (`limit = 0`), currency rounding, UTC vs IST date shifts on month boundaries.*
>   2. ***Security, privacy & compliance:** Making sure PII doesn't leak into analytics or prompts, and checking claims against official RBI/CIBIL docs.*
>   3. ***Subtle runtime/state bugs:** Like our React 19 `useSyncExternalStore` refactor and the Step-2 button DOM-reuse bug in ScoreLoop—AI wrote plausible-looking JSX, and only running real Playwright E2E tests caught it."*

**Q31 (AI Product Design — Very Common Fintech Question!): "Suppose tomorrow Sure asks you to add an AI / LLM assistant to help users understand their credit report or loan options. How would you build it safely so it doesn't hallucinate?"**  
> *"I would NEVER let a raw LLM calculate numbers or give open-ended financial advice from memory. I'd use a **hybrid architecture**:*
> 1. ***Deterministic code / Tool Calling for ALL math and rules:** The LLM calls a strict TypeScript/Go function (like `diagnoseCreditProfile`) to get the exact utilisation %, paydown rupees, and ranked issues. The LLM only turns that verified JSON into friendly, plain-language explanation—never doing arithmetic itself.*
> 2. ***RAG (Retrieval-Augmented Generation) for policy/RBI facts:** Ground answers strictly in curated, verified RBI/CIBIL knowledge chunks with citations, and instruct the model to say 'I don't know' if a question isn't in the approved docs.*
> 3. ***Structured Outputs + Schema Validation:** Force JSON schema responses and validate them before rendering UI cards.*
> 4. ***PII Redaction Layer:** Strip PAN, Aadhaar, phone numbers, and full account numbers **before** any text goes to an external LLM API.*
> 5. ***Automated Evals (Testing Prompts like Unit Tests):** Keep a golden test suite of 30 tricky user questions (e.g., 'Should I take a personal loan to pay my credit card?') and verify the AI passes safety checks after every prompt change."*

**Q32 (AI Trade-offs): When should you NOT use an LLM in a product feature?**  
> *"Whenever **100% predictability, <10ms latency, zero per-user API cost, or strict regulatory auditability** matters more than open-ended conversation. For example, calculating credit card utilisation, ranking 5 known issues, or generating a standard dispute letter template—deterministic code is faster, free, unit-testable, and never hallucinates."*

---

### 8.8 Tech Stack Adaptability & Culture Fit ("Why Sure?")
*(JD: "App and web: Flutter, React, Next.js; Backend: Go, Python or Node.js, and SQL; Analytics: PostHog, Mixpanel... The ability to learn new tools matters more than knowing every tool listed here" / "Mumbai on-site, 6 months, no layers.")*

**Q33: We use Flutter on mobile and Go on backend alongside React/Next.js/PostHog. Have you used all of them? How quickly can you pick them up?**  
> *"My strongest stack right now is React, Next.js, TypeScript, and PostHog-style event design—which is what I built ScoreLoop in. I haven't shipped large production systems in Go or Flutter yet, **but** strong fundamentals transfer fast: TypeScript strict typing maps closely to Go's explicit types and error handling, and Flutter's declarative widget tree works mentally just like React components. Give me a couple of days reading the existing repo and pairing with AI tools to check idiomatic patterns, and I'll be shipping small PRs in Week 1."*

**Q34: Why do you want to work at Sure Financial specifically—on-site in Mumbai, for 6 months?**  
> *"Three reasons:*
> 1. ***Real product ownership with no layers:** At big companies, interns spend 3 months fixing one minor button in isolation. Here, you build a feature end-to-end, watch real users use it in session replays, talk to marketing on launch, and iterate with the founders.*
> 2. ***The problem space:** Consumer debt and credit in India are deeply broken—most apps push people to borrow more instead of helping them manage and improve their financial health. That's why ScoreLoop came so naturally to me.*
> 3. ***Path to mastery:** Working in person in Mumbai with a tight product team for 6 months is the fastest way to go from 'someone who can write code' to a real Product Engineer aiming for a full-time role."*

**Q35: Do you have any questions for Jainam at the end of the interview?**  
*(ALWAYS ask 1–2 smart, JD-aligned questions! Pick from these:)*
1. *"For the features your team shipped in the last month, what was one surprise you saw in PostHog or session replays that made you change the flow?"*
2. *"Right now, where do Sure's users get stuck most often after they first see their credit or debt numbers—and what would you want an intern to tackle in their first 30 days?"*
3. *"How does your team balance shipping fast with AI tools while keeping financial calculations and user trust airtight?"*

---

## 9. Final 5-Minute Checklist Before Joining the Call

1. **Have the app running locally** (`npm run dev` → `http://localhost:3000`) or open in a clean browser tab ready to screen-share.
2. **Keep one tab on the Landing screen** so you can click **"Explore demo profile (Rohan)"** live during the 3-minute demo.
3. **Remember the 3 golden rules of your pitch:**
   - Lead with the **user problem** (why passive score gauges fail).
   - Emphasise **credit report follow-through** (behaviour vs. report errors + 30-day verification).
   - Speak like a **Product Engineer** (mention metrics, drop-off risk, A/B test, privacy boundaries, and honest MVP limitations).

*You have a working, tested, domain-accurate product and clear opinions on why it exists. Breathe, keep your demo crisp, and walk Jainam through Rohan's story like you're showing it to a friend. Good luck!*
