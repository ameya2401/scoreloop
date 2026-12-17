"use client";

import { DiagnosisView } from "@/components/diagnosis/DiagnosisView";
import { LandingHero } from "@/components/onboarding/LandingHero";
import { ProfileOnboardingForm } from "@/components/onboarding/ProfileOnboardingForm";
import { WorkspaceShell } from "@/components/shared/WorkspaceShell";
import { useScoreLoop } from "@/hooks/use-scoreloop";

export default function HomePage() {
  const {
    hydrated,
    view,
    state,
    diagnosis,
    storageWarning,
    startOnboarding,
    editProfile,
    goToLanding,
    loadDemoProfile,
    submitProfile,
    updateTargetUtilisation,
    setExperimentVariant,
    resetWorkspace,
  } = useScoreLoop();

  return (
    <WorkspaceShell
      view={view}
      hasProfile={state.profile !== null}
      isDemo={state.profile?.isDemo ?? false}
      storageWarning={storageWarning}
      onGoHome={goToLanding}
      onEditProfile={editProfile}
      onLoadDemo={loadDemoProfile}
      onReset={resetWorkspace}
    >
      {!hydrated ? (
        <div
          aria-busy="true"
          className="mx-auto max-w-3xl space-y-4 py-8"
        >
          <div className="h-5 w-40 rounded bg-black/5" />
          <div className="h-10 w-3/4 rounded bg-black/5" />
          <div className="h-24 w-full rounded-xl bg-black/5" />
        </div>
      ) : view === "onboarding" ? (
        <ProfileOnboardingForm
          initialProfile={state.profile}
          onSubmit={submitProfile}
          onExploreDemo={loadDemoProfile}
          onCancel={goToLanding}
        />
      ) : view === "diagnosis" && state.profile && diagnosis ? (
        <DiagnosisView
          profile={state.profile}
          diagnosis={diagnosis}
          targetUtilisationPercent={state.targetUtilisationPercent}
          experimentVariant={state.experimentVariant}
          onChangeTargetUtilisation={updateTargetUtilisation}
          onChangeExperimentVariant={setExperimentVariant}
          onEditProfile={editProfile}
          onStartOwnPlan={startOnboarding}
        />
      ) : (
        <LandingHero
          hasSavedProfile={state.profile !== null}
          onStartPlan={startOnboarding}
          onExploreDemo={loadDemoProfile}
          onResumeSaved={() => {
            if (state.profile) {
              submitProfile(state.profile);
            }
          }}
        />
      )}
    </WorkspaceShell>
  );
}
