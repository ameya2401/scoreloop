"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { clampTargetUtilisationPercent } from "@/lib/credit/calculations";
import { diagnoseCreditProfile } from "@/lib/credit/engine";
import { createRohanDemoProfile } from "@/lib/demo-data";
import {
  clearWorkspaceState,
  createInitialState,
  loadWorkspaceState,
  saveWorkspaceState,
  type StorageLoadResult,
} from "@/lib/storage";
import type {
  CreditProfile,
  DiagnosisResult,
  ExperimentVariant,
  ScoreLoopState,
} from "@/lib/types";

export type WorkspaceView = "landing" | "onboarding" | "diagnosis";

export interface UseScoreLoopReturn {
  hydrated: boolean;
  view: WorkspaceView;
  state: ScoreLoopState;
  diagnosis: DiagnosisResult | null;
  storageWarning: string | null;
  startOnboarding: () => void;
  editProfile: () => void;
  goToLanding: () => void;
  loadDemoProfile: () => void;
  submitProfile: (profile: CreditProfile) => void;
  updateTargetUtilisation: (percent: number) => void;
  setExperimentVariant: (variant: ExperimentVariant) => void;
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

  const view: WorkspaceView =
    viewOverride ?? (snapshot.state.profile ? "diagnosis" : "landing");

  const persist = useCallback((nextState: ScoreLoopState) => {
    const err = saveWorkspaceState(nextState);
    clientSnapshot = { state: nextState, error: err };
    emitChange();
  }, []);

  const startOnboarding = useCallback(() => {
    setViewOverride("onboarding");
  }, []);

  const editProfile = useCallback(() => {
    setViewOverride("onboarding");
  }, []);

  const goToLanding = useCallback(() => {
    setViewOverride("landing");
  }, []);

  const loadDemoProfile = useCallback(() => {
    const current = getClientSnapshot().state;
    const demo = createRohanDemoProfile();
    persist({
      ...current,
      profile: demo,
      targetUtilisationPercent: 30,
    });
    setViewOverride("diagnosis");
  }, [persist]);

  const submitProfile = useCallback(
    (profile: CreditProfile) => {
      const current = getClientSnapshot().state;
      persist({
        ...current,
        profile,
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
    startOnboarding,
    editProfile,
    goToLanding,
    loadDemoProfile,
    submitProfile,
    updateTargetUtilisation,
    setExperimentVariant,
    resetWorkspace,
  };
}
