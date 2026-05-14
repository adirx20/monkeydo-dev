import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionGrid } from '@/components/actions/ActionGrid/ActionGrid';
import { CreditBalance } from '@/components/credits/CreditBalance/CreditBalance';
import { Badge, type BadgeTone } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { fetchActiveActions } from '@/features/actions/actions-db';
import { getActionUIMetadata } from '@/features/actions/action-ui-metadata';
import { getCurrentProfile } from '@/features/profiles/profiles-db';
import { getCreditsUsedThisMonth } from '@/features/credits/credits-db';
import {
  extractRunText,
  fetchActionRunsForCurrentUser,
  type ActionRun,
} from '@/features/history/action-runs-db';
import type { ActionConfig } from '@/features/actions/action-types';
import { formatNumber, formatRelativeTime } from '@/lib/utils/format';
import type { ActionRunStatus } from '@/types/database.types';
import '../page-header.css';
import './dashboard.css';

export const metadata: Metadata = {
  title: 'סקירה כללית',
};

const STATUS_LABEL: Record<ActionRunStatus, string> = {
  pending: 'ממתין',
  running: 'הקוף עובד',
  completed: 'הושלם',
  failed: 'נכשל',
  refunded: 'הוחזר',
};

const STATUS_TONE: Record<ActionRunStatus, BadgeTone> = {
  pending: 'neutral',
  running: 'banana',
  completed: 'success',
  failed: 'danger',
  refunded: 'secondary',
};

// Trim long output for the activity preview line. Pure presentation.
const PREVIEW_CHARS = 110;
const previewFromOutput = (output: ActionRun['output']): string | null => {
  const text = extractRunText(output);
  if (!text) return null;
  if (text.length <= PREVIEW_CHARS) return text;
  return `${text.slice(0, PREVIEW_CHARS).trimEnd()}…`;
};

// Pick the first display name; fall back to the slug if the action was
// removed from the active catalog.
const greetingFromName = (rawName: string | null | undefined): string => {
  const firstName = (rawName ?? '').trim().split(/\s+/)[0];
  return firstName
    ? `שלום ${firstName}, מה הקוף עושה בשבילך היום?`
    : 'מה הקוף עושה בשבילך היום?';
};

type RecommendationReason = 'starter' | 'last';

interface Recommendation {
  action: ActionConfig;
  reason: RecommendationReason;
}

// Deterministic recommendation rule — no AI talk, no fake personalization.
// 1. Prefer an active action the user has NOT run yet (cheapest first).
// 2. Otherwise, fall back to the user's most recent action if still active.
// 3. Otherwise, cheapest available action.
const pickRecommendation = (
  activeActions: readonly ActionConfig[],
  runs: readonly ActionRun[],
): Recommendation | null => {
  const runSlugs = new Set(runs.map((run) => run.actionSlug));
  const available = activeActions.filter((action) => action.status === 'available');

  if (available.length === 0) return null;

  const unrun = available
    .filter((action) => !runSlugs.has(action.slug))
    .slice()
    .sort((a, b) => a.creditCost - b.creditCost);

  if (unrun.length > 0) {
    return { action: unrun[0], reason: 'starter' };
  }

  if (runs.length > 0) {
    const lastSlug = runs[0].actionSlug;
    const lastAction = available.find((action) => action.slug === lastSlug);
    if (lastAction) {
      return { action: lastAction, reason: 'last' };
    }
  }

  const cheapest = available
    .slice()
    .sort((a, b) => a.creditCost - b.creditCost)[0];
  return { action: cheapest, reason: 'starter' };
};

const RECOMMENDATION_HELPER: Record<RecommendationReason, string> = {
  starter: 'בחרנו פעולה פשוטה ומהירה כדי שתראה איך מאנקי דו עובד.',
  last: 'הפעולה האחרונה שעבדת איתה.',
};

// "Try next" — actions other than the highlighted recommendation, with
// not-yet-run items first and cheaper items first within each group.
const pickTryNext = (
  activeActions: readonly ActionConfig[],
  runs: readonly ActionRun[],
  excludeSlug: string | undefined,
  limit = 3,
): readonly ActionConfig[] => {
  const runSlugs = new Set(runs.map((run) => run.actionSlug));
  return activeActions
    .filter((action) => action.status === 'available')
    .filter((action) => action.slug !== excludeSlug)
    .slice()
    .sort((a, b) => {
      const aRun = runSlugs.has(a.slug) ? 1 : 0;
      const bRun = runSlugs.has(b.slug) ? 1 : 0;
      if (aRun !== bRun) return aRun - bRun;
      return a.creditCost - b.creditCost;
    })
    .slice(0, limit);
};

