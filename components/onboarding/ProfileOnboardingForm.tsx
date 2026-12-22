"use client";

import { useState } from "react";
import type { CardPrefill } from "@/hooks/use-scoreloop";
import type {
  CreditProfile,
  DiscrepancyType,
  PaymentBehaviour,
} from "@/lib/types";
import {
  type ProfileFormInput,
  validateProfileInput,
} from "@/lib/validation";

interface ProfileOnboardingFormProps {
  initialProfile: CreditProfile | null;
  prefillCardNumbers?: CardPrefill | null;
  onSubmit: (profile: CreditProfile) => void;
  onExploreDemo: () => void;
  onCancel: () => void;
}

const PAYMENT_OPTIONS: Array<{
  value: PaymentBehaviour;
  label: string;
  hint: string;
}> = [
  {
    value: "always_on_time",
    label: "Always paid on time",
    hint: "All EMIs and card bills cleared by the due date.",
  },
  {
    value: "minimum_due_only",
    label: "Usually pay minimum amount due only",
    hint: "Avoids late fees, but keeps most of the balance revolving.",
  },
  {
    value: "occasional_delay",
    label: "Occasional payment delay",
    hint: "Missed a due date by a few days in recent months.",
  },
  {
    value: "recent_missed_payment",
    label: "Recent missed or overdue payment",
    hint: "An EMI or card bill is currently overdue or missed recently.",
  },
  {
    value: "unsure_or_misreported",
    label: "Unsure, or my report shows a late mark I dispute",
    hint: "You paid on time, or need to verify what the lender reported.",
  },
];

const DISCREPANCY_OPTIONS: Array<{
  value: DiscrepancyType;
  label: string;
  hint: string;
}> = [
  {
    value: "none",
    label: "No known discrepancy",
    hint: "Everything in your report matches your records, or you have not checked yet.",
  },
  {
    value: "paid_loan_showing_active",
    label: "Fully repaid loan still showing active",
    hint: "A closed loan still appears open or shows an outstanding balance.",
  },
  {
    value: "incorrect_outstanding_balance",
    label: "Incorrect outstanding balance",
    hint: "Reported loan or card balance is higher than your lender statement.",
  },
  {
    value: "incorrect_late_payment",
    label: "Incorrect late payment",
    hint: "Report marks a cycle late even though you paid by the due date.",
  },
  {
    value: "unknown_account",
    label: "Unknown account",
    hint: "A loan or credit card appears on the report that you do not recognise.",
  },
  {
    value: "unknown_enquiry",
    label: "Unknown enquiry",
    hint: "A hard credit check appears from an institution you did not apply with.",
  },
  {
    value: "settled_or_written_off",
    label: "Account marked 'Settled' or 'Written-off'",
    hint: "A loan or card shows Settled/Written-off instead of Closed, or needs NOC verification.",
  },
];

function buildInitialForm(
  profile: CreditProfile | null,
  prefillCardNumbers?: CardPrefill | null,
): ProfileFormInput {
  if (prefillCardNumbers) {
    return {
      creditScoreText: "",
      creditCardLimitText: String(prefillCardNumbers.limitInr),
      outstandingBalanceText: String(prefillCardNumbers.balanceInr),
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "0",
      consideringClosingOldestCard: false,
      discrepancyType: "none",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    };
  }

  if (!profile || profile.isDemo) {
    return {
      creditScoreText: "",
      creditCardLimitText: "",
      outstandingBalanceText: "",
      overLimitExplanation: "",
      paymentBehaviour: "always_on_time",
      recentEnquiriesText: "0",
      consideringClosingOldestCard: false,
      discrepancyType: "none",
      discrepancyAccountType: "",
      discrepancyOutstandingText: "",
      discrepancyNote: "",
    };
  }

  return {
    creditScoreText:
      profile.creditScore !== undefined ? String(profile.creditScore) : "",
    creditCardLimitText: String(profile.creditCardLimitInr),
    outstandingBalanceText: String(profile.outstandingCardBalanceInr),
    overLimitExplanation: profile.overLimitExplanation ?? "",
    paymentBehaviour: profile.paymentBehaviour,
    recentEnquiriesText: String(profile.recentEnquiriesCount),
    consideringClosingOldestCard: Boolean(profile.consideringClosingOldestCard),
    discrepancyType: profile.discrepancyType,
    discrepancyAccountType: profile.reportedAccount?.accountType ?? "",
    discrepancyOutstandingText:
      profile.reportedAccount && profile.reportedAccount.reportedOutstandingInr > 0
        ? String(profile.reportedAccount.reportedOutstandingInr)
        : "",
    discrepancyNote: profile.reportedAccount?.userStatedSituation ?? "",
  };
}

