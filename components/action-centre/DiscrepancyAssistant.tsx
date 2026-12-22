"use client";

import { useState } from "react";
import {
  CIR_SECTION_GUIDE,
  DISCREPANCY_GUIDANCE,
  generateDisputeMessage,
  getDiscrepancyGuidance,
  OFFICIAL_DISPUTE_PORTALS,
} from "@/lib/dispute-template";
import type { DiscrepancyType, DisputeRecord } from "@/lib/types";

interface DiscrepancyAssistantProps {
  dispute: DisputeRecord;
  onUpdateDispute: (patch: Partial<DisputeRecord>) => void;
  onToggleEvidence: (itemLabel: string) => void;
  onResetMessage: () => void;
  onGoToTracker: () => void;
}

const DISCREPANCY_CATEGORIES: Array<Exclude<DiscrepancyType, "none">> = [
  "paid_loan_showing_active",
  "incorrect_outstanding_balance",
  "incorrect_late_payment",
  "unknown_account",
  "unknown_enquiry",
  "settled_or_written_off",
];

export function DiscrepancyAssistant({
  dispute,
  onUpdateDispute,
  onToggleEvidence,
  onResetMessage,
  onGoToTracker,
}: DiscrepancyAssistantProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const selectedCategory: Exclude<DiscrepancyType, "none"> =
    dispute.discrepancyType === "none"
      ? "paid_loan_showing_active"
      : dispute.discrepancyType;

  const guidance = getDiscrepancyGuidance(selectedCategory);

  const generatedTemplate = generateDisputeMessage({
    discrepancyType: selectedCategory,
    lenderOrBureauName: dispute.lenderOrBureauName,
    accountType: dispute.accountType,
    reportedDiscrepancyText: dispute.reportedDiscrepancyText,
    correctInfoText: dispute.correctInfoText,
    eventDate: dispute.eventDate,
    supportingDocsText: dispute.supportingDocsText,
  });

  const activeMessage =
    dispute.customMessage !== undefined
      ? dispute.customMessage
      : generatedTemplate;

  const handleCopy = async () => {
    setCopyError(null);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeMessage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        setCopyError("Clipboard is unavailable here. Select and copy the message text manually.");
      }
    } catch {
      setCopyError("Could not copy automatically. Select and copy the message text manually.");
    }
  };

  const handleRecordSubmission = (dateValue: string) => {
    onUpdateDispute({
      discrepancyType: selectedCategory,
      submissionDate: dateValue,
      status: dateValue ? "submitted" : "evidence_gathered",
    });
  };

  return (
    <section
      aria-label="Credit report discrepancy assistant"
      className="rounded-xl border border-black/10 bg-white p-6 space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
          Report accuracy follow-through
        </p>
        <h2 className="text-lg font-semibold text-black">
          Credit report discrepancy assistant
        </h2>
        <p className="text-sm text-[#615D59]">
          Check the exact report section, gather supporting records, edit your
          message, and submit it through your lender or bureau&apos;s official
          dispute channel.
        </p>
      </div>

      {/* 1. Category selector */}
      <div className="space-y-2">
        <p
          id="discrepancy-category-label"
          className="block text-xs font-semibold uppercase tracking-wide text-[#615D59]"
        >
          Discrepancy category
        </p>
        <div
          role="group"
          aria-labelledby="discrepancy-category-label"
          className="flex flex-wrap gap-2"
        >
          {DISCREPANCY_CATEGORIES.map((category) => {
            const info = DISCREPANCY_GUIDANCE[category];
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  onUpdateDispute({
                    discrepancyType: category,
                    customMessage: undefined,
                  })
                }
                aria-pressed={active}
                className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE] ${
                  active
                    ? "bg-black text-white"
                    : "border border-black/15 bg-white text-black hover:bg-[#F6F5F4]"
                }`}
              >
                {info.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. What to check + Evidence checklist */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
            What to check on your report
          </p>
          <p className="text-sm font-semibold text-black">
            {guidance.fieldToCheck}
          </p>
          <p className="text-sm leading-relaxed text-[#615D59]">
            {guidance.whatToCheck}
          </p>
        </div>

        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
            Evidence checklist (do not upload documents here)
          </p>
          <ul className="space-y-2">
            {guidance.evidenceChecklist.map((item) => {
              const checked = Boolean(dispute.evidenceChecked[item]);
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-black">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleEvidence(item)}
                      className="mt-1 h-4 w-4 accent-black"
                    />
                    <span className={checked ? "line-through text-[#615D59]" : ""}>
                      {item}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 3. Message placeholders (non-PII) */}
      <div className="space-y-4 rounded-lg border border-black/10 bg-[#F9F9F8] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#615D59]">
          Optional details for dispute draft (leave blank to keep placeholders)
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="dispute-lender-bureau"
              className="block text-xs font-medium text-black"
            >
              Lender or credit bureau name
            </label>
            <input
              id="dispute-lender-bureau"
              type="text"
              placeholder="e.g. TransUnion CIBIL / Lender Grievance Desk"
              value={dispute.lenderOrBureauName}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  lenderOrBureauName: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-account-type"
              className="block text-xs font-medium text-black"
            >
              Account type
            </label>
            <input
              id="dispute-account-type"
              type="text"
              placeholder="e.g. Personal Loan"
              value={dispute.accountType}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  accountType: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-reported-issue"
              className="block text-xs font-medium text-black"
            >
              Reported discrepancy
            </label>
            <input
              id="dispute-reported-issue"
              type="text"
              placeholder="e.g. Still marked active with ₹8,000 balance"
              value={dispute.reportedDiscrepancyText}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  reportedDiscrepancyText: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-correct-info"
              className="block text-xs font-medium text-black"
            >
              Correct information per your records
            </label>
            <input
              id="dispute-correct-info"
              type="text"
              placeholder="e.g. Fully repaid and closed; zero balance owed"
              value={dispute.correctInfoText}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  correctInfoText: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-event-date"
              className="block text-xs font-medium text-black"
            >
              Date of repayment or event
            </label>
            <input
              id="dispute-event-date"
              type="date"
              value={dispute.eventDate}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  eventDate: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="dispute-supporting-docs"
              className="block text-xs font-medium text-black"
            >
              Supporting documentation listed
            </label>
            <input
              id="dispute-supporting-docs"
              type="text"
              placeholder="e.g. Closure letter (NOC), final receipt"
              value={dispute.supportingDocsText}
              onChange={(e) =>
                onUpdateDispute({
                  discrepancyType: selectedCategory,
                  supportingDocsText: e.target.value,
                })
              }
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>
        </div>
      </div>

      {/* 4. Editable message + Copy / Reset */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="dispute-draft-textarea"
            className="text-sm font-semibold text-black"
          >
            Editable dispute message
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] rounded-lg bg-black px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              {copied ? "Copied to clipboard" : "Copy message"}
            </button>
            <button
              type="button"
              onClick={onResetMessage}
              className="min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium text-black hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Reset message
            </button>
          </div>
        </div>

        <textarea
          id="dispute-draft-textarea"
          rows={12}
          value={activeMessage}
          onChange={(e) =>
            onUpdateDispute({
              discrepancyType: selectedCategory,
              customMessage: e.target.value,
            })
          }
          className="w-full rounded-lg border border-black/15 bg-[#F9F9F8] p-4 font-mono text-xs leading-relaxed text-black focus:border-[#0075DE] focus:bg-white focus:outline-2 focus:outline-[#0075DE]"
        />

        {copyError && (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {copyError}
          </p>
        )}

        <div className="rounded-lg border border-black/10 bg-[#F6F5F4] p-3 text-xs leading-relaxed text-[#615D59] space-y-1.5">
          <p>
            <strong className="font-semibold text-black">Official channel:</strong>{" "}
            {guidance.officialChannelNote}
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <a
              href="https://www.cibil.com/blog/a-guide-to-cibil-dispute-resolution-process"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0075DE] underline underline-offset-2 hover:text-[#005BAB]"
            >
              Official CIBIL dispute resolution guide
            </a>
            <a
              href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13189"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0075DE] underline underline-offset-2 hover:text-[#005BAB]"
            >
              RBI CIC Amendment Directions, 2025
            </a>
          </p>

          <details className="pt-1">
            <summary className="cursor-pointer font-semibold text-black hover:text-[#0075DE]">
              Where to check these fields on your report &amp; official bureau portals
            </summary>
            <div className="mt-3 space-y-3 border-t border-black/10 pt-3">
              <div className="grid gap-2 sm:grid-cols-2">
                {CIR_SECTION_GUIDE.map((item) => (
                  <div
                    key={item.section}
                    className="rounded-lg border border-black/10 bg-white p-3 space-y-1"
                  >
                    <p className="text-xs font-semibold text-black">
                      {item.section}
                    </p>
                    <p className="text-[11px] font-medium text-[#005BAB]">
                      {item.whereToLook}
                    </p>
                    <p className="text-xs text-[#615D59]">{item.whatItMeans}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
                {OFFICIAL_DISPUTE_PORTALS.map((portal) => (
                  <a
                    key={portal.name}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#0075DE] underline underline-offset-2 hover:text-[#005BAB]"
                  >
                    {portal.name} ({portal.role})
                  </a>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* 5. Record submission date & create follow-up entry */}
      <div className="flex flex-col gap-4 rounded-lg border border-black/10 bg-[#ECFCCB]/40 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <label
            htmlFor="dispute-submission-date"
            className="block text-sm font-semibold text-[#1A2E05]"
          >
            Record dispute submission date
          </label>
          <p className="text-xs text-[#1A2E05]/85">
            Once you submit via the bureau or lender&apos;s official portal,
            record the date here to start your 30-day follow-up tracker.
          </p>
          <input
            id="dispute-submission-date"
            type="date"
            value={dispute.submissionDate ?? ""}
            onChange={(e) => handleRecordSubmission(e.target.value)}
            className="mt-1 min-h-[44px] rounded-lg border border-black/20 bg-white px-3 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
          />
        </div>

        <button
          type="button"
          onClick={onGoToTracker}
          className="min-h-[44px] shrink-0 rounded-lg border border-black/20 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
        >
          Open follow-up tracker
        </button>
      </div>
    </section>
  );
}
