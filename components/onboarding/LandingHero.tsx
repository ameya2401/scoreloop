"use client";

import Image from "next/image";
import { useState } from "react";
import {
  calculateUtilisationSummary,
  formatInr,
} from "@/lib/credit/calculations";

interface LandingHeroProps {
  hasSavedProfile: boolean;
  onStartPlan: () => void;
  onStartPlanWithCardNumbers: (limitInr: number, balanceInr: number) => void;
  onExploreDemo: () => void;
  onResumeSaved: () => void;
}

export function LandingHero({
  hasSavedProfile,
  onStartPlan,
  onStartPlanWithCardNumbers,
  onExploreDemo,
  onResumeSaved,
}: LandingHeroProps) {
  const [quickLimitText, setQuickLimitText] = useState("");
  const [quickBalanceText, setQuickBalanceText] = useState("");

  const trimmedLimit = quickLimitText.trim();
  const trimmedBalance = quickBalanceText.trim();
  const parsedLimit = Number(trimmedLimit);
  const parsedBalance = Number(trimmedBalance);
  const hasQuickInput =
    trimmedLimit !== "" &&
    trimmedBalance !== "" &&
    Number.isFinite(parsedLimit) &&
    Number.isFinite(parsedBalance) &&
    parsedLimit >= 0 &&
    parsedBalance >= 0;

  const quickSummary = hasQuickInput
    ? calculateUtilisationSummary(parsedBalance, parsedLimit, 30)
    : null;
  return (
    <div className="space-y-12">
      <section className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-12 w-40 overflow-hidden rounded-xl border border-black/10">
            <Image
              src="/images/scoreloop-wordmark.jpeg"
              alt="ScoreLoop"
              width={320}
              height={320}
              priority
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#ECFCCB] px-3 py-1 text-xs font-medium text-[#1A2E05]">
            Credit-improvement action workspace for India
          </div>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl sm:leading-[1.08]">
          Don&apos;t just check your score. Fix what is holding it back.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[#615D59] sm:text-lg">
          Most credit dashboards stop at a number and generic tips. ScoreLoop
          looks at your approximate card balances, payment habits, and report
          discrepancies to tell you what to change yourself, what to verify with
          your lender or bureau, and what to tackle first.
        </p>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={onStartPlan}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
          >
            Build my credit action plan
          </button>

          <button
            type="button"
            onClick={onExploreDemo}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
          >
            Explore demo profile (Rohan)
          </button>

          {hasSavedProfile && (
            <button
              type="button"
              onClick={onResumeSaved}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-sm font-medium text-[#0075DE] underline underline-offset-4 hover:text-[#005BAB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Return to saved diagnosis
            </button>
          )}
        </div>
      </section>

      {/* Quick 2-field utilisation hook */}
      <section
        aria-label="Quick credit utilisation check"
        className="rounded-xl border border-black/10 bg-[#F9F9F8] p-6 space-y-4"
      >
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            Instant 10-second check
          </p>
          <h2 className="text-base font-semibold text-black">
            Check your card utilisation &amp; 30% paydown target right here
          </h2>
          <p className="text-xs leading-relaxed text-[#615D59]">
            Enter approximate figures to preview your paydown target before
            starting the 3-step action plan.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quick-card-limit"
              className="block text-xs font-medium text-black"
            >
              Quick check: card limit (₹)
            </label>
            <input
              id="quick-card-limit"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="e.g. 50000"
              value={quickLimitText}
              onChange={(e) => setQuickLimitText(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="quick-card-balance"
              className="block text-xs font-medium text-black"
            >
              Quick check: current balance (₹)
            </label>
            <input
              id="quick-card-balance"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="e.g. 42500"
              value={quickBalanceText}
              onChange={(e) => setQuickBalanceText(e.target.value)}
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>
        </div>

        {quickSummary && (
          <div className="flex flex-col gap-3 rounded-lg border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              {quickSummary.percent !== null ? (
                <>
                  <p className="text-sm font-semibold text-black tabular-nums">
                    Current utilisation: {quickSummary.percent}%
                    {quickSummary.isOverLimit ? " (over limit)" : ""}
                  </p>
                  <p className="text-xs text-[#615D59] tabular-nums">
                    {quickSummary.paydownNeededInr > 0
                      ? `To reach a 30% planning target (${formatInr(quickSummary.targetBalanceInr)}), paydown needed: ${formatInr(quickSummary.paydownNeededInr)}.`
                      : `Your balance is already within a 30% planning target (${formatInr(quickSummary.targetBalanceInr)}).`}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#615D59]">
                  With a ₹0 card limit, revolving utilisation does not apply—you
                  can still build a full action plan for payment habits and
                  report checks.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onStartPlanWithCardNumbers(
                  Math.round(parsedLimit),
                  Math.round(parsedBalance),
                )
              }
              className="min-h-[44px] shrink-0 rounded-lg bg-black px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Use these numbers in my plan
            </button>
          </div>
        )}
      </section>

      <section
        aria-label="How ScoreLoop separates issues"
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            A. Financial behaviour you control
          </p>
          <h2 className="mt-2 text-lg font-semibold text-black">
            Card balances, due dates, and credit applications
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#615D59]">
            See your exact credit card utilisation, test your own repayment
            target in rupees, and spot payment-management risks without being
            pushed to borrow more money.
          </p>
        </div>

        <div className="rounded-xl border border-black/10 bg-[#F9F9F8] p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            B. Report accuracy you can verify
          </p>
          <h2 className="mt-2 text-lg font-semibold text-black">
            Paid-off loans still marked active or unfamiliar entries
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#615D59]">
            Spot potential discrepancies in your Credit Information Report, see
            which closure or payment documents to check, and follow a clear
            verification path.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-black/10 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-black">
              Built for privacy from the first question
            </h2>
            <p className="text-sm leading-relaxed text-[#615D59]">
              Approximate figures are enough. ScoreLoop never asks for your PAN,
              Aadhaar, bank login credentials, credit card numbers, loan account
              numbers, or bureau PDF uploads. Everything runs locally in your
              browser using transparent rules.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-md border border-black/10 bg-[#F6F5F4] px-3 py-1.5 text-xs font-medium text-[#615D59]">
            Zero AI guesswork · Zero backend DB
          </span>
        </div>
      </section>
    </div>
  );
}
