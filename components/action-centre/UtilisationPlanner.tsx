"use client";

import { useState } from "react";
import { buildCalendarEventIcs } from "@/lib/credit/calendar";
import {
  calculateMonthlyPaydownPlan,
  formatInr,
  getNextStatementReminderDate,
  MAX_TARGET_UTILISATION_PERCENT,
  MIN_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import { downloadIcsFile } from "@/lib/download-ics";
import type { UtilisationSummary } from "@/lib/types";

interface UtilisationPlannerProps {
  utilisation: UtilisationSummary;
  targetUtilisationPercent: number;
  statementDayOfMonth?: number;
  monthlyPaydownBudgetInr?: number;
  onChangeTargetUtilisation: (percent: number) => void;
  onChangeStatementDayOfMonth: (day: number | undefined) => void;
  onChangeMonthlyPaydownBudget: (amount: number | undefined) => void;
}

const TARGET_PRESETS = [10, 20, 30, 40, 50];

export function UtilisationPlanner({
  utilisation,
  targetUtilisationPercent,
  statementDayOfMonth,
  monthlyPaydownBudgetInr,
  onChangeTargetUtilisation,
  onChangeStatementDayOfMonth,
  onChangeMonthlyPaydownBudget,
}: UtilisationPlannerProps) {
  const [calendarDownloadedDate, setCalendarDownloadedDate] = useState<
    string | null
  >(null);

  const statementTiming =
    statementDayOfMonth !== undefined
      ? getNextStatementReminderDate(statementDayOfMonth)
      : null;

  const monthlyPlan =
    monthlyPaydownBudgetInr !== undefined
      ? calculateMonthlyPaydownPlan(
          utilisation.paydownNeededInr,
          monthlyPaydownBudgetInr,
        )
      : null;

  const handleDownloadPaydownIcs = () => {
    if (!statementTiming) return;
    const ics = buildCalendarEventIcs({
      uid: `scoreloop-paydown-${statementTiming.payBeforeDate}`,
      title: "ScoreLoop: Credit card pre-statement paydown check",
      dateIso: statementTiming.payBeforeDate,
      description:
        "Review your credit card balance before your upcoming statement generation date and pay down what is affordable without borrowing or skipping essentials.",
    });
    if (
      ics &&
      downloadIcsFile(
        `scoreloop-statement-paydown-${statementTiming.payBeforeDate}.ics`,
        ics,
      )
    ) {
      setCalendarDownloadedDate(statementTiming.payBeforeDate);
    }
  };

  if (utilisation.creditLimitInr <= 0) {
    return (
      <section
        aria-label="Credit utilisation planner"
        className="rounded-xl border border-black/10 bg-white p-6 space-y-2"
      >
        <h2 className="text-lg font-semibold text-black">
          Credit utilisation planner
        </h2>
        <p className="text-sm text-[#615D59]">
          Your total credit card limit is set to ₹0, so revolving utilisation
          does not apply. You do not need to open a credit card to use
          ScoreLoop.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Credit utilisation planner"
      className="rounded-xl border border-black/10 bg-white p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-black">
            Credit utilisation planner
          </h2>
          <p className="mt-0.5 text-sm text-[#615D59]">
            Adjust your planning target to see the balance reduction required.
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
                {preset}%{preset === 30 ? " (default)" : ""}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
          <p className="text-xs font-medium text-[#615D59]">Current card limit</p>
          <p className="mt-1 text-lg font-semibold text-black tabular-nums">
            {formatInr(utilisation.creditLimitInr)}
          </p>
        </div>

        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
          <p className="text-xs font-medium text-[#615D59]">Current balance</p>
          <p className="mt-1 text-lg font-semibold text-black tabular-nums">
            {formatInr(utilisation.currentBalanceInr)}
          </p>
        </div>

        <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
          <p className="text-xs font-medium text-[#615D59]">
            Current utilisation
          </p>
          <p className="mt-1 text-lg font-semibold text-black tabular-nums">
            {utilisation.percent !== null ? `${utilisation.percent}%` : "N/A"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-black/10 bg-[#F9F9F8] p-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="utilisation-planner-slider"
            className="block text-xs font-medium text-[#615D59]"
          >
            Selected target utilisation ({targetUtilisationPercent}%)
          </label>
          <input
            id="utilisation-planner-slider"
            type="range"
            min={MIN_TARGET_UTILISATION_PERCENT}
            max={MAX_TARGET_UTILISATION_PERCENT}
            step={1}
            value={targetUtilisationPercent}
            onChange={(e) => onChangeTargetUtilisation(Number(e.target.value))}
            className="mt-2 w-full accent-black cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[11px] text-[#615D59] tabular-nums">
            <span>{MIN_TARGET_UTILISATION_PERCENT}%</span>
            <span>{MAX_TARGET_UTILISATION_PERCENT}%</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[#615D59]">
            Target balance ({targetUtilisationPercent}%)
          </p>
          <p className="mt-1 text-xl font-semibold text-black tabular-nums">
            {formatInr(utilisation.targetBalanceInr)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[#615D59]">
            Amount required to reach target
          </p>
          <p className="mt-1 text-xl font-semibold text-black tabular-nums">
            {utilisation.paydownNeededInr > 0
              ? formatInr(utilisation.paydownNeededInr)
              : "₹0 (target already met)"}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-black/10 bg-[#F9F9F8] p-4 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-black">
            Timing &amp; monthly paydown schedule (optional)
          </h3>
          <p className="text-xs leading-relaxed text-[#615D59]">
            Lenders usually report your card balance around your{" "}
            <strong className="font-medium text-black">
              statement generation date
            </strong>
            , not your payment due date. Plan an affordable pre-statement
            paydown split below.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="planner-statement-day"
              className="block text-xs font-medium text-black"
            >
              Statement generation day of month (1–31)
            </label>
            <input
              id="planner-statement-day"
              type="number"
              inputMode="numeric"
              min={1}
              max={31}
              placeholder="e.g. 15"
              value={statementDayOfMonth ?? ""}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (raw === "") {
                  onChangeStatementDayOfMonth(undefined);
                  return;
                }
                const parsed = Number(raw);
                if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 31) {
                  onChangeStatementDayOfMonth(parsed);
                }
              }}
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>

          <div>
            <label
              htmlFor="planner-monthly-budget"
              className="block text-xs font-medium text-black"
            >
              Affordable monthly card paydown surplus (₹)
            </label>
            <input
              id="planner-monthly-budget"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="e.g. 9000"
              value={monthlyPaydownBudgetInr ?? ""}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (raw === "") {
                  onChangeMonthlyPaydownBudget(undefined);
                  return;
                }
                const parsed = Number(raw);
                if (Number.isFinite(parsed) && parsed > 0) {
                  onChangeMonthlyPaydownBudget(Math.round(parsed));
                } else if (parsed === 0) {
                  onChangeMonthlyPaydownBudget(undefined);
                }
              }}
              className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
            />
          </div>
        </div>

        {(statementTiming || monthlyPlan) && (
          <div className="space-y-2.5 rounded-lg border border-black/10 bg-white p-3.5 text-xs leading-relaxed text-[#615D59]">
            {statementTiming && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  <strong className="font-semibold text-black">
                    Pre-statement paydown window:
                  </strong>{" "}
                  Aim to pay down before{" "}
                  <span className="font-semibold text-black tabular-nums">
                    {statementTiming.payBeforeDate}
                  </span>{" "}
                  (2 days ahead of your{" "}
                  <span className="tabular-nums">
                    {statementTiming.nextStatementDate}
                  </span>{" "}
                  statement date).
                </p>
                <button
                  type="button"
                  onClick={handleDownloadPaydownIcs}
                  className="min-h-[44px] shrink-0 rounded-lg border border-black/15 bg-[#F9F9F8] px-3 py-2 text-xs font-medium text-black hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                >
                  Add paydown reminder (.ics)
                </button>
              </div>
            )}

            {monthlyPlan && (
              <p>
                <strong className="font-semibold text-black">
                  Estimated pace:
                </strong>{" "}
                At{" "}
                <span className="font-semibold text-black tabular-nums">
                  {formatInr(monthlyPlan.monthlyPaymentInr)}/month
                </span>
                , reaching your {targetUtilisationPercent}% target takes{" "}
                <span className="font-semibold text-black tabular-nums">
                  ~{monthlyPlan.cyclesNeeded}{" "}
                  {monthlyPlan.cyclesNeeded === 1
                    ? "billing cycle"
                    : "billing cycles"}
                </span>
                {monthlyPlan.cyclesNeeded > 1 &&
                  monthlyPlan.finalCyclePaymentInr !==
                    monthlyPlan.monthlyPaymentInr && (
                    <>
                      {" "}
                      (final cycle:{" "}
                      <span className="tabular-nums">
                        {formatInr(monthlyPlan.finalCyclePaymentInr)}
                      </span>
                      )
                    </>
                  )}
                , assuming no new revolving balance is added.
              </p>
            )}

            {calendarDownloadedDate && (
              <p className="font-medium text-[#1A2E05]">
                Calendar reminder downloaded for {calendarDownloadedDate}.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1.5 rounded-lg border border-black/10 bg-[#F6F5F4] p-4 text-xs leading-relaxed text-[#615D59]">
        <p>
          <strong className="font-semibold text-black">
            Planning target notice:
          </strong>{" "}
          30% (or any selected target) is a user-adjustable planning preference,
          not an official CIBIL scoring cutoff or guaranteed score threshold.
        </p>
        <p>
          Do not borrow money or compromise essential expenses just to meet a
          utilisation target. Focus on maintaining affordable repayment
          behaviour.
        </p>
      </div>
    </section>
  );
}