export function ProfileOnboardingForm({
  initialProfile,
  prefillCardNumbers,
  onSubmit,
  onExploreDemo,
  onCancel,
}: ProfileOnboardingFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<ProfileFormInput>(() =>
    buildInitialForm(initialProfile, prefillCardNumbers),
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProfileFormInput, string>>
  >({});

  const limitNum = Number(form.creditCardLimitText);
  const balanceNum = Number(form.outstandingBalanceText);
  const isOverLimit =
    form.creditCardLimitText.trim() !== "" &&
    form.outstandingBalanceText.trim() !== "" &&
    Number.isFinite(limitNum) &&
    Number.isFinite(balanceNum) &&
    limitNum >= 0 &&
    balanceNum > limitNum;

  const updateField = <K extends keyof ProfileFormInput>(
    key: K,
    value: ProfileFormInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateStepOne = (): boolean => {
    const result = validateProfileInput({
      ...form,
      recentEnquiriesText: "0",
      discrepancyType: "none",
    });

    const stepOneKeys: Array<keyof ProfileFormInput> = [
      "creditScoreText",
      "creditCardLimitText",
      "outstandingBalanceText",
      "overLimitExplanation",
    ];
    const stepErrors: Partial<Record<keyof ProfileFormInput, string>> = {};
    for (const key of stepOneKeys) {
      if (result.errors[key]) {
        stepErrors[key] = result.errors[key];
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return false;
    }
    return true;
  };

  const validateStepTwo = (): boolean => {
    const result = validateProfileInput({
      ...form,
      creditScoreText: "",
      creditCardLimitText: "0",
      outstandingBalanceText: "0",
      overLimitExplanation: "",
      discrepancyType: "none",
    });
    if (result.errors.recentEnquiriesText) {
      setErrors({ recentEnquiriesText: result.errors.recentEnquiriesText });
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStepOne()) {
      setStep(2);
    } else if (step === 2 && validateStepTwo()) {
      setStep(3);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    const result = validateProfileInput(form);
    if (!result.valid || !result.profile) {
      setErrors(result.errors);
      if (
        result.errors.creditScoreText ||
        result.errors.creditCardLimitText ||
        result.errors.outstandingBalanceText ||
        result.errors.overLimitExplanation
      ) {
        setStep(1);
      } else if (result.errors.recentEnquiriesText) {
        setStep(2);
      }
      return;
    }
    onSubmit(result.profile);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#615D59]">
            Step {step} of 3
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black">
            Build your credit action plan
          </h1>
        </div>

        <button
          type="button"
          onClick={onExploreDemo}
          className="min-h-[44px] rounded-lg border border-black/15 bg-[#F9F9F8] px-3.5 py-2 text-xs font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
        >
          Or explore Rohan&apos;s demo profile
        </button>
      </div>

      {/* Step progress bar */}
      <div
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={3}
        aria-label="Onboarding progress"
        className="grid grid-cols-3 gap-2"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className={`h-1.5 rounded-full transition-colors ${
              item <= step ? "bg-black" : "bg-black/10"
            }`}
          />
        ))}
      </div>

      <div className="rounded-lg border border-black/10 bg-[#F6F5F4] px-4 py-3 text-xs leading-relaxed text-[#615D59]">
        Approximate figures work fine. Do not enter PAN, Aadhaar, bank logins,
        credit card numbers, or loan account numbers.
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-black/10 bg-white p-6 space-y-6"
      >
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-black">
                1. Credit score &amp; card balances
              </h2>
              <p className="mt-1 text-sm text-[#615D59]">
                Used to compute your exact credit card utilisation and target
                paydown amount.
              </p>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="creditScore"
                  className="text-sm font-medium text-black"
                >
                  Current credit score (optional)
                </label>
                {form.creditScoreText.trim() !== "" && (
                  <button
                    type="button"
                    onClick={() => updateField("creditScoreText", "")}
                    className="text-xs font-medium text-[#0075DE] hover:underline"
                  >
                    Skip this field
                  </button>
                )}
              </div>
              <input
                id="creditScore"
                type="number"
                inputMode="numeric"
                min={300}
                max={900}
                placeholder="e.g. 682 (leave blank to skip)"
                value={form.creditScoreText}
                onChange={(e) => updateField("creditScoreText", e.target.value)}
                aria-invalid={Boolean(errors.creditScoreText)}
                aria-describedby={
                  errors.creditScoreText ? "creditScore-error" : "creditScore-help"
                }
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
              />
              <p id="creditScore-help" className="mt-1 text-xs text-[#615D59]">
                Optional context only (300 to 900). ScoreLoop never predicts
                point changes.
              </p>
              {errors.creditScoreText && (
                <p
                  id="creditScore-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.creditScoreText}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="creditCardLimit"
                className="block text-sm font-medium text-black"
              >
                Credit card total limit (₹)
              </label>
              <input
                id="creditCardLimit"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="e.g. 50000 (enter 0 if you have no credit card)"
                value={form.creditCardLimitText}
                onChange={(e) =>
                  updateField("creditCardLimitText", e.target.value)
                }
                aria-invalid={Boolean(errors.creditCardLimitText)}
                aria-describedby={
                  errors.creditCardLimitText ? "limit-error" : "limit-help"
                }
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
              />
              <p id="limit-help" className="mt-1 text-xs text-[#615D59]">
                Combined credit limit across all active credit cards. Enter 0 if
                you do not hold a credit card.
              </p>
              {errors.creditCardLimitText && (
                <p
                  id="limit-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.creditCardLimitText}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="outstandingBalance"
                className="block text-sm font-medium text-black"
              >
                Current outstanding card amount (₹)
              </label>
              <input
                id="outstandingBalance"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="e.g. 42500"
                value={form.outstandingBalanceText}
                onChange={(e) =>
                  updateField("outstandingBalanceText", e.target.value)
                }
                aria-invalid={Boolean(errors.outstandingBalanceText)}
                aria-describedby={
                  errors.outstandingBalanceText
                    ? "balance-error"
                    : "balance-help"
                }
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
              />
              <p id="balance-help" className="mt-1 text-xs text-[#615D59]">
                Total billed and unbilled card balance you currently owe.
              </p>
              {errors.outstandingBalanceText && (
                <p
                  id="balance-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.outstandingBalanceText}
                </p>
              )}
            </div>

            {isOverLimit && (
              <div className="rounded-lg border border-amber-300 bg-[#FFFBEB] p-4 space-y-2">
                <label
                  htmlFor="overLimitExplanation"
                  className="block text-sm font-medium text-[#92400E]"
                >
                  Outstanding amount exceeds your limit: explain why
                </label>
                <p className="text-xs text-[#92400E]">
                  Confirm why the balance is higher than the credit limit (for
                  example, accrued interest, late fees, or an approved over-limit
                  charge).
                </p>
                <input
                  id="overLimitExplanation"
                  type="text"
                  placeholder="e.g. Interest and annual fee added above limit"
                  value={form.overLimitExplanation}
                  onChange={(e) =>
                    updateField("overLimitExplanation", e.target.value)
                  }
                  aria-invalid={Boolean(errors.overLimitExplanation)}
                  className="w-full min-h-[44px] rounded-lg border border-amber-400 bg-white px-3.5 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
                />
                {errors.overLimitExplanation && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.overLimitExplanation}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-black">
                2. Payment behaviour &amp; recent enquiries
              </h2>
              <p className="mt-1 text-sm text-[#615D59]">
                Helps separate repayment habits from potential reporting errors.
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-medium text-black">
                Recent EMI and credit card payment pattern
              </legend>
              <div className="space-y-2 pt-1">
                {PAYMENT_OPTIONS.map((option) => {
                  const selected = form.paymentBehaviour === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                        selected
                          ? "border-black bg-[#F9F9F8]"
                          : "border-black/10 bg-white hover:bg-[#F9F9F8]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentBehaviour"
                        value={option.value}
                        checked={selected}
                        onChange={() =>
                          updateField("paymentBehaviour", option.value)
                        }
                        className="mt-1 h-4 w-4 accent-black"
                      />
                      <span>
                        <span className="block text-sm font-medium text-black">
                          {option.label}
                        </span>
                        <span className="block text-xs text-[#615D59]">
                          {option.hint}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="recentEnquiries"
                className="block text-sm font-medium text-black"
              >
                Recent credit enquiries (last 6 months)
              </label>
              <input
                id="recentEnquiries"
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                value={form.recentEnquiriesText}
                onChange={(e) =>
                  updateField("recentEnquiriesText", e.target.value)
                }
                aria-invalid={Boolean(errors.recentEnquiriesText)}
                aria-describedby={
                  errors.recentEnquiriesText
                    ? "enquiries-error"
                    : "enquiries-help"
                }
                className="mt-1.5 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-black tabular-nums focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
              />
              <p id="enquiries-help" className="mt-1 text-xs text-[#615D59]">
                Default set to 0 (change if you applied for new loans, cards, or
                credit lines recently).
              </p>
              {errors.recentEnquiriesText && (
                <p
                  id="enquiries-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.recentEnquiriesText}
                </p>
              )}
            </div>

            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border border-black/10 bg-[#F9F9F8] p-3.5">
              <input
                type="checkbox"
                checked={Boolean(form.consideringClosingOldestCard)}
                onChange={(e) =>
                  updateField("consideringClosingOldestCard", e.target.checked)
                }
                className="mt-1 h-4 w-4 accent-black"
              />
              <span>
                <span className="block text-sm font-medium text-black">
                  I am considering closing my oldest credit card
                </span>
                <span className="block text-xs text-[#615D59]">
                  Optional check so ScoreLoop can flag credit-history length and
                  available-limit impacts before you close it.
                </span>
              </span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-black">
                3. Potential credit report discrepancies
              </h2>
              <p className="mt-1 text-sm text-[#615D59]">
                Select any issue you noticed when checking your credit report.
              </p>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-medium text-black">
                Do you see any potential error on your report?
              </legend>
              <div className="space-y-2 pt-1">
                {DISCREPANCY_OPTIONS.map((option) => {
                  const selected = form.discrepancyType === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                        selected
                          ? "border-black bg-[#F9F9F8]"
                          : "border-black/10 bg-white hover:bg-[#F9F9F8]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="discrepancyType"
                        value={option.value}
                        checked={selected}
                        onChange={() =>
                          updateField("discrepancyType", option.value)
                        }
                        className="mt-1 h-4 w-4 accent-black"
                      />
                      <span>
                        <span className="block text-sm font-medium text-black">
                          {option.label}
                        </span>
                        <span className="block text-xs text-[#615D59]">
                          {option.hint}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {form.discrepancyType !== "none" && (
              <div className="space-y-4 rounded-lg border border-black/10 bg-[#F9F9F8] p-4">
                <p className="text-xs font-medium text-black">
                  Optional non-identifying details (do not enter account numbers)
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="discrepancyAccountType"
                      className="block text-xs font-medium text-black"
                    >
                      Account type (optional)
                    </label>
                    <input
                      id="discrepancyAccountType"
                      type="text"
                      placeholder="e.g. Personal Loan"
                      value={form.discrepancyAccountType}
                      onChange={(e) =>
                        updateField("discrepancyAccountType", e.target.value)
                      }
                      className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
                    />
                    {errors.discrepancyAccountType && (
                      <p
                        role="alert"
                        className="mt-1 text-xs font-medium text-[#B91C1C]"
                      >
                        {errors.discrepancyAccountType}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="discrepancyOutstanding"
                      className="block text-xs font-medium text-black"
                    >
                      Reported outstanding ₹ (optional)
                    </label>
                    <input
                      id="discrepancyOutstanding"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      placeholder="e.g. 8000"
                      value={form.discrepancyOutstandingText}
                      onChange={(e) =>
                        updateField(
                          "discrepancyOutstandingText",
                          e.target.value,
                        )
                      }
                      className="mt-1 w-full min-h-[44px] rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black tabular-nums placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
                    />
                    {errors.discrepancyOutstandingText && (
                      <p
                        role="alert"
                        className="mt-1 text-xs font-medium text-[#B91C1C]"
                      >
                        {errors.discrepancyOutstandingText}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="discrepancyNote"
                    className="block text-xs font-medium text-black"
                  >
                    Brief summary of what looks wrong (optional)
                  </label>
                  <textarea
                    id="discrepancyNote"
                    rows={2}
                    placeholder="e.g. Loan was fully closed six months ago but still appears active."
                    value={form.discrepancyNote}
                    onChange={(e) =>
                      updateField("discrepancyNote", e.target.value)
                    }
                    className="mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-[#A39E98] focus:border-[#0075DE] focus:outline-2 focus:outline-[#0075DE]"
                  />
                  {errors.discrepancyNote && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-[#B91C1C]"
                    >
                      {errors.discrepancyNote}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5">
          <div className="flex items-center gap-2">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                className="min-h-[44px] rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-[#615D59] hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Cancel
              </button>
            )}
          </div>

          {step < 3 ? (
            <button
              key="onboarding-continue"
              type="button"
              onClick={handleNext}
              className="min-h-[44px] rounded-lg bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Continue
            </button>
          ) : (
            <button
              key="onboarding-submit"
              type="submit"
              className="min-h-[44px] rounded-lg bg-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              Run credit diagnosis
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
