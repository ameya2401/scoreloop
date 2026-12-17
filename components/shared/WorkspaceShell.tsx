"use client";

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
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-black/15 bg-[#ECFCCB]"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11.5 4.5A4.95 4.95 0 1 0 12.95 8"
                    stroke="#1A2E05"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.5 2.5L12.2 4.7L9.8 5.4"
                    stroke="#1A2E05"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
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
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-xs leading-relaxed text-[#615D59] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            ScoreLoop is a client-side prototype. It does not connect to CIBIL or
            any credit bureau, does not verify real accounts, and never predicts
            score changes.
          </p>
          <p className="shrink-0">
            Stored locally in unencrypted browser storage.
          </p>
        </div>
      </footer>
    </div>
  );
}
