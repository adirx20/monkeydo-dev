import type { Metadata } from 'next';
import { CreditBalance } from '@/components/credits/CreditBalance/CreditBalance';
import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { fetchActiveCreditPackages } from '@/features/billing/credit-packages-db';
import {
  fetchRecentCreditTransactions,
  getCreditsUsedThisMonth,
} from '@/features/credits/credits-db';
import { getCurrentProfile } from '@/features/profiles/profiles-db';
import type { CreditTransactionType } from '@/features/credits/credits.types';
import { formatNumber, formatPrice, formatRelativeTime } from '@/lib/utils/format';
import '../page-header.css';
import './billing.css';

export const metadata: Metadata = {
  title: 'חיוב ובננות',
};

// User-facing labels for the ledger.
// reserve = the moment the user's balance is actually debited (we call it
//   "חיוב על פעולה" in the UI so it matches the user's mental model).
// charge = the matching confirmation row after the action succeeds (amount=0;
//   we call it "אישור הרצה" since reserve already moved the money).
// refund = bananas returned when an action failed after reserve.
const TXN_KIND_LABEL: Record<CreditTransactionType, string> = {
  purchase: 'רכישת בננות',
  bonus: 'בונוס',
  reserve: 'חיוב על פעולה',
  charge: 'אישור הרצה',
  refund: 'החזר על פעולה שנכשלה',
  adjustment: 'התאמת חשבון',
};

const BillingPage = async () => {
  const [profile, usedThisMonth, packages, transactions] = await Promise.all([
    getCurrentProfile(),
    getCreditsUsedThisMonth(),
    fetchActiveCreditPackages(),
    fetchRecentCreditTransactions(10),
  ]);

  const balance = {
    availableCredits: profile?.creditBalance ?? 0,
    usedThisMonth,
  };
  const highlightIndex = packages.length > 1 ? 1 : 0;

  return (
    <div className="billing">
      <header className="page-header">
        <span className="page-header__eyebrow">חיוב ובננות</span>
        <div className="page-header__row">
          <h1 className="page-header__title">בננות וחשבוניות</h1>
        </div>
        <p className="page-header__lede">
          טוענים את היתרה ומורידים חשבוניות. הבננות לא פגות תוקף.
        </p>
      </header>

      <section className="billing__explainer" aria-label="איך בננות עובדות">
        <h2 className="billing__explainer-title">איך בננות עובדות?</h2>
        <p className="billing__explainer-lede">
          בננות משמשות להרצת פעולות. החיוב מתבצע רק כשפעולה רצה בפועל. אם פעולה נכשלת
          אחרי חיוב ראשוני, הבננות מוחזרות לחשבון.
        </p>
        <ul className="billing__explainer-points">
          <li className="billing__explainer-point">
            <span className="billing__explainer-icon" aria-hidden="true">◆</span>
            <span>פעולות קצרות מתחילות מכמה בננות בלבד.</span>
          </li>
          <li className="billing__explainer-point">
            <span className="billing__explainer-icon" aria-hidden="true">⊙</span>
            <span>כל תוצאה נשמרת בהיסטוריה ואפשר להעתיק או להוריד אותה שוב.</span>
          </li>
          <li className="billing__explainer-point">
            <span className="billing__explainer-icon" aria-hidden="true">◊</span>
            <span>רכישת בננות תיפתח בהמשך.</span>
          </li>
        </ul>
      </section>

      <div className="billing__top">
        <CreditBalance balance={balance} />

        <div className="billing__packs">
          <div className="billing__packs-head">
            <h2 className="billing__packs-title">רכישת בננות</h2>
            <span className="billing__packs-meta">רכישת בננות תיפתח בהמשך.</span>
          </div>
          <ul className="billing__packs-list">
            {packages.map((pack, index) => {
              const highlight = index === highlightIndex;
              return (
                <li
                  className={`billing__pack${highlight ? ' billing__pack--highlight' : ''}`}
                  key={pack.id}
                >
                  <div className="billing__pack-info">
                    <span className="billing__pack-credits">
                      {formatNumber(pack.credits)} בננות
                    </span>
                    <span className="billing__pack-rate">{pack.displayName}</span>
                  </div>
                  <div className="billing__pack-cta">
                    <span className="billing__pack-price">
                      {formatPrice(pack.priceCents, pack.currency)}
                    </span>
                    <Button
                      variant={highlight ? 'primary' : 'secondary'}
                      size="sm"
                      disabled
                    >
                      קנייה
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <section className="page-section">
        <div className="page-section__head">
          <h2 className="page-section__title">פעילות חשבון אחרונה</h2>
          {transactions.length > 0 ? (
            <Badge tone="neutral">{transactions.length} תנועות</Badge>
          ) : null}
        </div>
        <p className="page-section__subtitle">
          כל הרצה יוצרת שתי שורות: חיוב על הפעולה ואישור הרצה שמסמן שהתוצאה הופקה. אם פעולה
          נכשלת, נוסיף גם שורת החזר.
        </p>

        {transactions.length === 0 ? (
          <EmptyState
            icon={<span aria-hidden="true">◊</span>}
            title="עדיין אין תנועות בננות."
            description="ברגע שתפעיל פעולה ראשונה, התנועות יופיעו כאן עם פירוט מלא."
          />
        ) : (
          <ol className="billing__txns" aria-label="פעילות חשבון אחרונה">
            {transactions.map((txn) => {
              const isCredit = txn.amount > 0;
              return (
                <li className="billing__txn" key={txn.id}>
                  <div className="billing__txn-meta">
                    <span className={`billing__txn-kind billing__txn-kind--${txn.type}`}>
                      {TXN_KIND_LABEL[txn.type] ?? txn.type}
                    </span>
                    <span className="billing__txn-desc">{txn.reason}</span>
                    <span className="billing__txn-time">
                      {formatRelativeTime(txn.createdAt)}
                    </span>
                  </div>
                  <div className="billing__txn-amounts">
                    <span
                      className={`billing__txn-amount${
                        isCredit ? ' billing__txn-amount--positive' : ''
                      }`}
                    >
                      {isCredit ? '+' : ''}
                      {txn.amount} בננות
                    </span>
                    {txn.balanceAfter !== null ? (
                      <span className="billing__txn-balance">
                        יתרה: {txn.balanceAfter}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
};

export default BillingPage;
