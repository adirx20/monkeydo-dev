import type { Metadata } from 'next';
import { ActionGrid } from '@/components/actions/ActionGrid/ActionGrid';
import { ActionsCatalogClient } from '@/components/actions/ActionsCatalogClient/ActionsCatalogClient';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { fetchActiveActions } from '@/features/actions/actions-db';
import '../page-header.css';
import './actions.css';

// `fetchActiveActions` uses the cookie-aware Supabase server client. The page
// must render inside a real request scope — never at build / prerender time.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'פעולות',
};

const TRUST_CHIPS: readonly string[] = [
  'חיוב רק בהרצה',
  'תוצאות נשמרות בהיסטוריה',
  'אפשר להעתיק ולהוריד תוצאות',
];

const ActionsPage = async () => {
  const all = await fetchActiveActions();
  const available = all.filter((action) => action.status === 'available');
  const coming = all.filter((action) => action.status === 'coming-soon');

  return (
    <div className="actions-catalog">
      <header className="page-header actions-catalog__hero">
        <span className="page-header__eyebrow">קטלוג פעולות</span>
        <div className="page-header__row">
          <h1 className="page-header__title">איזו פעולה הקוף עושה בשבילך?</h1>
        </div>
        <p className="page-header__lede">
          בחר כלי, הכנס קלט, וקבל תוצאה מוכנה לשימוש. פעולות זמינות מחייבות בננות רק
          אחרי הרצה בפועל.
        </p>
        <ul className="actions-catalog__trust" aria-label="עקרונות תפעול">
          {TRUST_CHIPS.map((chip) => (
            <li className="actions-catalog__trust-chip" key={chip}>
              <span className="actions-catalog__trust-icon" aria-hidden="true">
                ◆
              </span>
              <span>{chip}</span>
            </li>
          ))}
        </ul>
      </header>

      {available.length > 0 ? (
        <ActionsCatalogClient actions={available} />
      ) : (
        <EmptyState
          icon={<span aria-hidden="true">◇</span>}
          title="אין כרגע פעולות זמינות."
          description="הקטלוג מתעדכן באופן רציף — חזור בקרוב לפעולות חדשות."
        />
      )}

      {coming.length > 0 ? (
        <section className="actions-catalog__coming-soon" aria-label="פעולות בקרוב">
          <header className="actions-catalog__coming-soon-head">
            <h2 className="actions-catalog__coming-soon-title">בקרוב</h2>
            <p className="actions-catalog__coming-soon-helper">
              פעולות שנמצאות בתכנון וייפתחו בהמשך.
            </p>
          </header>
          <ActionGrid actions={coming} />
        </section>
      ) : null}
    </div>
  );
};

export default ActionsPage;
