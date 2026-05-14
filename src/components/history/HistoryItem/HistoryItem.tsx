'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { Badge, type BadgeTone } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import type { ActionRun } from '@/features/history/action-runs-db';
import type { ActionRunStatus } from '@/types/database.types';
import { formatRelativeTime } from '@/lib/utils/format';
import './HistoryItem.css';

interface HistoryItemProps {
  run: ActionRun;
  actionDisplayName: string;
  hasActionPage: boolean;
  inputText: string | null;
  outputText: string | null;
}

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

const COPY_FEEDBACK_MS = 2400;

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_FEEDBACK_LABEL: Record<Exclude<CopyState, 'idle'>, string> = {
  copied: 'התוצאה הועתקה',
  failed: 'לא הצלחנו להעתיק. אפשר לסמן ולהעתיק ידנית.',
};

export const HistoryItem = ({
  run,
  actionDisplayName,
  hasActionPage,
  inputText,
  outputText,
}: HistoryItemProps) => {
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const detailsId = useId();
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) {
        clearTimeout(feedbackTimer.current);
      }
    };
  }, []);

  const toggle = (): void => {
    setOpen((previous) => !previous);
  };

  const flashFeedback = (next: Exclude<CopyState, 'idle'>): void => {
    setCopyState(next);
    if (feedbackTimer.current) {
      clearTimeout(feedbackTimer.current);
    }
    feedbackTimer.current = setTimeout(() => {
      setCopyState('idle');
    }, COPY_FEEDBACK_MS);
  };

  const handleCopy = async (): Promise<void> => {
    if (!outputText) return;
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard) {
        throw new Error('clipboard_unavailable');
      }
      await navigator.clipboard.writeText(outputText);
      flashFeedback('copied');
    } catch {
      flashFeedback('failed');
    }
  };

  const statusLabel = STATUS_LABEL[run.status] ?? run.status;
  const statusTone = STATUS_TONE[run.status] ?? 'neutral';
  const hasInput = typeof inputText === 'string' && inputText.length > 0;
  const hasOutput = typeof outputText === 'string' && outputText.length > 0;
  const isFailed = run.status === 'failed';
  const isRefunded = run.status === 'refunded';

  return (
    <li className="history__item">
      <button
        className="history__item-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={toggle}
      >
        <span className="history__item-meta">
          <span className="history__item-title">{actionDisplayName}</span>
          <span className="history__item-time">
            הופעלה {formatRelativeTime(run.createdAt)}
            {run.finishedAt
              ? ` · הסתיימה ${formatRelativeTime(run.finishedAt)}`
              : null}
          </span>
        </span>
        <span className="history__item-side">
          <Badge tone={statusTone}>{statusLabel}</Badge>
          <span className="history__item-cost">
            {run.creditsCharged > 0
              ? `${run.creditsCharged} בננות`
              : isRefunded
                ? `הוחזרו ${run.creditsReserved} בננות`
                : 'ללא חיוב'}
          </span>
          <span className="history__item-chevron" aria-hidden="true">
            {open ? '−' : '+'}
          </span>
        </span>
      </button>

      <div
        id={detailsId}
        className="history__item-details"
        hidden={!open}
        role="region"
        aria-label={`פרטי הרצה של ${actionDisplayName}`}
      >
        <dl className="history__detail-grid">
          <div className="history__detail-section">
            <dt className="history__detail-label">קלט</dt>
            <dd className="history__detail-content">
              {hasInput ? (
                <pre className="history__detail-text">{inputText}</pre>
              ) : (
                <p className="history__detail-empty">הקלט לא זמין להרצה הזו.</p>
              )}
            </dd>
          </div>

          <div className="history__detail-section">
            <dt className="history__detail-label">תוצאה</dt>
            <dd className="history__detail-content">
              {hasOutput ? (
                <pre className="history__detail-text">{outputText}</pre>
              ) : isFailed ? (
                <p className="history__detail-empty">
                  התוצאה לא הופקה — הרצה זו נכשלה.
                </p>
              ) : isRefunded ? (
                <p className="history__detail-empty">
                  התוצאה לא הופקה — הבננות הוחזרו.
                </p>
              ) : (
                <p className="history__detail-empty">
                  התוצאה לא זמינה להרצה הזו.
                </p>
              )}
            </dd>
          </div>

          {run.errorMessage ? (
            <div className="history__detail-section history__detail-section--error">
              <dt className="history__detail-label">פרטי שגיאה</dt>
              <dd className="history__detail-content">
                <p className="history__detail-error">{run.errorMessage}</p>
              </dd>
            </div>
          ) : null}
        </dl>

        <div
          className={`history__copy-feedback${
            copyState === 'idle' ? '' : ` history__copy-feedback--${copyState}`
          }`}
          role="status"
          aria-live="polite"
        >
          {copyState === 'idle' ? '' : COPY_FEEDBACK_LABEL[copyState]}
        </div>

        <div className="history__actions">
          {hasOutput ? (
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={handleCopy}
              aria-label="העתק את התוצאה ללוח"
            >
              העתק תוצאה
            </Button>
          ) : null}
          {hasActionPage ? (
            <Link
              className="history__action-link"
              href={`/actions/${run.actionSlug}`}
              aria-label={`פתח את עמוד הפעולה ${actionDisplayName}`}
            >
              <Button variant="secondary" size="sm" type="button">
                פתח פעולה
              </Button>
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
};
