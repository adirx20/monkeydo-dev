import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionWorkbench } from '@/components/actions/ActionWorkbench/ActionWorkbench';
import { SamplePreview } from '@/components/actions/SamplePreview/SamplePreview';
import { Badge } from '@/components/ui/Badge/Badge';
import { fetchActionBySlug } from '@/features/actions/actions-db';
import { getActionUIMetadata } from '@/features/actions/action-ui-metadata';
import { hasHandler } from '@/features/actions/handlers/handler-slugs';
import '../../page-header.css';
import './action-detail.css';

// This page reads cookie-aware Supabase data (and lives behind the protected
// dashboard layout, which itself calls cookies()), so it cannot be statically
// prerendered. Force the route into the dynamic render path so cookies() is
// always called inside a real request scope.
export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const { slug } = await params;
  const action = await fetchActionBySlug(slug);
  if (!action) return { title: 'פעולה לא נמצאה' };
  return {
    title: action.displayName,
    description: action.displayDescription,
  };
};

const ActionDetailPage = async ({ params }: PageProps) => {
  const { slug } = await params;
  const action = await fetchActionBySlug(slug);

  if (!action) {
    notFound();
  }

  const isAvailable = action.status === 'available';
  const isComingSoon = action.status === 'coming-soon';
  const isDisabled = action.status === 'disabled';
  const handlerExists = hasHandler(action.slug);
  const enabled = isAvailable && handlerExists;

  const uiMetadata = getActionUIMetadata(action.slug);

  return (
    <div className="action-detail">
      <nav className="action-detail__breadcrumb" aria-label="נתיב ניווט">
        <Link href="/actions">פעולות</Link>
        <span aria-hidden="true">/</span>
        <span>{action.displayName}</span>
      </nav>

      <header className="page-header action-detail__hero">
        <span className="page-header__eyebrow">פעולה</span>
        <div className="page-header__row">
          <h1 className="page-header__title">{action.displayName}</h1>
          <div className="action-detail__meta">
            <Badge tone={enabled ? 'banana' : 'neutral'}>
              {isAvailable
                ? `הפעולה עולה ${action.creditCost} בננות`
                : 'בקרוב'}
            </Badge>
          </div>
        </div>
        <p className="page-header__lede">{action.displayDescription}</p>

        {uiMetadata ? (
          <div className="action-detail__meta-row" role="group" aria-label="פרטי הפעולה">
            <span className="action-detail__meta-pill">
              <span className="action-detail__meta-pill-icon" aria-hidden="true">
                ⏱
              </span>
              <span>{uiMetadata.estimatedTimeLabel}</span>
            </span>
            <span className="action-detail__meta-pill">
              <span className="action-detail__meta-pill-icon" aria-hidden="true">
                ◆
              </span>
              <span>{uiMetadata.resultTypeLabel}</span>
            </span>
          </div>
        ) : null}

        {isComingSoon || isDisabled ? (
          <div className="action-detail__notice action-detail__notice--soon" role="status">
            הפעולה הזו עדיין לא זמינה.
          </div>
        ) : !handlerExists ? (
          <div className="action-detail__notice action-detail__notice--info" role="status">
            הפעולה הזו תתחבר בקרוב.
          </div>
        ) : null}
      </header>

      {uiMetadata ? (
        <section className="action-detail__value-grid" aria-label="הסבר על הפעולה">
          <article className="action-detail__value-card">
            <span className="action-detail__value-num" aria-hidden="true">01</span>
            <span className="action-detail__value-label">מה זה עושה</span>
            <p className="action-detail__value-text">{uiMetadata.whatItDoes}</p>
          </article>
          <article className="action-detail__value-card">
            <span className="action-detail__value-num" aria-hidden="true">02</span>
            <span className="action-detail__value-label">מה צריך להכניס</span>
            <p className="action-detail__value-text">{uiMetadata.whatToEnter}</p>
          </article>
          <article className="action-detail__value-card">
            <span className="action-detail__value-num" aria-hidden="true">03</span>
            <span className="action-detail__value-label">מה מקבלים</span>
            <p className="action-detail__value-text">{uiMetadata.whatYouGet}</p>
          </article>
        </section>
      ) : null}

      {uiMetadata?.sampleOutput ? (
        <SamplePreview output={uiMetadata.sampleOutput} />
      ) : null}

      <ActionWorkbench
        action={action}
        enabled={enabled}
        sampleInput={uiMetadata?.sampleInput}
      />
    </div>
  );
};

export default ActionDetailPage;
