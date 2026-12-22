"use client";

import { useState } from "react";
import {
  formatInr,
  MAX_TARGET_UTILISATION_PERCENT,
  MIN_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import type {
  CreditProfile,
  DiagnosisResult,
  ExperimentVariant,
  Recommendation,
} from "@/lib/types";

interface DiagnosisViewProps {
  profile: CreditProfile;
  diagnosis: DiagnosisResult;
  targetUtilisationPercent: number;
  experimentVariant: ExperimentVariant;
  onChangeTargetUtilisation: (percent: number) => void;
  onChangeExperimentVariant: (variant: ExperimentVariant) => void;
  onEditProfile: () => void;
  onStartOwnPlan: () => void;
  onOpenActionCentre: () => void;
  onOpenProgressTracker: () => void;
}

const TARGET_PRESETS = [10, 20, 30, 40, 50];

function SeverityBadge({ severity }: { severity: Recommendation["severity"] }) {
  const styles =
    severity === "high"
      ? "border-red-200 bg-[#FEF2F2] text-[#991B1B]"
      : severity === "medium"
        ? "border-amber-200 bg-[#FFFBEB] text-[#92400E]"
        : "border-black/10 bg-[#F6F5F4] text-[#615D59]";

  const label =
    severity === "high"
      ? "High urgency"
      : severity === "medium"
        ? "Medium urgency"
        : "Low urgency";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {label}
    </span>
  );
}

