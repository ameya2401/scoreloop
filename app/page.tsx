"use client";

import { ActionCentreView } from "@/components/action-centre/ActionCentreView";
import { DiagnosisView } from "@/components/diagnosis/DiagnosisView";
import { LandingHero } from "@/components/onboarding/LandingHero";
import { ProfileOnboardingForm } from "@/components/onboarding/ProfileOnboardingForm";
import { ProgressView } from "@/components/progress/ProgressView";
import { WorkspaceShell } from "@/components/shared/WorkspaceShell";
import { useScoreLoop } from "@/hooks/use-scoreloop";

export default function HomePage() {
  const {
    hydrated,
    view,
    state,
    diagnosis,
    storageWarning,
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
  } = useScoreLoop();

  return (
    <WorkspaceShell
      view={view}
      hasProfile={state.profile !== null}
      isDemo={state.profile?.isDemo ?? false}
      storageWarning={storageWarning}
      onNavigate={setView}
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
          prefillCardNumbers={prefillCardNumbers}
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
          onOpenActionCentre={() => setView("action-centre")}
          onOpenProgressTracker={() => setView("progress")}
        />
      ) : view === "action-centre" && state.profile && diagnosis ? (
        <ActionCentreView
          profile={state.profile}
          diagnosis={diagnosis}
          targetUtilisationPercent={state.targetUtilisationPercent}
          statementDayOfMonth={state.statementDayOfMonth}
          monthlyPaydownBudgetInr={state.monthlyPaydownBudgetInr}
          actionStatuses={state.actionStatuses}
          dispute={state.dispute}
          onChangeTargetUtilisation={updateTargetUtilisation}
          onChangeStatementDayOfMonth={updateStatementDayOfMonth}
          onChangeMonthlyPaydownBudget={updateMonthlyPaydownBudget}
          onUpdateActionStatus={updateActionStatus}
          onUpdateDispute={updateDispute}
          onToggleEvidence={toggleDisputeEvidence}
          onResetDisputeMessage={resetDisputeMessage}
          onGoToProgress={() => setView("progress")}
        />
      ) : view === "progress" && state.profile && diagnosis ? (
        <ProgressView
          profile={state.profile}
          diagnosis={diagnosis}
          actionStatuses={state.actionStatuses}
          dispute={state.dispute}
          recheck={state.recheck}
          onUpdateActionStatus={updateActionStatus}
          onUpdateDispute={updateDispute}
          onRecordRecheck={recordReportRecheck}
          onGoToActionCentre={() => setView("action-centre")}
          onResetWorkspace={resetWorkspace}
        />
      ) : (
        <LandingHero
          hasSavedProfile={state.profile !== null}
          onStartPlan={startOnboarding}
          onStartPlanWithCardNumbers={startOnboardingWithCardNumbers}
          onExploreDemo={loadDemoProfile}
          onResumeSaved={() => setView("diagnosis")}
        />
      )}
    </WorkspaceShell>
  );
}
