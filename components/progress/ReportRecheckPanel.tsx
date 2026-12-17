"use client";

import { useState } from "react";
import type { ReportRecheckSubmission } from "@/hooks/use-scoreloop";
import { formatInr } from "@/lib/credit/calculations";
import type {
  CreditProfile,
  RecheckAnswer,
  RecheckOutcome,
  ReportRecheckRecord,
} from "@/lib/types";

interface ReportRecheckPanelProps {
  profile: CreditProfile;
  recheck: ReportRecheckRecord;
  onRecordRecheck: (submission: ReportRecheckSubmission) => void;
}

function AnswerToggle({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-black">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE] ${
                active
                  ? "bg-black text-white"
                  : "border border-black/15 bg-white text-black hover:bg-[#F6F5F4]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const THREE_WAY: Array<{ value: RecheckAnswer; label: string }> = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not_applicable", label: "Not applicable" },
];

const YES_NO: Array<{ value: "yes" | "no"; label: string }> = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

function deriveOutcomeLabel(outcome: RecheckOutcome): string {
  switch (outcome) {
    case "corrected":
      return "Issue corrected on report";
    case "partially_updated":
      return "Partially updated";
    case "unchanged":
      return "Still unchanged / unresolved";
    case "rejected":
      return "Dispute rejected";
    default:
      return "Pending verification";
  }
}

