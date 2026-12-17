"use client";

import Image from "next/image";
import { useState } from "react";
import type { WorkspaceView } from "@/hooks/use-scoreloop";

interface WorkspaceShellProps {
  view: WorkspaceView;
  hasProfile: boolean;
  isDemo: boolean;
  storageWarning: string | null;
  onNavigate: (view: WorkspaceView) => void;
  onGoHome: () => void;
  onEditProfile: () => void;
  onLoadDemo: () => void;
  onReset: () => void;
  children: React.ReactNode;
}

const WORKSPACE_TABS: Array<{ id: WorkspaceView; label: string }> = [
  { id: "diagnosis", label: "Diagnosis" },
  { id: "action-centre", label: "Action Centre" },
  { id: "progress", label: "Progress Tracker" },
];

export function WorkspaceShell({
  view,
  hasProfile,
  isDemo,
  storageWarning,
  onNavigate,
  onGoHome,
  onEditProfile,
  onLoadDemo,
  onReset,
  children,
}: WorkspaceShellProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const inActiveWorkspace =
    hasProfile &&
    (view === "diagnosis" || view === "action-centre" || view === "progress");

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white">
        <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
            >
              <Image
                src="/images/scoreloop-symbol.jpeg"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 rounded-md border border-black/15 object-cover"
              />
              <span className="text-base font-semibold tracking-tight text-black">
                ScoreLoop
              </span>
            </button>
            <span className="hidden rounded-full border border-black/10 bg-[#F6F5F4] px-2.5 py-0.5 text-xs font-medium text-[#615D59] sm:inline-block">
              Local workspace
            </span>
          </div>

          <nav
            aria-label="Workspace actions"
            className="flex flex-wrap items-center gap-2"
          >
            {view !== "landing" && !isDemo && (
              <button
                type="button"
                onClick={onLoadDemo}
                className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-[#615D59] transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Explore demo
              </button>
            )}

            {inActiveWorkspace && (
              <button
                type="button"
                onClick={onEditProfile}
                className="min-h-[44px] rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm font-medium text-black transition-colors hover:bg-[#F6F5F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Edit profile
              </button>
            )}

            {hasProfile && !confirmingReset && (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-[#615D59] transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
              >
                Reset data
              </button>
            )}

            {confirmingReset && (
              <div className="flex items-center gap-1.5 rounded-lg border border-black/15 bg-[#F9F9F8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onReset();
                  }}
                  className="min-h-[36px] rounded-md bg-black px-3 py-1 text-xs font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium text-[#615D59] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                >
                  Cancel
                </button>
              </div>
            )}
          </nav>
        </div>

        {inActiveWorkspace && (
          <div className="border-t border-black/10 bg-[#F9F9F8]">
            <nav
              aria-label="Workspace modules"
              className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6"
            >
              {WORKSPACE_TABS.map((tab) => {
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onNavigate(tab.id)}
                    aria-current={active ? "page" : undefined}
                    className={`min-h-[44px] shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE] ${
                      active
                        ? "bg-white text-black border border-black/15"
                        : "text-[#615D59] hover:bg-black/5 hover:text-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {storageWarning && (
        <div
          role="status"
          className="border-b border-amber-200 bg-[#FFFBEB] px-4 py-2.5 text-center text-sm text-[#92400E]"
        >
          {storageWarning}
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-black/10 bg-[#F6F5F4]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/images/scoreloop-symbol.jpeg"
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-6 rounded-md border border-black/15 object-cover"
                />
                <p className="text-sm font-semibold text-black">ScoreLoop</p>
              </div>
              <p className="text-xs leading-relaxed text-[#615D59]">
                Don&apos;t just check your score. Fix what is holding it back.
              </p>
              <p className="text-xs leading-relaxed text-[#615D59]">
                Client-side prototype only. Does not connect to CIBIL or any
                credit bureau, verify real accounts, or predict score changes.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-black">
                Privacy &amp; Storage
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#615D59]">
                <li>
                  Saved locally in unencrypted browser storage (
                  <code className="text-[11px] text-black">localStorage</code>).
                </li>
                <li>
                  No PAN, Aadhaar, bank logins, card numbers, or external AI APIs.
                </li>
                <li>Clear everything anytime using Reset data.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-black">
                Official References
              </p>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <a
                    href="https://www.cibil.com/blog/a-guide-to-cibil-dispute-resolution-process"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#615D59] underline underline-offset-2 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                  >
                    CIBIL dispute resolution guide
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.cibil.com/faq/credit-score-and-loan-basics"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#615D59] underline underline-offset-2 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                  >
                    CIBIL credit score basics
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13189"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#615D59] underline underline-offset-2 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0075DE]"
                  >
                    RBI CIC Amendment Directions, 2025
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <p className="mt-6 border-t border-black/10 pt-4 text-[11px] text-[#71717A]">
            Made by Ameya for the Product Engineer Intern assignment at Sure
            Financial, Mumbai.
          </p>
        </div>
      </footer>
    </div>
  );
}
