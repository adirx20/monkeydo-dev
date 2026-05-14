import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { HistoryItem } from '@/components/history/HistoryItem/HistoryItem';
import { fetchActiveActions } from '@/features/actions/actions-db';
import {
  extractRunText,
  fetchActionRunsForCurrentUser,
  type ActionRun,
} from '@/features/history/action-runs-db';
import '../page-header.css';
import './history.css';

export const metadata: Metadata = {
  title: 'היסטוריית פעולות',
};

type Bucket = 'today' | 'yesterday' | 'week' | 'earlier';

const BUCKET_LABEL: Record<Bucket, string> = {
  today: 'היום',
  yesterday: 'אתמול',
  week: 'השבוע',
  earlier: 'מוקדם יותר',
};

const BUCKET_ORDER: readonly Bucket[] = ['today', 'yesterday', 'week', 'earlier'];

const startOfLocalDay = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const groupByBucket = (
  runs: readonly ActionRun[],
): Record<Bucket, ActionRun[]> => {
  const now = new Date();
  const today = startOfLocalDay(now);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const groups: Record<Bucket, ActionRun[]> = {
    today: [],
    yesterday: [],
    week: [],
    earlier: [],
  };

  for (const run of runs) {
    const createdAt = new Date(run.createdAt);
    if (createdAt >= today) {
      groups.today.push(run);
    } else if (createdAt >= yesterday) {
      groups.yesterday.push(run);
    } else if (createdAt >= weekAgo) {
      groups.week.push(run);
    } else {
      groups.earlier.push(run);
    }
  }

  return groups;
};

const HistoryPage = async () => {
  const [runs, allActions] = await Promise.all([
    fetchActionRunsForCurrentUser(50),
    fetchActiveActions(),
  ]);

  const actionsBySlug = new Map(allActions.map((a) => [a.slug, a]));
  const groups = groupByBucket(runs);

  return (
    <div className="history">
      <header className="page-header">
        <span className="page-header__eyebrow">היסטוריית הרצות</span>
        <div className="page-header__row">
          <h1 className="page-header__title">הפעילות שלך</h1>
        </div>
        <p className="page-header__lede">
          כל פעולה שהקוף הריץ נשמרת כאן — לחץ על שורה כדי לראות את הקלט, התוצאה
          ופרטי החיוב. אפשר להעתיק תוצאה ולחזור לעמוד הפעולה במהירות.
        </p>
      </header>

      {runs.length === 0 ? (
        <EmptyState
          icon={<span aria-hidden="true">⊙</span>}
          title="עדיין אין הרצות."
          description="בחר פעולה ראשונה ותראה כאן את התוצאות שלך."
          action={
            <Link href="/actions">
              <Button variant="primary" size="md">
                עיון בפעולות
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="history__groups">
          {BUCKET_ORDER.map((bucket) => {
            const items = groups[bucket];
            if (items.length === 0) return null;
            return (
              <section
                className="history__group"
                key={bucket}
                aria-label={BUCKET_LABEL[bucket]}
              >
                <h2 className="history__group-title">
                  <span>{BUCKET_LABEL[bucket]}</span>
                  <span className="history__group-count">{items.length}</span>
                </h2>
                <ol className="history__list" aria-label="היסטוריית הרצות">
                  {items.map((run) => {
                    const action = actionsBySlug.get(run.actionSlug);
                    return (
                      <HistoryItem
                        key={run.id}
                        run={run}
                        actionDisplayName={action?.displayName ?? run.actionSlug}
                        hasActionPage={Boolean(action)}
                        inputText={extractRunText(run.input)}
                        outputText={extractRunText(run.output)}
                      />
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