export function ReportRecheckPanel({
  profile,
  recheck,
  onRecordRecheck,
}: ReportRecheckPanelProps) {
  const [recheckedDate, setRecheckedDate] = useState(
    recheck.recheckedDate ?? new Date().toISOString().slice(0, 10),
  );
  const [accountChanged, setAccountChanged] = useState<RecheckAnswer>(
    recheck.accountChanged ?? "no",
  );
  const [markedClosed, setMarkedClosed] = useState<RecheckAnswer>(
    recheck.markedClosed ?? "no",
  );
  const [outstandingCorrected, setOutstandingCorrected] =
    useState<RecheckAnswer>(recheck.outstandingCorrected ?? "no");
  const [stillUnresolved, setStillUnresolved] = useState<"yes" | "no">(
    recheck.stillUnresolved ?? "no",
  );
  const [disputeRejected, setDisputeRejected] = useState<"yes" | "no">(
    recheck.disputeRejected ?? "no",
  );
  const [summaryNote, setSummaryNote] = useState(recheck.summaryNote ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  const computeOutcome = (): RecheckOutcome => {
    if (disputeRejected === "yes") return "rejected";
    if (stillUnresolved === "yes" && accountChanged === "no") {
      return "unchanged";
    }
    if (
      accountChanged === "yes" &&
      (markedClosed === "yes" || outstandingCorrected === "yes") &&
      stillUnresolved === "no"
    ) {
      return "corrected";
    }
    if (accountChanged === "yes") return "partially_updated";
    return "unchanged";
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const outcome = computeOutcome();
    onRecordRecheck({
      recheckedDate,
      accountChanged,
      markedClosed,
      outstandingCorrected,
      stillUnresolved,
      disputeRejected,
      outcome,
      summaryNote,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <section
      aria-label="Credit report re-check verification"
      className="rounded-xl border border-black/10 bg-white p-6 space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
          Report re-check
        </p>
        <h2 className="text-lg font-semibold text-black">
          Verify your latest credit report
        </h2>
        <p className="text-sm text-[#615D59]">
          Submitting a dispute does not confirm a fix. After checking a fresh
          credit report, record what actually changed. Your original profile
          inputs remain untouched for clear before-and-after comparison.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="max-w-xs">
          <label
            htmlFor="recheck-date"
            className="block text-xs font-medium text-black"
          >
            Date you checked the new report
          </label>
          <input
            id="recheck-date"
            type="date"
            value={recheckedDate}
            onChange={(e) => setRecheckedDate(e.target.value)}
            required
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AnswerToggle
            label="1. Did the reported account change?"
            value={accountChanged}
            options={THREE_WAY}
            onChange={(v) => setAccountChanged(v as RecheckAnswer)}
          />
          <AnswerToggle
            label="2. Is the account now marked closed?"
            value={markedClosed}
            options={THREE_WAY}
            onChange={(v) => setMarkedClosed(v as RecheckAnswer)}
          />
          <AnswerToggle
            label="3. Is the outstanding amount corrected?"
            value={outstandingCorrected}
            options={THREE_WAY}
            onChange={(v) => setOutstandingCorrected(v as RecheckAnswer)}
          />
          <AnswerToggle
            label="4. Is the issue still unresolved?"
            value={stillUnresolved}
            options={YES_NO}
            onChange={(v) => setStillUnresolved(v as "yes" | "no")}
          />
          <AnswerToggle
            label="5. Was the dispute rejected?"
            value={disputeRejected}
            options={YES_NO}
            onChange={(v) => setDisputeRejected(v as "yes" | "no")}
          />
        </div>

        <div>
          <label
            htmlFor="recheck-note"
            className="block text-xs font-medium text-black"
          >
            Summary note from your report review (optional, no PAN/account IDs)
          </label>
          <input
            id="recheck-note"
            type="text"
            placeholder="e.g. Personal loan status now shows Closed with ₹0 balance"
            value={summaryNote}
            onChange={(e) => setSummaryNote(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="min-h-[44px] rounded-lg bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
          >
            Record report check
          </button>

          {savedNotice && (
            <span
              role="status"
              className="rounded-md bg-[#ECFCCB] px-3 py-1.5 text-xs font-medium text-[#1A2E05]"
            >
              Report check recorded
            </span>
          )}
        </div>
      </form>

      {/* Before / After Comparison based strictly on user inputs */}
      {recheck.rechecked && (
        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-black">
              Before / After comparison (based on your inputs)
            </h3>
            <span className="rounded-full border border-black/15 bg-white px-2.5 py-0.5 text-xs font-medium text-black">
              {deriveOutcomeLabel(recheck.outcome)}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-black/10 bg-white p-3.5 text-xs space-y-1">
              <p className="font-semibold uppercase tracking-wide text-[#615D59]">
                Before (original profile entry)
              </p>
              <p className="text-black">
                Discrepancy:{" "}
                <span className="font-medium">
                  {profile.discrepancyType === "none"
                    ? "None flagged"
                    : profile.discrepancyType.replaceAll("_", " ")}
                </span>
              </p>
              {profile.reportedAccount && (
                <>
                  <p className="text-[#615D59]">
                    Account type: {profile.reportedAccount.accountType}
                  </p>
                  <p className="text-[#615D59] tabular-nums">
                    Reported outstanding:{" "}
                    {formatInr(profile.reportedAccount.reportedOutstandingInr)}
                  </p>
                </>
              )}
            </div>

            <div className="rounded-lg border border-black/10 bg-white p-3.5 text-xs space-y-1">
              <p className="font-semibold uppercase tracking-wide text-[#615D59]">
                After (recorded {recheck.recheckedDate})
              </p>
              <p className="text-black">
                Account changed:{" "}
                <span className="font-medium">{recheck.accountChanged}</span>
              </p>
              <p className="text-[#615D59]">
                Marked closed: {recheck.markedClosed} · Balance corrected:{" "}
                {recheck.outstandingCorrected}
              </p>
              <p className="text-[#615D59]">
                Still unresolved: {recheck.stillUnresolved} · Dispute rejected:{" "}
                {recheck.disputeRejected}
              </p>
              {recheck.summaryNote && (
                <p className="pt-1 text-black">Note: {recheck.summaryNote}</p>
              )}
            </div>
          </div>

          {(recheck.outcome === "unchanged" ||
            recheck.outcome === "rejected") && (
            <p className="text-xs leading-relaxed text-[#615D59]">
              If your discrepancy remains unresolved or rejected after 30
              calendar days from submission, review the lender&apos;s written
              explanation and consider escalating to the lender&apos;s Principal
              Nodal Officer or the RBI Integrated Ombudsman channel with your
              supporting documents.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
