import Link from 'next/link';
import type { ActionConfig } from '@/features/actions/action-types';
import { getActionUIMetadata } from '@/features/actions/action-ui-metadata';
import { Badge } from '@/components/ui/Badge/Badge';
import { formatCredits } from '@/lib/utils/format';
import './ActionCard.css';

interface ActionCardProps {
  action: ActionConfig;
}

const INPUT_LABEL: Record<ActionConfig['inputType'], string> = {
  text: 'טקסט מודבק',
  file: 'קובץ',
  'file-pdf': 'קובץ PDF',
  'file-image': 'קובץ תמונה',
  'file-any': 'קובץ',
  url: 'כתובת URL',
};

export const ActionCard = ({ action }: ActionCardProps) => {
  const isAvailable = action.status === 'available';
  const meta = getActionUIMetadata(action.slug);
  const hasMeta = Boolean(meta?.resultTypeLabel || meta?.estimatedTimeLabel);

  const cardClasses = [
    'action-card',
    `action-card--cat-${action.category}`,
    !isAvailable ? 'action-card--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <article className={cardClasses}>
      <header className="action-card__header">
        <span className="action-card__category">{action.displayCategory}</span>
        {!isAvailable ? (
          <Badge tone="neutral">בקרוב</Badge>
        ) : (
          <Badge tone="banana">{formatCredits(action.creditCost)}</Badge>
        )}
      </header>

      <div className="action-card__body">
        <h3 className="action-card__title">{action.displayName}</h3>
        <p className="action-card__description">{action.displayDescription}</p>
      </div>

      {hasMeta ? (
        <dl className="action-card__meta" aria-label="פרטי פעולה">
          {meta?.resultTypeLabel ? (
            <div className="action-card__meta-row">
              <dt className="action-card__meta-icon" aria-hidden="true">
                ◇
              </dt>
              <dd className="action-card__meta-text">
                <span className="action-card__meta-label">תוצאה:</span>{' '}
                <span className="action-card__meta-value">{meta.resultTypeLabel}</span>
              </dd>
            </div>
          ) : null}
          {meta?.estimatedTimeLabel ? (
            <div className="action-card__meta-row">
              <dt className="action-card__meta-icon" aria-hidden="true">
                ⏱
              </dt>
              <dd className="action-card__meta-text">
                <span className="action-card__meta-label">זמן משוער:</span>{' '}
                <span className="action-card__meta-value">{meta.estimatedTimeLabel}</span>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <footer className="action-card__footer">
        <span className="action-card__input">
          <span className="action-card__input-label">קלט</span>
          <span className="action-card__input-value">{INPUT_LABEL[action.inputType]}</span>
        </span>
        <span className="action-card__cta" aria-hidden="true">
          {isAvailable ? 'פתח ←' : 'בקרוב'}
        </span>
      </footer>
    </article>
  );

  if (!isAvailable) {
    return <div className="action-card__wrap">{content}</div>;
  }

  return (
    <Link className="action-card__wrap" href={`/actions/${action.slug}`}>
      {content}
    </Link>
  );
};
