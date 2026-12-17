"use client";

import type {
  ActionStatusEntry,
  DisputeRecord,
  Recommendation,
  ReportRecheckRecord,
} from "@/lib/types";

interface ProgressDashboardProps {
  recommendations: Recommendation[];
  actionStatuses: Record<string, ActionStatusEntry>;
  dispute: DisputeRecord;
  recheck: ReportRecheckRecord;
}

export function ProgressDashboard({
  recommendations,
  actionStatuses,
  dispute,
  recheck,
}: ProgressDashboardProps) {
  const totalActions = recommendations.length;

  let completedActions = 0;
  let pendingActions = 0;

  for (const rec of recommendations) {
    const status = actionStatuses[rec.id]?.status ?? "not_started";
    if (status === "completed" || status === "resolved") {
      completedActions += 1;
    } else {
      pendingActions += 1;
    }
  }

  const disputesTracked =
    dispute.discrepancyType !== "none" &&
    (dispute.status !== "not_started" || Boolean(dispute.submissionDate))
      ? 1
      : 0;

  const reportsRechecked = recheck.recheckCount ?? (recheck.rechecked ? 1 : 0);

  const metrics = [
    { label: "Total recommended actions", value: totalActions },
    { label: "Completed / resolved", value: completedActions },
    { label: "Pending actions", value: pendingActions },
    { label: "Disputes being tracked", value: disputesTracked },
    { label: "Reports rechecked", value: reportsRechecked },
  ];

  return (
    <section
      aria-label="Progress overview"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
    >
      {metrics.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-black/10 bg-[#F9F9F8] p-4"
        >
          <p className="text-xs font-medium text-[#615D59]">{item.label}</p>
          <p className="mt-1.5 text-2xl font-semibold text-black tabular-nums">
            {item.value}
          </p>
        </div>
      ))}
    </section>
  );
}
