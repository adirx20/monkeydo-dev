export interface CreditBalance {
  availableCredits: number;
  usedThisMonth: number;
}

export type CreditTransactionType =
  | 'purchase'
  | 'bonus'
  | 'reserve'
  | 'charge'
  | 'refund'
  | 'adjustment';

export interface CreditTransaction {
  id: string;
  type: CreditTransactionType;
  amount: number;
  balanceAfter: number | null;
  reason: string;
  relatedRunId: string | null;
  createdAt: string;
}
