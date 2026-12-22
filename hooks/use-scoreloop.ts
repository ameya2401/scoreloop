"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  addCalendarDaysIso,
  clampTargetUtilisationPercent,
} from "@/lib/credit/calculations";
import { diagnoseCreditProfile } from "@/lib/credit/engine";
import { createRohanDemoProfile } from "@/lib/demo-data";
import {
  buildDefaultDisputeInputFromProfile,
  getDiscrepancyGuidance,
} from "@/lib/dispute-template";
import {
  clearWorkspaceState,
  createDefaultDisputeRecord,
  createInitialState,
  loadWorkspaceState,
  saveWorkspaceState,
  type StorageLoadResult,
} from "@/lib/storage";
import type {
  ActionStatus,
  CreditProfile,
  DiagnosisResult,
  DisputeRecord,
  ExperimentVariant,
  RecheckAnswer,
  RecheckOutcome,
  ScoreLoopState,
} from "@/lib/types";

export type WorkspaceView =
  | "landing"
  | "onboarding"
  | "diagnosis"
  | "action-centre"
  | "progress";

export interface ReportRecheckSubmission {
  recheckedDate: string;
  accountChanged: RecheckAnswer;
  markedClosed: RecheckAnswer;
  outstandingCorrected: RecheckAnswer;
  stillUnresolved: "yes" | "no";
  disputeRejected: "yes" | "no";
  outcome: RecheckOutcome;
  summaryNote?: string;
}

export interface CardPrefill {
  limitInr: number;
  balanceInr: number;
}

export interface UseScoreLoopReturn {
  hydrated: boolean;
  view: WorkspaceView;
  state: ScoreLoopState;
  diagnosis: DiagnosisResult | null;
  storageWarning: string | null;
  prefillCardNumbers: CardPrefill | null;
  setView: (view: WorkspaceView) => void;
  startOnboarding: () => void;
  startOnboardingWithCardNumbers: (limitInr: number, balanceInr: number) => void;
  editProfile: () => void;
  goToLanding: () => void;
  loadDemoProfile: () => void;
  submitProfile: (profile: CreditProfile) => void;
  updateTargetUtilisation: (percent: number) => void;
  updateStatementDayOfMonth: (day: number | undefined) => void;
  updateMonthlyPaydownBudget: (amount: number | undefined) => void;
  setExperimentVariant: (variant: ExperimentVariant) => void;
  updateActionStatus: (recommendationId: string, status: ActionStatus) => void;
  updateDispute: (patch: Partial<DisputeRecord>) => void;
  toggleDisputeEvidence: (itemLabel: string) => void;
  resetDisputeMessage: () => void;
  recordReportRecheck: (submission: ReportRecheckSubmission) => void;
  resetWorkspace: () => void;
}

const SERVER_SNAPSHOT: StorageLoadResult = {
  state: createInitialState(),
  error: null,
};

let clientSnapshot: StorageLoadResult | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientSnapshot(): StorageLoadResult {
  if (clientSnapshot === null) {
    clientSnapshot = loadWorkspaceState();
  }
  return clientSnapshot;
}

function getServerSnapshot(): StorageLoadResult {
  return SERVER_SNAPSHOT;
}

function subscribeHydration(): () => void {
  return () => {};
}

function seedDisputeFromProfile(
  profile: CreditProfile,
  existingDispute: DisputeRecord,
): DisputeRecord {
  if (profile.discrepancyType === "none") {
    return existingDispute.discrepancyType === "none"
      ? existingDispute
      : createDefaultDisputeRecord();
  }
  const guidance = getDiscrepancyGuidance(profile.discrepancyType);
  const defaults = buildDefaultDisputeInputFromProfile(profile);

  return {
    ...createDefaultDisputeRecord(),
    discrepancyType: profile.discrepancyType,
    fieldToCheck: guidance.fieldToCheck,
    accountType: defaults.accountType ?? "",
    reportedDiscrepancyText: defaults.reportedDiscrepancyText ?? "",
    correctInfoText: defaults.correctInfoText ?? "",
    supportingDocsText: defaults.supportingDocsText ?? "",
  };
}

