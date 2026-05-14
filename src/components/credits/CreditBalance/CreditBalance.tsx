import type { CreditBalance as CreditBalanceModel } from '@/features/credits/credits.types';
import { formatNumber } from '@/lib/utils/format';
import './CreditBalance.css';

interface CreditBalanceProps {
  balance: CreditBalanceModel;
  compact?: boolean;
}

export const CreditBalance = ({ balance, compact = false }: CreditBalanceProps) => {
  const variant = compact ? 'credit-balance--compact' : 'credit-balance--full';

  if (compact) {
    return (
      <div className={`credit-balance ${variant}`} aria-label="יתרת בננות">
        <span className="credit-balance__pulse anim-pulse-banana" aria-hidden="true" />
        <span className="credit-balance__value">{formatNumber(balance.availableCredits)}</span>
        <span className="credit-balance__unit">בננות</span>
      </div>
    );
  }

  return (
    <div className={`credit-balance ${variant}`} aria-label="יתרת בננות">
      <div className="credit-balance__header">
        <span className="credit-balance__label">יתרת בננות</span>
        <span
          className="credit-balance__pulse credit-balance__pulse--lg anim-pulse-banana"
          aria-hidden="true"
        />
      </div>
      <div className="credit-balance__amount">
        <span className="credit-balance__value credit-balance__value--lg">
          {formatNumber(balance.availableCredits)}
        </span>
        <span className="credit-balance__unit credit-balance__unit--lg">בננות</span>
      </div>
      <div className="credit-balance__meta">
        <span>נוצלו החודש</span>
        <strong>{formatNumber(balance.usedThisMonth)}</strong>
      </div>
    </div>
  );
};
