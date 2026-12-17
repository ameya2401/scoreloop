"use client";

import Image from "next/image";

interface LandingHeroProps {
  hasSavedProfile: boolean;
  onStartPlan: () => void;
  onExploreDemo: () => void;
  onResumeSaved: () => void;
}

export function LandingHero({
  hasSavedProfile,
  onStartPlan,
  onExploreDemo,
  onResumeSaved,
}: LandingHeroProps) {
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
