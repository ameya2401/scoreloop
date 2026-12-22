"use client";

import { DiscrepancyAssistant } from "@/components/action-centre/DiscrepancyAssistant";
import { UtilisationPlanner } from "@/components/action-centre/UtilisationPlanner";
import type {
  ActionStatus,
  ActionStatusEntry,
  CreditProfile,
  DiagnosisResult,
  DisputeRecord,
} from "@/lib/types";

interface ActionCentreViewProps {
  profile: CreditProfile;
  diagnosis: DiagnosisResult;
  targetUtilisationPercent: number;
  statementDayOfMonth?: number;
  monthlyPaydownBudgetInr?: number;
  actionStatuses: Record<string, ActionStatusEntry>;
  dispute: DisputeRecord;
  onChangeTargetUtilisation: (percent: number) => void;
  onChangeStatementDayOfMonth: (day: number | undefined) => void;
  onChangeMonthlyPaydownBudget: (amount: number | undefined) => void;
  onUpdateActionStatus: (recommendationId: string, status: ActionStatus) => void;
  onUpdateDispute: (patch: Partial<DisputeRecord>) => void;
  onToggleEvidence: (itemLabel: string) => void;
  onResetDisputeMessage: () => void;
  onGoToProgress: () => void;
}

export const ACTION_STATUS_OPTIONS: Array<{
  value: ActionStatus;
  label: string;
  badgeStyle: string;
}> = [
  {
    value: "not_started",
    label: "Not started",
    badgeStyle: "border-black/15 bg-[#F6F5F4] text-[#615D59]",
  },
  {
    value: "in_progress",
    label: "In progress",
    badgeStyle: "border-blue-200 bg-[#E6F3FE] text-[#005BAB]",
  },
  {
    value: "completed",
    label: "Completed",
    badgeStyle: "border-[#65A30D]/40 bg-[#ECFCCB] text-[#1A2E05]",
  },
  {
    value: "verification_needed",
    label: "Verification needed",
    badgeStyle: "border-amber-200 bg-[#FFFBEB] text-[#92400E]",
  },
  {
    value: "resolved",
    label: "Resolved",
    badgeStyle: "border-emerald-200 bg-[#D0F4D8] text-[#166534]",
  },
  {
    value: "unable_to_resolve",
    label: "Unable to resolve",
    badgeStyle: "border-red-200 bg-[#FEF2F2] text-[#991B1B]",
  },
];

export function getActionStatusMeta(status: ActionStatus) {
  return (
    ACTION_STATUS_OPTIONS.find((item) => item.value === status) ??
    ACTION_STATUS_OPTIONS[0]
  );
}

export function ActionCentreView({
  profile,
  diagnosis,
  targetUtilisationPercent,
  statementDayOfMonth,
  monthlyPaydownBudgetInr,
  actionStatuses,
  dispute,
  onChangeTargetUtilisation,
  onChangeStatementDayOfMonth,
  onChangeMonthlyPaydownBudget,
  onUpdateActionStatus,
  onUpdateDispute,
  onToggleEvidence,
  onResetDisputeMessage,
  onGoToProgress,
}: ActionCentreViewProps) {
  const { recommendations, utilisation } = diagnosis;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            Module C · Action Centre
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            Execute your credit action plan
          </h1>
          <p className="mt-1 text-sm text-[#615D59]">
            Update action statuses, model your card paydown target, and prepare
            dispute messages for{" "}
            <span className="font-medium text-black">{profile.label}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToProgress}
          className="min-h-[44px] shrink-0 rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
        >
          View Progress Tracker
        </button>
      </section>

      {/* 1. Recommended Actions with 6 statuses */}
      <section aria-label="Recommended actions list" className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-black">
            Recommended actions ({recommendations.length})
          </h2>
          <p className="text-sm text-[#615D59]">
            Track each item as you work through it. Submitting a dispute moves
            it to verification needed until your next report confirms the update.
          </p>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-[#ECFCCB]/40 p-6 space-y-2">
            <h3 className="text-base font-semibold text-[#1A2E05]">
              No corrective actions required right now
            </h3>
            <p className="text-sm text-[#1A2E05]/90">
              Your profile inputs show no high utilisation, payment risks, or
              report discrepancies. You can still use the utilisation planner or
              discrepancy assistant below if you review your report later.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => {
              const currentStatus: ActionStatus =
                actionStatuses[rec.id]?.status ?? "not_started";
              const statusMeta = getActionStatusMeta(currentStatus);

              return (
                <article
                  key={rec.id}
                  className="rounded-xl border border-black/10 bg-white p-6 space-y-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md border border-black/10 bg-[#F6F5F4] px-2.5 py-0.5 text-xs font-semibold text-black">
                          #{rec.priority} · {rec.priorityLabel}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeStyle}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-black">
                        {rec.title}
                      </h3>
                    </div>

                    <div className="shrink-0">
                      <label
                        htmlFor={`status-${rec.id}`}
                        className="block text-[11px] font-medium uppercase tracking-wide text-[#615D59]"
                      >
                        Update status
                      </label>
                      <select
                        id={`status-${rec.id}`}
                        value={currentStatus}
                        onChange={(e) =>
                          onUpdateActionStatus(
                            rec.id,
                            e.target.value as ActionStatus,
                          )
                        }
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE] sm:w-48"
                      >
                        {ACTION_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
                        What needs attention &amp; why it matters
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-black/90">
                        {rec.whyItMatters}
                      </p>
                    </div>

                    <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
                        Supporting information required
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-black/90">
                        {rec.supportingInformation}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-black/10 bg-white p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
                      What you should do
                    </p>
                    <p className="text-sm font-medium text-black">
                      {rec.recommendedAction}
                    </p>
                    <ol className="space-y-1.5 pt-1 text-sm text-[#615D59]">
                      {rec.steps.map((stepText, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-semibold text-black tabular-nums">
                            {idx + 1}.
                          </span>
                          <span>{stepText}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <p className="rounded-lg bg-[#F6F5F4] px-3.5 py-2.5 text-xs text-[#615D59]">
                    <strong className="font-semibold text-black">
                      When to follow up:
                    </strong>{" "}
                    {rec.suggestedFollowUp}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Interactive Credit Utilisation Planner */}
      <UtilisationPlanner
        utilisation={utilisation}
        targetUtilisationPercent={targetUtilisationPercent}
        statementDayOfMonth={statementDayOfMonth}
        monthlyPaydownBudgetInr={monthlyPaydownBudgetInr}
        onChangeTargetUtilisation={onChangeTargetUtilisation}
        onChangeStatementDayOfMonth={onChangeStatementDayOfMonth}
        onChangeMonthlyPaydownBudget={onChangeMonthlyPaydownBudget}
      />

      {/* 3. Credit Report Discrepancy Assistant & Dispute Generator */}
      <DiscrepancyAssistant
        dispute={dispute}
        onUpdateDispute={onUpdateDispute}
        onToggleEvidence={onToggleEvidence}
        onResetMessage={onResetDisputeMessage}
        onGoToTracker={onGoToProgress}
      />
    </div>
  );
}
