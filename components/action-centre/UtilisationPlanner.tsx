"use client";

import {
  formatInr,
  MAX_TARGET_UTILISATION_PERCENT,
  MIN_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import type { UtilisationSummary } from "@/lib/types";

interface UtilisationPlannerProps {
  utilisation: UtilisationSummary;
  targetUtilisationPercent: number;
  onChangeTargetUtilisation: (percent: number) => void;
}

const TARGET_PRESETS = [10, 20, 30, 40, 50];

export function UtilisationPlanner({
  utilisation,
  targetUtilisationPercent,
  onChangeTargetUtilisation,
}: UtilisationPlannerProps) {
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