function CategoryBadge({ category }: { category: Recommendation["category"] }) {
  if (category === "report_accuracy") {
    return (
      <span className="inline-flex items-center rounded-md border border-black/15 bg-white px-2.5 py-0.5 text-xs font-medium text-black">
        Report accuracy
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md border border-black/10 bg-[#F6F5F4] px-2.5 py-0.5 text-xs font-medium text-[#615D59]">
      Financial behaviour
    </span>
  );
}

function RecommendationCard({
  recommendation,
  isTopPriority,
}: {
  recommendation: Recommendation;
  isTopPriority: boolean;
}) {
  return (
    <article
      className={`rounded-xl p-6 transition-colors ${
        isTopPriority
          ? "border-2 border-black bg-[#F9F9F8]"
          : "border border-black/10 bg-white"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
              isTopPriority
                ? "bg-[#ECFCCB] text-[#1A2E05] border border-[#65A30D]/40"
                : "bg-[#F6F5F4] text-black border border-black/10"
            }`}
          >
            #{recommendation.priority} · {recommendation.priorityLabel}
          </span>
          <CategoryBadge category={recommendation.category} />
          <SeverityBadge severity={recommendation.severity} />
        </div>
      </div>

      <h3 className="mt-4 text-xl font-semibold tracking-tight text-black">
        {recommendation.title}
      </h3>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-black/10 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
            Why it matters
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-black/90">
            {recommendation.whyItMatters}
          </p>
        </div>

        <div className="rounded-lg border border-black/10 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
            Based on your input
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-black/90">
            {recommendation.relevantInput}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-black/10 bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
          Recommended action
        </p>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-black">
          {recommendation.recommendedAction}
        </p>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#615D59]">
          Step-by-step instructions
        </p>
        <ol className="mt-2 space-y-2 text-sm leading-relaxed text-black/90">
          {recommendation.steps.map((stepText, idx) => (
            <li key={idx} className="flex gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F6F5F4] text-xs font-semibold text-black tabular-nums">
                {idx + 1}
              </span>
              <span>{stepText}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 flex flex-col gap-1 rounded-lg bg-[#F6F5F4] px-4 py-3 text-xs leading-relaxed text-[#615D59]">
        <span className="font-semibold text-black">Suggested follow-up</span>
        <span>{recommendation.suggestedFollowUp}</span>
      </div>
    </article>
  );
}

export function DiagnosisView({
  profile,
  diagnosis,
  targetUtilisationPercent,
  experimentVariant,
  onChangeTargetUtilisation,
  onChangeExperimentVariant,
  onEditProfile,
  onStartOwnPlan,
  onOpenActionCentre,
  onOpenProgressTracker,
}: DiagnosisViewProps) {
  const [showSecondaryInFocusMode, setShowSecondaryInFocusMode] = useState(true);

  const { utilisation, recommendations, summary } = diagnosis;
  const topRecommendation = summary.topPriorityRecommendation;
  const remainingRecommendations = recommendations.slice(1);

  return (
    <div className="space-y-8">
      {/* Synthetic Demo Banner */}
      {profile.isDemo && (
        <section
          aria-label="Fictional demo profile notice"
          className="flex flex-col gap-3 rounded-xl border border-black/15 bg-[#ECFCCB]/60 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1A2E05]">
              Exploring fictional demo profile: Rohan
            </p>
            <p className="text-xs leading-relaxed text-[#1A2E05]/90">
              These figures (score 682, ₹50,000 card limit, ₹42,500 balance, and
              a repaid ₹8,000 personal loan still marked active) are synthetic
              and do not belong to a real individual.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartOwnPlan}
            className="min-h-[44px] shrink-0 rounded-lg bg-black px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
          >
            Enter your own profile
          </button>
        </section>
      )}

      {/* Profile Summary Header */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
              Credit Diagnosis
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              {profile.label}
            </h1>
          </div>

          <button
            type="button"
            onClick={onEditProfile}
            className="min-h-[44px] rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
          >
            Update inputs
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-4">
            <p className="text-xs font-medium text-[#615D59]">Credit score</p>
            <p className="mt-1 text-2xl font-semibold text-black tabular-nums">
              {profile.creditScore !== undefined
                ? profile.creditScore
                : "Not entered"}
            </p>
            <p className="mt-1 text-xs text-[#615D59]">
              Context only (no point predictions)
            </p>
          </div>

          <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-4">
            <p className="text-xs font-medium text-[#615D59]">
              Card utilisation
            </p>
            <p className="mt-1 text-2xl font-semibold text-black tabular-nums">
              {utilisation.percent !== null ? `${utilisation.percent}%` : "N/A"}
            </p>
            <p className="mt-1 text-xs text-[#615D59] tabular-nums">
              {utilisation.creditLimitInr > 0
                ? `${formatInr(utilisation.currentBalanceInr)} of ${formatInr(utilisation.creditLimitInr)}`
                : "No active card limit entered"}
            </p>
          </div>

          <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-4">
            <p className="text-xs font-medium text-[#615D59]">
              Issues detected
            </p>
            <p className="mt-1 text-2xl font-semibold text-black tabular-nums">
              {summary.totalIssues}
            </p>
            <p className="mt-1 text-xs text-[#615D59]">
              {summary.accuracyIssuesCount} report accuracy ·{" "}
              {summary.behaviouralIssuesCount} behavioural
            </p>
          </div>

          <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-4">
            <p className="text-xs font-medium text-[#615D59]">
              Top priority focus
            </p>
            <p className="mt-1 text-sm font-semibold text-black leading-snug">
              {topRecommendation
                ? topRecommendation.priorityLabel
                : "No urgent issues"}
            </p>
            <p className="mt-1 text-xs text-[#615D59]">
              {profile.recentEnquiriesCount} recent enquiries (6m)
            </p>
          </div>
        </div>
      </section>

      {/* Utilisation Target Calculator */}
      {utilisation.creditLimitInr > 0 && (
        <section
          aria-label="Credit utilisation target planner"
          className="rounded-xl border border-black/10 bg-white p-6 space-y-5"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-black">
                Credit utilisation planner
              </h2>
              <p className="mt-0.5 text-sm text-[#615D59]">
                Formula: {formatInr(utilisation.currentBalanceInr)} /{" "}
                {formatInr(utilisation.creditLimitInr)} × 100 ={" "}
                <span className="font-semibold text-black tabular-nums">
                  {utilisation.percent}%
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TARGET_PRESETS.map((preset) => {
                const active = targetUtilisationPercent === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeTargetUtilisation(preset)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE] ${
                      active
                        ? "bg-black text-white"
                        : "border border-black/15 bg-white text-black hover:bg-[#F6F5F4]"
                    }`}
                  >
                    {preset}%
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 rounded-lg border border-black/10 bg-[#F9F9F8] p-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="targetUtilisationSlider"
                className="block text-xs font-medium text-[#615D59]"
              >
                Adjust planning target ({targetUtilisationPercent}%)
              </label>
              <input
                id="targetUtilisationSlider"
                type="range"
                min={MIN_TARGET_UTILISATION_PERCENT}
                max={MAX_TARGET_UTILISATION_PERCENT}
                step={1}
                value={targetUtilisationPercent}
                onChange={(e) =>
                  onChangeTargetUtilisation(Number(e.target.value))
                }
                className="mt-2 w-full accent-black cursor-pointer"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#615D59] tabular-nums">
                <span>{MIN_TARGET_UTILISATION_PERCENT}%</span>
                <span>{MAX_TARGET_UTILISATION_PERCENT}%</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#615D59]">
                Target card balance ({targetUtilisationPercent}%)
              </p>
              <p className="mt-1 text-xl font-semibold text-black tabular-nums">
                {formatInr(utilisation.targetBalanceInr)}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#615D59]">
                Balance reduction to meet target
              </p>
              <p className="mt-1 text-xl font-semibold text-black tabular-nums">
                {utilisation.paydownNeededInr > 0
                  ? formatInr(utilisation.paydownNeededInr)
                  : "₹0 (already met)"}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#615D59]">
            <strong className="font-medium text-black">
              Planning preference only:
            </strong>{" "}
            {targetUtilisationPercent}% (including 30%) is a user-adjustable
            planning target, not an official CIBIL cutoff or guaranteed score
            threshold. Never borrow money, apply for new credit, or skip
            essential living expenses to reduce utilisation.
          </p>
        </section>
      )}

      {/* Prioritised Recommendations Section */}
      <section aria-label="Prioritised action recommendations" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-black">
              Prioritised action plan
            </h2>
            <p className="text-sm text-[#615D59]">
              Ordered by report-accuracy verification urgency, active payment
              risks, card utilisation, and enquiry review.
            </p>
          </div>

          {recommendations.length > 1 && (
            <div
              role="group"
              aria-label="Priority display mode"
              className="inline-flex rounded-lg border border-black/15 bg-[#F6F5F4] p-1"
            >
              <button
                type="button"
                onClick={() => onChangeExperimentVariant("B_top_priority_first")}
                aria-pressed={experimentVariant === "B_top_priority_first"}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  experimentVariant === "B_top_priority_first"
                    ? "bg-white text-black shadow-xs"
                    : "text-[#615D59] hover:text-black"
                }`}
              >
                Top priority first
              </button>
              <button
                type="button"
                onClick={() => onChangeExperimentVariant("A_all_together")}
                aria-pressed={experimentVariant === "A_all_together"}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  experimentVariant === "A_all_together"
                    ? "bg-white text-black shadow-xs"
                    : "text-[#615D59] hover:text-black"
                }`}
              >
                Show all together
              </button>
            </div>
          )}
        </div>

        {recommendations.length === 0 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-black/10 bg-[#ECFCCB]/40 p-6 space-y-2">
              <h3 className="text-base font-semibold text-[#1A2E05]">
                No immediate issues detected from your inputs
              </h3>
              <p className="text-sm leading-relaxed text-[#1A2E05]/90">
                {utilisation.creditLimitInr === 0
                  ? "You entered a ₹0 credit card limit, your payments are on time, enquiries are low, and no report discrepancies were flagged."
                  : "Your reported card utilisation is at or below 30%, payments are on time, enquiries are low, and no report discrepancies were flagged."}
              </p>
            </div>

            <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-6 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
                {utilisation.creditLimitInr === 0
                  ? "New-to-credit & non-card building guide"
                  : "Credit hygiene & preservation guide"}
              </p>
              <h4 className="text-base font-semibold text-black">
                {utilisation.creditLimitInr === 0
                  ? "How people build or maintain credit without unsecured card debt"
                  : "How to keep your credit profile steady"}
              </h4>
              <ul className="space-y-2 text-sm leading-relaxed text-[#615D59]">
                {utilisation.creditLimitInr === 0 ? (
                  <>
                    <li>
                      • <strong className="font-medium text-black">Focus on clean active obligations:</strong> If you have an existing loan EMI, paying every due date on time builds consistent DPD (&ldquo;000&rdquo;) history.
                    </li>
                    <li>
                      • <strong className="font-medium text-black">If you have thin/no credit history:</strong> Consumers who want to establish a credit file often start cautiously—only if affordable—with a small secured FD-backed card repaid in full each month, rather than applying across multiple unsecured lenders.
                    </li>
                    <li>
                      • <strong className="font-medium text-black">Check your report periodically:</strong> Even without cards, check your CIR occasionally to ensure no unrecognised BNPL loans or enquiries appear.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      • <strong className="font-medium text-black">Pay ahead of statement generation:</strong> If you spend more in a given month, paying down before the statement generates keeps your reported balance low.
                    </li>
                    <li>
                      • <strong className="font-medium text-black">Protect your oldest clean accounts:</strong> Think twice before closing your oldest no-fee credit card, as it contributes to credit history age and total available limit.
                    </li>
                    <li>
                      • <strong className="font-medium text-black">Space out new applications:</strong> Avoid parallel loan or card enquiries unless genuinely needed.
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {topRecommendation && (
              <RecommendationCard
                recommendation={topRecommendation}
                isTopPriority={true}
              />
            )}

            {remainingRecommendations.length > 0 &&
              experimentVariant === "B_top_priority_first" && (
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSecondaryInFocusMode((prev) => !prev)}
                    aria-expanded={showSecondaryInFocusMode}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-black/15 bg-[#F9F9F8] px-4 py-2 text-sm font-medium text-black hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                  >
                    <span>
                      {showSecondaryInFocusMode ? "Hide" : "Show"} remaining{" "}
                      {remainingRecommendations.length}{" "}
                      {remainingRecommendations.length === 1
                        ? "finding"
                        : "findings"}
                    </span>
                  </button>

                  {showSecondaryInFocusMode && (
                    <div className="space-y-4">
                      {remainingRecommendations.map((rec) => (
                        <RecommendationCard
                          key={rec.id}
                          recommendation={rec}
                          isTopPriority={false}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

            {remainingRecommendations.length > 0 &&
              experimentVariant === "A_all_together" && (
                <div className="space-y-4">
                  {remainingRecommendations.map((rec) => (
                    <RecommendationCard
                      key={rec.id}
                      recommendation={rec}
                      isTopPriority={false}
                    />
                  ))}
                </div>
              )}
          </div>
        )}
      </section>

      {/* Direct Path to Action Centre & Progress Tracker */}
      <section className="rounded-xl border border-black/15 bg-[#F6F5F4] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
              Next step
            </p>
            <h2 className="text-lg font-semibold text-black">
              Action Centre &amp; Credit Report Follow-Through
            </h2>
            <p className="text-sm text-[#615D59]">
              Update action statuses, adjust your utilisation plan, draft a
              dispute message, and track your 30-day report recheck.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenActionCentre}
              className="min-h-[44px] rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Open Action Centre
            </button>
            <button
              type="button"
              onClick={onOpenProgressTracker}
              className="min-h-[44px] rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Progress Tracker
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
