# Analytics Plan

## Objective

Measure whether users move beyond checking a credit score to completing concrete improvement actions and verifying report updates, without collecting any personal or financial data.

## North-Star Metric

**Verified Action Rate:** Percentage of diagnosed sessions/users who complete at least one recommended action and record a report recheck outcome (`corrected`, `unchanged`, or `rejected`).

## Core Funnel

1. **Onboarding Started** (`profile_started`)
2. **Profile Completed / Demo Loaded** (`profile_completed` / `demo_profile_loaded`)
3. **Action Plan Generated** (`plan_generated`)
4. **Action Centre Viewed** (`action_viewed`)
5. **Action Completed or Dispute Initiated** (`action_completed` / `dispute_started`)
6. **Follow-Through Verified** (`report_rechecked`)

## Event Taxonomy (Implemented in `lib/analytics.ts`)

| Event Name | Trigger | Allowed Properties (Allowlist-Sanitized Only) |
| :--- | :--- | :--- |
| `profile_started` | User opens guided onboarding | `experiment_variant` |
| `profile_completed` | User saves a custom profile | `is_demo` (boolean), `has_score_provided` (boolean), `discrepancy_category` (enum), `experiment_variant` |
| `demo_profile_loaded` | User loads Rohan's synthetic profile | `is_demo` (`true`), `experiment_variant` |
| `plan_generated` | Rules engine completes evaluation | `is_demo`, `finding_count`, `accuracy_count`, `behavioural_count`, `discrepancy_category`, `experiment_variant` |
| `action_viewed` | User opens Action Centre | `experiment_variant` |
| `action_completed` | User marks an action `completed` or `resolved` | `action_kind`, `action_status`, `experiment_variant` |
| `dispute_started` | User sets dispute status to `submitted` or logs submission date | `discrepancy_category`, `dispute_status`, `experiment_variant` |
| `report_rechecked` | User records a report check outcome | `recheck_outcome` (`corrected` \| `partially_updated` \| `unchanged` \| `rejected`), `discrepancy_category`, `experiment_variant` |

## Guardrail Metrics

- **Validation Error Rate:** Frequency of form validation blocks (ensures intake labels remain understandable).
- **Drop-off After Diagnosis:** Percentage of users who view diagnosis but perform zero Action Centre interactions.
- **Premature Resolution Confusion:** Ensure UI does not conflate `dispute_status = submitted` with `recheck_outcome = corrected`.

## Strict Privacy Restrictions

ScoreLoop **MUST NEVER** send any of the following to PostHog or any analytics provider:

- Credit scores, rupee balances, card limits, loan amounts, and dispute message contents.
- Free-text user notes or account descriptions.
- Names, email addresses, IP-derived identities, PAN, Aadhaar, or loan identifiers.

`lib/analytics.ts` enforces a strict property allowlist (`sanitizeAnalyticsProperties`) and rejects PAN/Aadhaar patterns even inside allowed string fields. When `NEXT_PUBLIC_POSTHOG_KEY` is not set, `lib/analytics.ts` operates as a silent no-op without throwing errors or making network requests.
