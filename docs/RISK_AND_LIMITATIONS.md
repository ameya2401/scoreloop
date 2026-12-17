# Risk and Limitations

ScoreLoop is a focused decision-support and follow-through prototype. Users and reviewers must understand its boundaries:

1. **No Live Credit Bureau Connection:** ScoreLoop does not connect to TransUnion CIBIL, Experian, Equifax, CRIF High Mark, or any bank or Account Aggregator. It cannot pull or verify real account records.
2. **Self-Reported Approximate Inputs:** Diagnosis accuracy depends entirely on what the user enters. If a user misreads their Credit Information Report (CIR), ScoreLoop cannot independently detect the mistake.
3. **No Guaranteed Score Improvement:** Paying down balances or correcting an error removes negative signals or inaccuracies, but no tool can guarantee a specific score increase or timeline.
4. **No Score Prediction Engine:** ScoreLoop never estimates "+X points" or simulates proprietary bureau scoring algorithms. CIBIL scoring weights are proprietary and not published.
5. **Report Discrepancies Require User Verification:** Disputing an entry in ScoreLoop only drafts the message and tracks dates. Submitting a dispute does not mean the bureau or lender has accepted or corrected it; only checking a subsequent credit report confirms whether an issue is `corrected`, `unchanged`, or `rejected`.
6. **Not Official Dispute or Legal Advice:** ScoreLoop does not replace official bureau dispute portals (such as myCIBIL), lender grievance redressal officers, or the RBI Integrated Ombudsman Scheme. It does not give legal guarantees or calculate statutory compensation eligibility.
7. **Regulatory Timeline Context:** While RBI directions establish a 30-calendar-day dispute resolution framework and reporting reference dates (9th, 16th, 23rd, and month-end effective July 1, 2026), individual lender response times and bureau refresh cycles can vary.
8. **Browser Persistence Limits:** Data stored in `localStorage` is unencrypted, stays on one browser on one device, and is lost if browser storage is cleared.
