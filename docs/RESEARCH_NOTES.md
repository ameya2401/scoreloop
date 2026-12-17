# Research Notes

All product explanations, dispute timelines, and financial rules in ScoreLoop are grounded in the official references below.

## 1. Sure Financial Context

- **Company site:** `https://www.sure.financial/`
- **App listing:** `https://play.google.com/store/apps/details?id=com.sure.financial`
- **Role context:** `https://www.sure.financial/careers/product-engineer-intern`

**Key insights:**
- Sure is an Indian consumer fintech focused on debt/liability management, credit monitoring, and helping users act on their credit and loan obligations rather than only viewing a static score.
- The Product Engineer Intern role emphasizes shipping complete end-to-end user experiences in React / Next.js, clear analytics instrumentation (e.g., PostHog), and pragmatic product thinking.
- Visual brand inspiration for ScoreLoop pairs a clean near-white workspace with restrained lime-green accents nodding to Sure's identity while maintaining accessible contrast.

## 2. TransUnion CIBIL Official Guidance

- **CIBIL Score Factors FAQ:** `https://www.cibil.com/faq-brochure`
- **Credit Score and Loan Basics:** `https://www.cibil.com/faq/credit-score-and-loan-basics`
- **CIBIL Dispute Resolution Process:** `https://www.cibil.com/blog/a-guide-to-cibil-dispute-resolution-process`

**Verified facts used in ScoreLoop:**
- CIBIL score range is **300 to 900**, computed from the *Accounts* and *Enquiries* sections of the Credit Information Report (CIR).
- Core factors affecting the score are:
  1. **Payment history** (paying EMIs and card bills on time and in full).
  2. **Credit utilisation** (portion of available revolving credit currently used).
  3. **Credit mix** (balance between secured and unsecured credit).
  4. **Enquiries** (multiple recent hard enquiries can indicate rising credit hunger).
  5. **Length of credit history** (age of credit accounts).
- CIBIL does **not** publish exact percentage weights or a guaranteed utilisation cutoff (such as 30%). Therefore, ScoreLoop treats 30% strictly as an adjustable planning target.
- In the CIBIL dispute flow, the consumer logs into myCIBIL, selects the specific section/field (Personal, Contact, Employment, Account Details, or Enquiry), and submits an online dispute. CIBIL routes the dispute to the Credit Institution (lender) for validation and updates the report only if verified.

## 3. RBI Regulatory Framework (2025 Directions)

- **Reference:** Reserve Bank of India, *Credit Information Companies Amendment Directions, 2025* (`https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13189`)

**Verified regulatory context:**
- **Reporting reference dates (effective July 1, 2026):** Credit Institutions submit credit information against reference dates of the **9th, 16th, 23rd, and the last day of the month** (full monthly submission at month-end, incremental updates on the intermediate reference dates within the prescribed window, subject to applicable reporting requirements).
- **Product rule:** ScoreLoop shows these dates as institutional reporting reference dates, never as a guarantee of when an individual user's credit score will refresh.
- **Dispute resolution window:** Credit-report disputes operate under an overall **30-calendar-day** resolution framework.
- **Conservative scope:** ScoreLoop does not give legal advice, guarantee dispute outcomes, or calculate statutory compensation eligibility.
