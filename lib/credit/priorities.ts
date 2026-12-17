import type {
  CreditProfile,
  DiagnosisFinding,
  PriorityLabel,
  RuleId,
} from "@/lib/types";

type UnrankedFinding = Omit<DiagnosisFinding, "priorityRank">;

const TIER_LABELS: Record<number, PriorityLabel> = {
  1: "Priority 1: Verify Report Accuracy",
  2: "Priority 2: Urgent Payment Action",
  3: "Priority 3: Reduce High Utilisation",
  4: "Priority 4: Payment Habits",
  5: "Priority 5: Credit Enquiry Review",
};

const ACCURACY_RULE_SUBORDER: Partial<Record<RuleId, number>> = {
  unknown_account: 1,
  paid_loan_showing_active: 2,
  incorrect_late_payment: 3,
  unknown_enquiry: 4,
};

/**
 * Determine the priority tier (1 = highest urgency, 5 = lowest) for a finding.
 * 1. Potential inaccurate account reporting requiring investigation.
 * 2. Active payment problems (recent missed payment).
 * 3. High credit utilisation (high severity >= 75%, then medium > 30%).
 * 4. Payment-management risks (occasional delay / minimum due only).
 * 5. Review of recent enquiries.
 */
export function getPriorityTier(
  finding: UnrankedFinding,
  profile: CreditProfile,
): number {
  if (finding.category === "report_accuracy") {
    return 1;
  }
  if (
    finding.ruleId === "payment_management_risk" &&
    profile.paymentBehaviour === "recent_missed_payment"
  ) {
    return 2;
  }
  if (finding.ruleId === "high_utilisation") {
    return 3;
  }
  if (finding.ruleId === "payment_management_risk") {
    return 4;
  }
  return 5;
}

export function getPriorityLabel(tier: number): PriorityLabel {
  return TIER_LABELS[tier] ?? "Priority 5: Credit Enquiry Review";
}

function getSeverityWeight(severity: UnrankedFinding["severity"]): number {
  switch (severity) {
    case "high":
      return 1;
    case "medium":
      return 2;
    case "low":
      return 3;
  }
}

/**
 * Sort findings deterministically and assign 1-based priorityRank.
 */
export function rankDiagnosisFindings(
  findings: UnrankedFinding[],
  profile: CreditProfile,
): DiagnosisFinding[] {
  const sorted = [...findings].sort((a, b) => {
    const tierDiff = getPriorityTier(a, profile) - getPriorityTier(b, profile);
    if (tierDiff !== 0) return tierDiff;

    const severityDiff =
      getSeverityWeight(a.severity) - getSeverityWeight(b.severity);
    if (severityDiff !== 0) return severityDiff;

    const subOrderA = ACCURACY_RULE_SUBORDER[a.ruleId] ?? 99;
    const subOrderB = ACCURACY_RULE_SUBORDER[b.ruleId] ?? 99;
    if (subOrderA !== subOrderB) return subOrderA - subOrderB;

    return a.id.localeCompare(b.id);
  });

  return sorted.map((finding, index) => ({
    ...finding,
    priorityRank: index + 1,
  }));
}