export function useScoreLoop(): UseScoreLoopReturn {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const [viewOverride, setViewOverride] = useState<WorkspaceView | null>(null);
  const [prefillCardNumbers, setPrefillCardNumbers] =
    useState<CardPrefill | null>(null);

  const view: WorkspaceView =
    viewOverride ?? (snapshot.state.profile ? "diagnosis" : "landing");

  const persist = useCallback((nextState: ScoreLoopState) => {
    const err = saveWorkspaceState(nextState);
    clientSnapshot = { state: nextState, error: err };
    emitChange();
  }, []);

  const setView = useCallback(
    (nextView: WorkspaceView) => {
      if (nextView === "action-centre") {
        trackEvent("action_viewed", {
          experiment_variant: getClientSnapshot().state.experimentVariant,
        });
      }
      setViewOverride(nextView);
    },
    [],
  );

  const startOnboarding = useCallback(() => {
    setPrefillCardNumbers(null);
    trackEvent("profile_started", {
      experiment_variant: getClientSnapshot().state.experimentVariant,
    });
    setViewOverride("onboarding");
  }, []);

  const startOnboardingWithCardNumbers = useCallback(
    (limitInr: number, balanceInr: number) => {
      const safeLimit =
        Number.isFinite(limitInr) && limitInr >= 0 ? Math.round(limitInr) : 0;
      const safeBalance =
        Number.isFinite(balanceInr) && balanceInr >= 0
          ? Math.round(balanceInr)
          : 0;
      setPrefillCardNumbers({ limitInr: safeLimit, balanceInr: safeBalance });
      trackEvent("profile_started", {
        experiment_variant: getClientSnapshot().state.experimentVariant,
      });
      setViewOverride("onboarding");
    },
    [],
  );

  const editProfile = useCallback(() => {
    setPrefillCardNumbers(null);
    setViewOverride("onboarding");
  }, []);

  const goToLanding = useCallback(() => {
    setPrefillCardNumbers(null);
    setViewOverride("landing");
  }, []);

  const loadDemoProfile = useCallback(() => {
    setPrefillCardNumbers(null);
    const current = getClientSnapshot().state;
    const demo = createRohanDemoProfile();
    const result = diagnoseCreditProfile(demo, 30);

    persist({
      ...createInitialState(),
      profile: demo,
      targetUtilisationPercent: 30,
      dispute: seedDisputeFromProfile(demo, current.dispute),
      experimentVariant: current.experimentVariant,
    });

    trackEvent("demo_profile_loaded", {
      is_demo: true,
      experiment_variant: current.experimentVariant,
    });
    trackEvent("plan_generated", {
      is_demo: true,
      finding_count: result.summary.totalIssues,
      accuracy_count: result.summary.accuracyIssuesCount,
      behavioural_count: result.summary.behaviouralIssuesCount,
      discrepancy_category: demo.discrepancyType,
      experiment_variant: current.experimentVariant,
    });
    setViewOverride("diagnosis");
  }, [persist]);

  const submitProfile = useCallback(
    (profile: CreditProfile) => {
      setPrefillCardNumbers(null);
      const current = getClientSnapshot().state;
      const result = diagnoseCreditProfile(
        profile,
        current.targetUtilisationPercent,
      );

      persist({
        ...current,
        profile,
        dispute: seedDisputeFromProfile(profile, current.dispute),
      });

      trackEvent("profile_completed", {
        is_demo: profile.isDemo,
        has_score_provided: profile.creditScore !== undefined,
        discrepancy_category: profile.discrepancyType,
        experiment_variant: current.experimentVariant,
      });
      trackEvent("plan_generated", {
        is_demo: profile.isDemo,
        finding_count: result.summary.totalIssues,
        accuracy_count: result.summary.accuracyIssuesCount,
        behavioural_count: result.summary.behaviouralIssuesCount,
        discrepancy_category: profile.discrepancyType,
        experiment_variant: current.experimentVariant,
      });
      setViewOverride("diagnosis");
    },
    [persist],
  );

  const updateTargetUtilisation = useCallback(
    (percent: number) => {
      const current = getClientSnapshot().state;
      persist({
        ...current,
        targetUtilisationPercent: clampTargetUtilisationPercent(percent),
      });
    },
    [persist],
  );

  const updateStatementDayOfMonth = useCallback(
    (day: number | undefined) => {
      const current = getClientSnapshot().state;
      const validDay =
        day !== undefined && Number.isInteger(day) && day >= 1 && day <= 31
          ? day
          : undefined;
      persist({
        ...current,
        statementDayOfMonth: validDay,
      });
    },
    [persist],
  );

  const updateMonthlyPaydownBudget = useCallback(
    (amount: number | undefined) => {
      const current = getClientSnapshot().state;
      const validBudget =
        amount !== undefined && Number.isFinite(amount) && amount > 0
          ? Math.round(amount)
          : undefined;
      persist({
        ...current,
        monthlyPaydownBudgetInr: validBudget,
      });
    },
    [persist],
  );

  const setExperimentVariant = useCallback(
    (variant: ExperimentVariant) => {
      const current = getClientSnapshot().state;
      persist({
        ...current,
        experimentVariant: variant,
      });
    },
    [persist],
  );

  const updateActionStatus = useCallback(
    (recommendationId: string, status: ActionStatus) => {
      const current = getClientSnapshot().state;
      persist({
        ...current,
        actionStatuses: {
          ...current.actionStatuses,
          [recommendationId]: {
            status,
            updatedAt: new Date().toISOString(),
          },
        },
      });

      if (status === "completed" || status === "resolved") {
        trackEvent("action_completed", {
          action_kind: recommendationId,
          action_status: status,
          experiment_variant: current.experimentVariant,
        });
      }
    },
    [persist],
  );

  const updateDispute = useCallback(
    (patch: Partial<DisputeRecord>) => {
      const current = getClientSnapshot().state;
      const merged: DisputeRecord = {
        ...current.dispute,
        ...patch,
      };

      if (patch.discrepancyType && patch.discrepancyType !== "none") {
        const guidance = getDiscrepancyGuidance(patch.discrepancyType);
        merged.fieldToCheck = guidance.fieldToCheck;
        if (!patch.supportingDocsText && current.dispute.discrepancyType !== patch.discrepancyType) {
          merged.supportingDocsText = guidance.evidenceChecklist.join(", ");
        }
      }

      if (patch.submissionDate !== undefined) {
        if (patch.submissionDate) {
          const checkpoint = addCalendarDaysIso(patch.submissionDate, 30);
          merged.regulatoryCheckpointDate = checkpoint ?? undefined;
          if (!merged.followUpDate && checkpoint) {
            merged.followUpDate = checkpoint;
          }
        } else {
          merged.regulatoryCheckpointDate = undefined;
        }
      }

      const becameSubmitted =
        current.dispute.status !== "submitted" &&
        merged.status === "submitted";
      const addedSubmissionDate =
        !current.dispute.submissionDate && Boolean(merged.submissionDate);

      persist({
        ...current,
        dispute: merged,
      });

      if (becameSubmitted || addedSubmissionDate) {
        trackEvent("dispute_started", {
          discrepancy_category: merged.discrepancyType,
          dispute_status: merged.status,
          experiment_variant: current.experimentVariant,
        });
      }
    },
    [persist],
  );

  const toggleDisputeEvidence = useCallback(
    (itemLabel: string) => {
      const current = getClientSnapshot().state;
      const prevChecked = Boolean(current.dispute.evidenceChecked[itemLabel]);
      persist({
        ...current,
        dispute: {
          ...current.dispute,
          evidenceChecked: {
            ...current.dispute.evidenceChecked,
            [itemLabel]: !prevChecked,
          },
        },
      });
    },
    [persist],
  );

  const resetDisputeMessage = useCallback(() => {
    const current = getClientSnapshot().state;
    persist({
      ...current,
      dispute: {
        ...current.dispute,
        customMessage: undefined,
      },
    });
  }, [persist]);

  const recordReportRecheck = useCallback(
    (submission: ReportRecheckSubmission) => {
      const current = getClientSnapshot().state;
      const nextCount = (current.recheck.recheckCount ?? 0) + 1;

      persist({
        ...current,
        dispute: {
          ...current.dispute,
          lastReportReviewDate: submission.recheckedDate,
        },
        recheck: {
          rechecked: true,
          recheckCount: nextCount,
          recheckedDate: submission.recheckedDate,
          outcome: submission.outcome,
          accountChanged: submission.accountChanged,
          markedClosed: submission.markedClosed,
          outstandingCorrected: submission.outstandingCorrected,
          stillUnresolved: submission.stillUnresolved,
          disputeRejected: submission.disputeRejected,
          summaryNote: submission.summaryNote?.trim() || undefined,
        },
      });

      trackEvent("report_rechecked", {
        recheck_outcome: submission.outcome,
        discrepancy_category: current.dispute.discrepancyType,
        experiment_variant: current.experimentVariant,
      });
    },
    [persist],
  );

  const resetWorkspace = useCallback(() => {
    const err = clearWorkspaceState();
    clientSnapshot = { state: createInitialState(), error: err };
    emitChange();
    setViewOverride("landing");
  }, []);

  const diagnosis = useMemo(() => {
    if (!snapshot.state.profile) return null;
    return diagnoseCreditProfile(
      snapshot.state.profile,
      snapshot.state.targetUtilisationPercent,
    );
  }, [snapshot.state.profile, snapshot.state.targetUtilisationPercent]);

  return {
    hydrated,
    view,
    state: snapshot.state,
    diagnosis,
    storageWarning: snapshot.error,
    prefillCardNumbers,
    setView,
    startOnboarding,
    startOnboardingWithCardNumbers,
    editProfile,
    goToLanding,
    loadDemoProfile,
    submitProfile,
    updateTargetUtilisation,
    updateStatementDayOfMonth,
    updateMonthlyPaydownBudget,
    setExperimentVariant,
    updateActionStatus,
    updateDispute,
    toggleDisputeEvidence,
    resetDisputeMessage,
    recordReportRecheck,
    resetWorkspace,
  };
}
