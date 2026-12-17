"use client";

import {
  calculateDaysElapsed,
  getNextRbiReportingReferenceDates,
} from "@/lib/credit/calculations";
import type { DisputeRecord, DisputeStatus } from "@/lib/types";

interface DisputeTrackerProps {
  dispute: DisputeRecord;
  onUpdateDispute: (patch: Partial<DisputeRecord>) => void;
}

const DISPUTE_STATUS_OPTIONS: Array<{ value: DisputeStatus; label: string }> = [
  { value: "not_started", label: "Not started" },
  { value: "evidence_gathered", label: "Evidence gathered" },
  { value: "submitted", label: "Submitted to lender / bureau" },
  { value: "under_review", label: "Under review" },
  { value: "resolved", label: "Resolved (verified)" },
  { value: "unable_to_resolve", label: "Unable to resolve" },
];

export function DisputeTracker({
  dispute,
  onUpdateDispute,
}: DisputeTrackerProps) {
  const daysElapsed = dispute.submissionDate
    ? calculateDaysElapsed(dispute.submissionDate)
    : null;

  const rbiDates = getNextRbiReportingReferenceDates(
    new Date().toISOString().slice(0, 10),
    4,
  );

  return (
    <section
      aria-label="Dispute and RBI reporting timeline"
      className="rounded-xl border border-black/10 bg-white p-6 space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
          Follow-through timeline
        </p>
        <h2 className="text-lg font-semibold text-black">
          Dispute tracking &amp; RBI reporting reference dates
        </h2>
        <p className="text-sm text-[#615D59]">
          ScoreLoop cannot fetch internal status updates from banks or bureaus.
          Record your submission and review dates manually here.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="tracker-status"
            className="block text-xs font-medium text-black"
          >
            Current dispute status
          </label>
          <select
            id="tracker-status"
            value={dispute.status}
            onChange={(e) =>
              onUpdateDispute({ status: e.target.value as DisputeStatus })
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          >
            {DISPUTE_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tracker-submission-date"
            className="block text-xs font-medium text-black"
          >
            Date initiated (submitted)
          </label>
          <input
            id="tracker-submission-date"
            type="date"
            value={dispute.submissionDate ?? ""}
            onChange={(e) =>
              onUpdateDispute({ submissionDate: e.target.value })
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
          <p className="text-xs font-medium text-[#615D59]">Days elapsed</p>
          <p className="mt-1 text-xl font-semibold text-black tabular-nums">
            {daysElapsed !== null ? `${daysElapsed} days` : "Not initiated"}
          </p>
          {dispute.regulatoryCheckpointDate && (
            <p className="mt-0.5 text-xs text-[#615D59] tabular-nums">
              30-day checkpoint: {dispute.regulatoryCheckpointDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="tracker-followup-date"
            className="block text-xs font-medium text-black"
          >
            Next follow-up date
          </label>
          <input
            id="tracker-followup-date"
            type="date"
            value={dispute.followUpDate ?? ""}
            onChange={(e) => onUpdateDispute({ followUpDate: e.target.value })}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <div>
          <label
            htmlFor="tracker-last-review-date"
            className="block text-xs font-medium text-black"
          >
            Last report review date
          </label>
          <input
            id="tracker-last-review-date"
            type="date"
            value={dispute.lastReportReviewDate ?? ""}
            onChange={(e) =>
              onUpdateDispute({ lastReportReviewDate: e.target.value })
            }
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <div>
          <label
            htmlFor="tracker-notes"
            className="block text-xs font-medium text-black"
          >
            Non-PII follow-up notes (optional)
          </label>
          <input
            id="tracker-notes"
            type="text"
            placeholder="e.g. Submitted online via myCIBIL portal"
            value={dispute.notes ?? ""}
            onChange={(e) => onUpdateDispute({ notes: e.target.value })}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>
      </div>

      {/* RBI Reference Dates & 30-day Framework */}
      <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-4 space-y-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-black">
            RBI reporting reference dates (effective July 1, 2026) &amp; 30-day
            dispute framework
          </h3>
          <p className="text-xs leading-relaxed text-[#615D59]">
            Under the RBI Credit Information Companies Amendment Directions,
            2025 (effective July 1, 2026), credit institutions report against
            reference dates of the <strong>9th, 16th, 23rd, and last day</strong>{" "}
            of each month. These are institutional reporting reference dates,
            not guaranteed dates on which an individual user&apos;s report or
            credit score will update.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {rbiDates.map((item) => (
            <div
              key={item.date}
              className="rounded-lg border border-black/10 bg-white px-3 py-2.5"
            >
              <p className="text-xs font-semibold text-black tabular-nums">
                {item.date}
              </p>
              <p className="text-[11px] text-[#615D59]">
                {item.cycleLabel} · {item.submissionType}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs leading-relaxed text-[#615D59]">
          Credit-report disputes operate under an overall{" "}
          <strong>30-calendar-day</strong> resolution framework. ScoreLoop does
          not promise that a dispute will be accepted, cannot predict score
          changes, and does not calculate compensation eligibility.{" "}
          <a
            href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13189"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0075DE] underline underline-offset-2 hover:text-[#005BAB]"
          >
            Read official RBI 2025 notification
          </a>
        </p>
      </div>
    </section>
  );
}
