# Security and Privacy

## Privacy-by-Design Architecture

ScoreLoop handles sensitive personal finance concepts without collecting sensitive identity credentials or storing user financial data on any server.

### 1. Local-Only Data Storage
- All profile inputs, diagnoses, action checklists, dispute dates, and report recheck records are stored exclusively in the user's browser via `localStorage` (`scoreloop_workspace_v1`).
- **Important disclosure:** Browser `localStorage` is **not encrypted storage**. Anyone with access to the same unlocked browser profile or device can inspect it, and clearing browser site data removes it. Users should avoid using ScoreLoop on shared or public computers, or click **Reset Data** when finished.

### 2. No Backend Financial Collection
- ScoreLoop has no backend database, no server-side session storage, and no API endpoints receiving user credit profiles or balances.
- User profile data is never sent to generative AI APIs or external scoring services.

### 3. Prohibited Data Fields & No Document Uploads
The application intentionally does **not** ask for, upload, or store:
- PAN (Permanent Account Number)
- Aadhaar number
- Bank or netbanking login credentials
- Full credit card numbers
- Loan account numbers
- Official bureau PDFs or closure/statement documents

Input labels remind users to use approximate figures and non-identifying notes, and `lib/dispute-template.ts` uses bracketed placeholders (such as `[YOUR_ACCOUNT_OR_ENQUIRY_REFERENCE_FROM_REPORT]`) for the user to fill in only when submitting through official lender or bureau portals.

### 4. Analytics Data Minimisation
- PostHog analytics (`lib/analytics.ts`) is strictly optional and remains a silent no-op when `NEXT_PUBLIC_POSTHOG_KEY` is unconfigured.
- When enabled, `sanitizeAnalyticsProperties` enforces an explicit allowlist of non-identifying workflow enums (`experiment_variant`, `discrepancy_category`, `action_kind`, `action_status`, `recheck_outcome`, `finding_count`, `is_demo`) and strips any scores, balances, limits, PAN/Aadhaar patterns, names, loan IDs, or dispute message contents.

### 5. Synthetic Demo Data
- The pre-loaded "Rohan" profile is 100% synthetic and clearly badged as fictional demo data in the UI and documentation.
