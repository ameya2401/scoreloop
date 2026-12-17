"use client";

import { useState } from "react";
import { getActionStatusMeta } from "@/components/action-centre/ActionCentreView";
import { DisputeTracker } from "@/components/progress/DisputeTracker";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";
import { ReportRecheckPanel } from "@/components/progress/ReportRecheckPanel";
import type { ReportRecheckSubmission } from "@/hooks/use-scoreloop";
import type {
  ActionStatus,
  ActionStatusEntry,
  CreditProfile,
  DiagnosisResult,
  DisputeRecord,
  ReportRecheckRecord,
} from "@/lib/types";

interface ProgressViewProps {
  profile: CreditProfile;
  diagnosis: DiagnosisResult;
  actionStatuses: Record<string, ActionStatusEntry>;
  dispute: DisputeRecord;
  recheck: ReportRecheckRecord;
  onUpdateActionStatus: (recommendationId: string, status: ActionStatus) => void;
  onUpdateDispute: (patch: Partial<DisputeRecord>) => void;
  onRecordRecheck: (submission: ReportRecheckSubmission) => void;
  onGoToActionCentre: () => void;
  onResetWorkspace: () => void;
}

export function ProgressView({
  profile,
  diagnosis,
  actionStatuses,
  dispute,
  recheck,
  onUpdateDispute,
  onRecordRecheck,
  onGoToActionCentre,
  onResetWorkspace,
}: ProgressViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            Module D · Progress Tracker
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            Follow-through &amp; report verification
          </h1>
          <p className="mt-1 text-sm text-[#615D59]">
            Track completed actions, dispute timelines, and report recheck
            outcomes for{" "}
            <span className="font-medium text-black">{profile.label}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToActionCentre}
          className="min-h-[44px] shrink-0 rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
        >
          Back to Action Centre
        </button>
      </section>

      {/* 1. Compact Progress Dashboard */}
      <ProgressDashboard
        recommendations={diagnosis.recommendations}
        actionStatuses={actionStatuses}
        dispute={dispute}
        recheck={recheck}
      />

      {/* 2. Quick Status Summary of Actions */}
      {diagnosis.recommendations.length > 0 && (
        <section
          aria-label="Action completion summary"
          className="rounded-xl border border-black/10 bg-white p-6 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-black">
              Action statuses
            </h2>
            <button
              type="button"
              onClick={onGoToActionCentre}
              className="text-xs font-medium text-[#0075DE] hover:underline"
            >
              Edit in Action Centre
            </button>
          </div>
          <ul className="divide-y divide-black/10">
            {diagnosis.recommendations.map((rec) => {
              const status = actionStatuses[rec.id]?.status ?? "not_started";
              const meta = getActionStatusMeta(status);
              return (
                <li
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <span className="font-medium text-black">
                    #{rec.priority} · {rec.title}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeStyle}`}
                  >
                    {meta.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Dispute & RBI Reporting Timeline */}
      <DisputeTracker dispute={dispute} onUpdateDispute={onUpdateDispute} />

      {/* 4. Report Re-check Verification */}
      <ReportRecheckPanel
        profile={profile}
        recheck={recheck}
        onRecordRecheck={onRecordRecheck}
      />

      {/* 5. Local Data Reset */}
      <section className="rounded-xl border border-black/10 bg-[#F6F5F4] p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-black">
              Clear all local data
            </h2>
            <p className="text-xs leading-relaxed text-[#615D59]">
              Removes your profile, action statuses, dispute drafts, and report
              recheck records from this browser&apos;s localStorage.
            </p>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[44px] shrink-0 rounded-lg border border-black/20 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Clear local data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onResetWorkspace();
                }}
                className="min-h-[44px] rounded-lg bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Yes, clear all data
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium text-[#615D59] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
