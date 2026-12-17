# Demo Script (3-Minute Walkthrough)

**Target duration:** 3 minutes  
**Profile used:** Pre-loaded synthetic demo profile ("Rohan", fictional data)

---

## 0:00 to 0:30: Problem & Positioning
- Open ScoreLoop and point out the positioning: *"Don't just check your score. Fix what is holding it back."*
- Highlight the upfront transparency notice: ScoreLoop runs locally in the browser, asks for zero sensitive IDs (no PAN, Aadhaar, card numbers, or bank logins), and does not connect to live credit bureaus.
- Click **"Load Demo Profile (Rohan)"** (clearly labelled as fictional).

## 0:30 to 1:15: Diagnosis (Separating Behaviour from Report Errors)
- Walk through Rohan's inputs: score `682`, ₹50,000 card limit, ₹42,500 card balance (`85%` utilisation), and a fully repaid personal loan still reported active with `₹8,000` outstanding.
- Show the Diagnosis output:
  - Toggle/show how the deterministic TypeScript rules engine separates **Report Accuracy** (Priority 1: Paid loan still showing ₹8,000 outstanding) from **Behavioural** (Priority 2: 85% card utilisation).
  - Point out that every finding cites exact evidence from Rohan's inputs and avoids fake score-point predictions.

## 1:15 to 2:15: Action Centre (Execution Tools)
- **Dispute Helper:** Open the Personal Loan discrepancy action. Show the exact report field to inspect, the tailored evidence checklist (NOC / closure letter, final payment proof), and the plain-language dispute draft with non-PII placeholders. Click **Copy Message**.
- **Utilisation Planner:** Open the card utilisation planner. Show current `85%` utilisation and the adjustable `30%` planning target (explicitly labelled as a planning target, not an official CIBIL cutoff), showing `₹27,500` paydown needed to reach `₹15,000`, along with the reminder not to borrow or skip essentials.

## 2:15 to 3:00: Progress Tracker & Credit Report Follow-Through
- Switch to the **Progress Tracker**.
- Mark the utilisation planning action complete, set the dispute status to `submitted` with today's date, and highlight two key dates:
  1. The **30-calendar-day resolution checkpoint** under RBI/CIBIL dispute rules.
  2. The upcoming **RBI reporting reference dates** (9th, 16th, 23rd, month-end, effective July 1, 2026 framework), noted as institutional submission dates rather than guaranteed personal score-update dates.
- Explain that submitting a dispute is not the end: show the **Report Rechecked** verification step (`corrected`, `unchanged`, or `rejected`), refresh the browser to confirm `localStorage` persistence, and conclude with **Reset Data**.
