# Analytics Plan

## Objective

Measure whether users move beyond checking a credit score to completing concrete improvement actions and verifying report updates, without collecting any personal or financial data.

## North-Star Metric

**Verified Action Rate:** Percentage of diagnosed sessions/users who complete at least one recommended action and record a report recheck outcome (`corrected`, `unchanged`, or `rejected`).

## Core Funnel

1. **Profile Entered / Demo Loaded** (`profile_submitted` / `demo_profile_loaded`)
2. **Diagnosis Viewed** (`diagnosis_generated`)
3. **Action Engaged** (`utilisation_target_updated` / `dispute_draft_copied`)
4. **Action Completed** (`action_marked_complete` / `dispute_marked_submitted`)
5. **Follow-Through Verified** (`report_recheck_recorded`)

## Event Taxonomy

| Event Name | Trigger | Allowed Properties (Non-PII Only) |
| :--- | :--- | :--- |
| `demo_profile_loaded` | User loads Rohan's synthetic profile | `experiment_variant` |
| `profile_submitted` | User saves a custom profile | `has_score_provided` (boolean), `discrepancy_category` (enum), `finding_count` (number), `experiment_variant` |
| `diagnosis_generated` | Rules engine completes evaluation | `top_rule_id`, `behavioural_count`, `accuracy_count`, `experiment_variant` |
| `utilisation_target_updated` | User adjusts target utilisation | `target_percent` (number only, never balance or limit) |
| `dispute_draft_copied` | User copies generated dispute message | `discrepancy_category` (enum) |
| `action_marked_complete` | User marks a checklist action done | `action_kind`, `priority_rank` |
| `dispute_status_updated` | User updates dispute lifecycle stage | `dispute_status` |
| `report_recheck_recorded` | User records report recheck outcome | `recheck_outcome` (`corrected` \| `unchanged` \| `rejected`) |
| `workspace_reset` | User clears local workspace data | `had_completed_actions` (boolean) |

## Guardrail Metrics

- **Validation Error Rate:** Frequency of form validation blocks (ensures intake labels remain understandable).
- **Drop-off After Diagnosis:** Percentage of users who view diagnosis but perform zero Action Centre interactions.
- **Premature Resolution Confusion:** Ensure UI does not conflate `dispute_status = submitted` with `recheck_outcome = corrected`.

## Strict Privacy Restrictions

ScoreLoop **MUST NEVER** send any of the following to PostHog or any analytics provider:

- Credit score numbers.
- Credit card limits, balances, or loan amounts.
- Utilisation rupee paydown amounts.
- Free-text user notes or account descriptions.
- Names, email addresses, IP-derived identities, PAN, Aadhaar, or account numbers.

When `NEXT_PUBLIC_POSTHOG_KEY` is not set, `lib/analytics.ts` operates as a silent no-op without throwing errors or making network requests.
