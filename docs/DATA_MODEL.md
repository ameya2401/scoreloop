# Data Model

All domain structures are defined in TypeScript (`lib/types.ts`) and stored locally in `localStorage`.

## Core Types

### 1. User Credit Profile (`CreditProfile`)

```typescript
export type PaymentBehaviour =
  | 'always_on_time'
  | 'occasional_delay'
  | 'recent_missed_payment'
  | 'minimum_due_only'
  | 'unsure_or_misreported';

export type DiscrepancyType =
  | 'none'
  | 'paid_loan_showing_active'
  | 'unknown_account'
  | 'incorrect_late_payment'
  | 'unknown_enquiry';

export interface ReportedAccountNote {
  accountType: string; // e.g., "Personal Loan", "Credit Card"
  reportedStatus: 'active' | 'overdue' | 'closed_with_balance' | 'unknown';
  reportedOutstandingInr: number;
  userStatedSituation: string; // Non-PII summary only
}

export interface CreditProfile {
  id: string;
  label: string; // e.g., "My Profile" or "Rohan (Fictional Demo)"
  isDemo: boolean;
  creditScore?: number; // Optional, 300-900
  creditCardLimitInr: number;
  outstandingCardBalanceInr: number;
  paymentBehaviour: PaymentBehaviour;
  recentEnquiriesCount: number;
  discrepancyType: DiscrepancyType;
  reportedAccount?: ReportedAccountNote;
  updatedAt: string; // ISO timestamp
}
```

### 2. Diagnosis & Findings (`DiagnosisFinding`)

```typescript
export type IssueCategory = 'behavioural' | 'report_accuracy';
export type SeverityLevel = 'high' | 'medium' | 'low';

export type RuleId =
  | 'high_utilisation'
  | 'payment_management_risk'
  | 'paid_loan_showing_active'
  | 'unknown_account'
  | 'incorrect_late_payment'
  | 'concerning_enquiries';

export interface DiagnosisFinding {
  id: string;
  ruleId: RuleId;
  category: IssueCategory;
  severity: SeverityLevel;
  priorityRank: number; // 1 = highest priority
  title: string;
  whyItMatters: string;
  evidenceFromInput: string;
  recommendedNextAction: string;
  supportingInformation: string;
  followUpSuggestion: string;
}
```

### 3. Recommendations & Executable Actions (`ActionItem`)

```typescript
export type ActionKind = 'utilisation_paydown' | 'dispute_filing' | 'payment_habit' | 'enquiry_pause';
export type ActionStatus = 'pending' | 'completed';

export interface ActionItem {
  id: string;
  findingId: string;
  kind: ActionKind;
  title: string;
  description: string;
  evidenceChecklist?: string[];
  disputeDraft?: string;
  status: ActionStatus;
  completedAt?: string; // ISO timestamp
}
```

### 4. Dispute Tracking (`DisputeRecord`)

```typescript
export type DisputeStatus =
  | 'not_started'
  | 'evidence_gathered'
  | 'submitted'
  | 'under_review'
  | 'resolved';

export interface DisputeRecord {
  status: DisputeStatus;
  fieldToCheck: string;
  submissionDate?: string; // YYYY-MM-DD
  regulatoryCheckpointDate?: string; // submissionDate + 30 calendar days
  followUpDate?: string; // YYYY-MM-DD
  notes?: string;
}
```

### 5. Report Recheck Verification (`ReportRecheckRecord`)

```typescript
export type RecheckOutcome = 'pending' | 'corrected' | 'unchanged' | 'rejected';

export interface ReportRecheckRecord {
  rechecked: boolean;
  recheckedDate?: string; // YYYY-MM-DD
  outcome: RecheckOutcome;
  summaryNote?: string;
}
```

### 6. Persisted Workspace State (`ScoreLoopState`)

```typescript
export type ExperimentVariant = 'A_all_together' | 'B_top_priority_first';

export interface ScoreLoopState {
  version: 1;
  profile: CreditProfile | null;
  targetUtilisationPercent: number; // Default 30, range 5-50
  actionStatuses: Record<string, { status: ActionStatus; completedAt?: string }>;
  dispute: DisputeRecord;
  recheck: ReportRecheckRecord;
  experimentVariant: ExperimentVariant;
}
```