const DashboardPage = async () => {
  // Fetch up to 20 runs so the recommendation logic sees enough history;
  // we still only display 5 in the preview list.
  const [profile, usedThisMonth, allActions, allRecentRuns] = await Promise.all([
    getCurrentProfile(),
    getCreditsUsedThisMonth(),
    fetchActiveActions(),
    fetchActionRunsForCurrentUser(20),
  ]);

  const actionsBySlug = new Map(allActions.map((action) => [action.slug, action]));
  const availableActions = allActions.filter((action) => action.status === 'available');

  const recommendation = pickRecommendation(allActions, allRecentRuns);
  const tryNext = pickTryNext(allActions, allRecentRuns, recommendation?.action.slug, 3);
  const displayRuns = allRecentRuns.slice(0, 5);

  const balance = {
    availableCredits: profile?.creditBalance ?? 0,
    usedThisMonth,
  };

  const greeting = greetingFromName(profile?.fullName);

  const recentMostRecent = allRecentRuns[0];
  const lastSlugStillActive =
    recentMostRecent && actionsBySlug.has(recentMostRecent.actionSlug)
      ? recentMostRecent.actionSlug
      : null;

  // Primary CTA logic: continue last action if its slug is still in the active
  // catalog; otherwise jump to the recommended action; otherwise no primary CTA.
  const primaryCta = lastSlugStillActive
    ? { text: 'המשך מהפעולה האחרונה', href: `/actions/${lastSlugStillActive}` }
    : recommendation
      ? { text: 'התחל מפעולה מומלצת', href: `/actions/${recommendation.action.slug}` }
      : null;

  const cheapestAvailable = availableActions
    .slice()
    .sort((a, b) => a.creditCost - b.creditCost)[0];

  const recommendationMeta = recommendation
    ? getActionUIMetadata(recommendation.action.slug)
    : null;

  return (
    <div className="dashboard">
      <header className="dashboard__hero">
        <div className="dashboard__hero-body">
          <span className="dashboard__hero-eyebrow">
            <span aria-hidden="true" className="dashboard__hero-eyebrow-bar" />
            MonkeyDo · סקירה כללית
          </span>
          <h1 className="dashboard__hero-title">{greeting}</h1>
          <p className="dashboard__hero-lede">
            בחר פעולה, הדבק קלט, וקבל תוצאה מוכנה לשימוש תוך כמה שניות. החיוב מתבצע רק
            כשפעולה רצה בפועל.
          </p>
          <div className="dashboard__hero-actions">
            {primaryCta ? (
              <Link href={primaryCta.href}>
                <Button variant="primary" size="lg">
                  {primaryCta.text}
                </Button>
              </Link>
            ) : null}
            <Link href="/actions">
              <Button variant="secondary" size="lg">
                כל הפעולות
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="dashboard__summary-strip" aria-label="סיכום פעילות">
        <div className="dashboard__summary-item">
          <span className="dashboard__summary-label">פעולות זמינות</span>
          <span className="dashboard__summary-value">{availableActions.length}</span>
        </div>
        <div className="dashboard__summary-item">
          <span className="dashboard__summary-label">בננות בשימוש החודש</span>
          <span className="dashboard__summary-value">{formatNumber(usedThisMonth)}</span>
        </div>
        {cheapestAvailable ? (
          <div className="dashboard__summary-item">
            <span className="dashboard__summary-label">פעולה זולה ביותר</span>
            <span className="dashboard__summary-value">
              {cheapestAvailable.creditCost} בננות
            </span>
          </div>
        ) : null}
      </section>

      <section className="dashboard__layout-row">
        <div className="dashboard__balance-cell">
          <CreditBalance balance={balance} />
        </div>

        {recommendation ? (
          <article
            className="dashboard__recommended-tool"
            aria-label="פעולה מומלצת להתחלה"
          >
            <header className="dashboard__recommended-head">
              <span className="dashboard__recommended-eyebrow">פעולה טובה להתחלה</span>
              <h2 className="dashboard__recommended-title">
                {recommendation.action.displayName}
              </h2>
              <p className="dashboard__recommended-helper">
                {RECOMMENDATION_HELPER[recommendation.reason]}
              </p>
            </header>

            <p className="dashboard__recommended-description">
              {recommendation.action.displayDescription}
            </p>

            <div className="dashboard__recommended-meta">
              <span className="dashboard__recommended-meta-pill">
                <span aria-hidden="true">◆</span>
                <span>{recommendation.action.creditCost} בננות להרצה</span>
              </span>
              {recommendationMeta?.estimatedTimeLabel ? (
                <span className="dashboard__recommended-meta-pill">
                  <span aria-hidden="true">⏱</span>
                  <span>{recommendationMeta.estimatedTimeLabel}</span>
                </span>
              ) : null}
              {recommendationMeta?.resultTypeLabel ? (
                <span className="dashboard__recommended-meta-pill">
                  <span aria-hidden="true">◇</span>
                  <span>{recommendationMeta.resultTypeLabel}</span>
                </span>
              ) : null}
            </div>

            <div className="dashboard__recommended-actions">
              <Link href={`/actions/${recommendation.action.slug}`}>
                <Button variant="primary" size="md">
                  פתח פעולה
                </Button>
              </Link>
            </div>
          </article>
        ) : (
          <article
            className="dashboard__recommended-tool dashboard__recommended-tool--empty"
            aria-label="פעולה מומלצת"
          >
            <header className="dashboard__recommended-head">
              <span className="dashboard__recommended-eyebrow">פעולה טובה להתחלה</span>
              <h2 className="dashboard__recommended-title">בקרוב</h2>
              <p className="dashboard__recommended-helper">
                אין כרגע פעולות זמינות. חזור בקרוב — אנחנו מוסיפים פעולות חדשות באופן רציף.
              </p>
            </header>
          </article>
        )}
      </section>

      <section className="dashboard__activity-preview" aria-label="פעילות אחרונה">
        <header className="dashboard__activity-head">
          <h2 className="dashboard__activity-title">פעילות אחרונה</h2>
          <Link className="dashboard__activity-link" href="/history">
            לכל הפעילות ←
          </Link>
        </header>

        {displayRuns.length === 0 ? (
          <EmptyState
            icon={<span aria-hidden="true">⊙</span>}
            title="עדיין אין הרצות"
            description="בחר פעולה ראשונה ותראה כאן את הפעילות שלך."
            action={
              recommendation ? (
                <Link href={`/actions/${recommendation.action.slug}`}>
                  <Button variant="primary" size="sm">
                    פתח פעולה מומלצת
                  </Button>
                </Link>
              ) : (
                <Link href="/actions">
                  <Button variant="primary" size="sm">
                    עיון בפעולות
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <ul className="dashboard__activity-list">
            {displayRuns.map((run) => {
              const action = actionsBySlug.get(run.actionSlug);
              const status = run.status;
              const preview = previewFromOutput(run.output);
              return (
                <li className="dashboard__activity-item" key={run.id}>
                  <div className="dashboard__activity-item-row">
                    <div className="dashboard__activity-item-meta">
                      <span className="dashboard__activity-item-title">
                        {action?.displayName ?? run.actionSlug}
                      </span>
                      <span className="dashboard__activity-item-time">
                        {formatRelativeTime(run.createdAt)}
                      </span>
                    </div>
                    <Badge tone={STATUS_TONE[status] ?? 'neutral'}>
                      {STATUS_LABEL[status] ?? status}
                    </Badge>
                  </div>
                  {preview ? (
                    <p className="dashboard__activity-item-preview">{preview}</p>
                  ) : null}
                  <div className="dashboard__activity-item-footer">
                    <span className="dashboard__activity-item-cost">
                      {run.creditsCharged > 0
                        ? `${run.creditsCharged} בננות`
                        : status === 'refunded'
                          ? `הוחזרו ${run.creditsReserved} בננות`
                          : 'ללא חיוב'}
                    </span>
                    <Link className="dashboard__activity-item-link" href="/history">
                      פתח בהיסטוריה ←
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {tryNext.length > 0 ? (
        <section className="page-section">
          <div className="dashboard__section-head">
            <div>
              <h2 className="page-section__title">פעולות שכדאי לנסות</h2>
              <p className="page-section__subtitle">
                התחל מפעולות קצרות וזולות, ואז עבור לפעולות מתקדמות יותר.
              </p>
            </div>
          </div>
          <ActionGrid actions={tryNext} />
        </section>
      ) : null}
    </div>
  );
};

export default DashboardPage;
