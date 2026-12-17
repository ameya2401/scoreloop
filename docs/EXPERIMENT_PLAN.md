# Experiment Plan

## Experiment Overview

**Title:** Progressive Priority Focus vs. Full Recommendation List  
**Objective:** Determine whether surfacing a single highest-priority next action reduces cognitive overload and increases early action completion compared to showing every finding at equal visual weight.

## Hypothesis

Indian consumers facing multiple credit issues (such as high card utilisation alongside a report discrepancy) feel overwhelmed when presented with a long list of simultaneous tasks. Highlighting **one highest-priority next action first** (Variant B) will increase first-action completion compared to displaying all recommendations together (Variant A).

## Variants

- **Variant A (Control: `A_all_together`):** Displays all diagnosed findings and recommended actions in a single ranked list at equal visual prominence.
- **Variant B (Treatment: `B_top_priority_first`):** Prominently features the #1 ranked next action with a direct CTA into the Action Centre, while placing secondary findings in an expandable "Remaining items to address next" section below.

## Primary Metric

**First-action completion within 7 days:** Share of users who mark at least one recommended action as completed (or mark a dispute as submitted) within 7 days of generating a diagnosis.

## Guardrail Metrics

1. **Secondary Issue Discovery Rate:** Ensure Variant B users with both a report discrepancy and high utilisation still inspect or expand the second issue rather than missing it completely.
2. **Dispute Initiation Rate:** Verify that prioritising one action does not suppress legitimate dispute drafting when a report error exists.
3. **Reset / Abandonment Rate:** Ensure Variant B does not feel restrictive or cause users to reset or leave early.

## MVP Implementation Note

Because the MVP has no backend user database, the workspace persists the active `experimentVariant` (`B_top_priority_first` or `A_all_together`) in `localStorage` with a live toggle in Diagnosis, and emits only `experiment_variant` as a non-PII event property across `profile_started`, `profile_completed`, `demo_profile_loaded`, `plan_generated`, `action_viewed`, `action_completed`, `dispute_started`, and `report_rechecked`.
