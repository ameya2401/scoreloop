import {
  calculateUtilisationSummary,
  DEFAULT_TARGET_UTILISATION_PERCENT,
} from "@/lib/credit/calculations";
import { rankDiagnosisFindings } from "@/lib/credit/priorities";
import { buildRecommendations } from "@/lib/credit/recommendations";
import { evaluateCreditRules } from "@/lib/credit/rules";
import type { CreditProfile, DiagnosisResult } from "@/lib/types";

/**
 * Main deterministic credit diagnosis entry point.
 * Accepts a typed CreditProfile and target utilisation planning preference,
 * and returns typed DiagnosisResult with ranked findings and recommendations.
 */
export function diagnoseCreditProfile(
  profile: CreditProfile,
  targetUtilisationPercent: number = DEFAULT_TARGET_UTILISATION_PERCENT,
): DiagnosisResult {
  const utilisation = calculateUtilisationSummary(
    profile.outstandingCardBalanceInr,
    profile.creditCardLimitInr,
    targetUtilisationPercent,
  );

  const rawFindings = evaluateCreditRules(profile, utilisation);
  const findings = rankDiagnosisFindings(rawFindings, profile);
  const recommendations = buildRecommendations(findings, profile, utilisation);

  const accuracyIssuesCount = findings.filter(
    (f) => f.category === "report_accuracy",
  ).length;
  const behaviouralIssuesCount = findings.filter(
    (f) => f.category === "behavioural",
  ).length;

  return {
    profileId: profile.id,
    utilisation,
    findings,
    recommendations,
    summary: {
      totalIssues: findings.length,
      accuracyIssuesCount,
      behaviouralIssuesCount,
      topPriorityRecommendation: recommendations[0] ?? null,
    },
  };
}
