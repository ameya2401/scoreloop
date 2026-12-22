export type PaymentBehaviour =
  | "always_on_time"
  | "occasional_delay"
  | "recent_missed_payment"
  | "minimum_due_only"
  | "unsure_or_misreported";

export type DiscrepancyType =
  | "none"
  | "paid_loan_showing_active"
  | "incorrect_outstanding_balance"
  | "unknown_account"
  | "incorrect_late_payment"
  | "unknown_enquiry"
  | "settled_or_written_off";

export type ReportedStatus =
  | "active"
  | "overdue"
  | "closed_with_balance"
  | "settled"
  | "written_off"
  | "unknown";

export interface ReportedAccountNote {
  accountType: string;
  reportedStatus: ReportedStatus;
  reportedOutstandingInr: number;
  userStatedSituation: string;
}

export interface CreditProfile {
  id: string;
  label: string;
  isDemo: boolean;
  creditScore?: number;
  creditCardLimitInr: number;
  outstandingCardBalanceInr: number;
  overLimitExplanation?: string;
  paymentBehaviour: PaymentBehaviour;
  recentEnquiriesCount: number;
  consideringClosingOldestCard?: boolean;
  discrepancyType: DiscrepancyType;
  reportedAccount?: ReportedAccountNote;
  updatedAt: string;
}

export type IssueCategory = "behavioural" | "report_accuracy";
export type SeverityLevel = "high" | "medium" | "low";

export type RuleId =
  | "high_utilisation"
  | "payment_management_risk"
  | "paid_loan_showing_active"
  | "incorrect_outstanding_balance"
  | "unknown_account"
  | "incorrect_late_payment"
  | "unknown_enquiry"
  | "settled_or_written_off"
  | "oldest_card_closure_risk"
  | "concerning_enquiries";

export interface UtilisationSummary {
  percent: number | null;
  currentBalanceInr: number;
  creditLimitInr: number;
  targetPercent: number;
  targetBalanceInr: number;
  paydownNeededInr: number;
  isOverLimit: boolean;
}

export interface DiagnosisFinding {
  id: string;
  ruleId: RuleId;
  category: IssueCategory;
  severity: SeverityLevel;
  priorityRank: number;
  title: string;
  whyItMatters: string;
  evidenceFromInput: string;
  recommendedNextAction: string;
  supportingInformation: string;
  followUpSuggestion: string;
}

export type PriorityLabel =
  | "Priority 1: Verify Report Accuracy"
  | "Priority 2: Urgent Payment Action"
  | "Priority 3: Reduce High Utilisation"
  | "Priority 4: Payment Habits"
  | "Priority 5: Credit Enquiry Review"
  | "Priority 5: Long-Term Credit Hygiene";

export interface Recommendation {
  id: string;
  findingId: string;
  ruleId: RuleId;
  category: IssueCategory;
  severity: SeverityLevel;
  priority: number;
  priorityLabel: PriorityLabel;
  title: string;
  whyItMatters: string;
  relevantInput: string;
  recommendedAction: string;
  supportingInformation: string;
  steps: string[];
  suggestedFollowUp: string;
}

export interface DiagnosisSummary {
  totalIssues: number;
  accuracyIssuesCount: number;
  behaviouralIssuesCount: number;
  topPriorityRecommendation: Recommendation | null;
}

export interface DiagnosisResult {
  profileId: string;
  utilisation: UtilisationSummary;
  findings: DiagnosisFinding[];
  recommendations: Recommendation[];
  summary: DiagnosisSummary;
}

export type ActionStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "verification_needed"
  | "resolved"
  | "unable_to_resolve";

export interface ActionStatusEntry {
  status: ActionStatus;
  updatedAt?: string;
}

export type DisputeStatus =
  | "not_started"
  | "evidence_gathered"
  | "submitted"
  | "under_review"
  | "resolved"
  | "unable_to_resolve";

export interface DisputeRecord {
  status: DisputeStatus;
  discrepancyType: DiscrepancyType;
  fieldToCheck: string;
  lenderOrBureauName: string;
  accountType: string;
  reportedDiscrepancyText: string;
  correctInfoText: string;
  eventDate: string;
  supportingDocsText: string;
  customMessage?: string;
  evidenceChecked: Record<string, boolean>;
  submissionDate?: string;
  regulatoryCheckpointDate?: string;
  followUpDate?: string;
  lastReportReviewDate?: string;
  notes?: string;
}

export type RecheckAnswer = "yes" | "no" | "not_applicable";
export type RecheckOutcome =
  | "pending"
  | "corrected"
  | "partially_updated"
  | "unchanged"
  | "rejected";

export interface ReportRecheckRecord {
  rechecked: boolean;
  recheckCount: number;
  recheckedDate?: string;
  outcome: RecheckOutcome;
  accountChanged?: RecheckAnswer;
  markedClosed?: RecheckAnswer;
  outstandingCorrected?: RecheckAnswer;
  stillUnresolved?: "yes" | "no";
  disputeRejected?: "yes" | "no";
  summaryNote?: string;
}

export type ExperimentVariant = "A_all_together" | "B_top_priority_first";

export interface ScoreLoopState {
  version: 1;
  profile: CreditProfile | null;
  targetUtilisationPercent: number;
  statementDayOfMonth?: number;
  monthlyPaydownBudgetInr?: number;
  actionStatuses: Record<string, ActionStatusEntry>;
  dispute: DisputeRecord;
  recheck: ReportRecheckRecord;
  experimentVariant: ExperimentVariant;
}
