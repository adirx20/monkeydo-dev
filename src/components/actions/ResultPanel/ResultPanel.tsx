'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button/Button';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { Loader } from '@/components/ui/Loader/Loader';
import './ResultPanel.css';

export type ResultStatus = 'idle' | 'running' | 'completed' | 'failed';

interface ResultPanelProps {
  status: ResultStatus;
  output?: string | null;
  error?: string | null;
  actionSlug?: string;
  onRerun?: () => void;
  onClear?: () => void;
}

const STATUS_LABEL: Record<ResultStatus, string> = {
  idle: 'ממתין',
  running: 'הקוף עובד',
  completed: 'הושלם',
  failed: 'נכשל',
};

const FEEDBACK_VISIBLE_MS = 2400;

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_FEEDBACK: Record<Exclude<CopyState, 'idle'>, string> = {
  copied: 'הועתק',
  failed: 'לא הצלחנו להעתיק. אפשר לסמן ולהעתיק ידנית.',
};

const sanitizeForFilename = (raw: string | undefined): string => {
  const fallback = 'result';
  if (!raw) return fallback;
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return safe || fallback;
};

export const ResultPanel = ({
  status,
  output,
  error,
  actionSlug,
  onRerun,
  onClear,
}: ResultPanelProps) => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) {
        clearTimeout(feedbackTimer.current);
      }
    };
  }, []);

  const flashFeedback = (next: Exclude<CopyState, 'idle'>): void => {
    setCopyState(next);
    if (feedbackTimer.current) {
      clearTimeout(feedbackTimer.current);
    }
    feedbackTimer.current = setTimeout(() => {
      setCopyState('idle');
    }, FEEDBACK_VISIBLE_MS);
  };

  const isPending = status === 'running';
  const hasOutput = status === 'completed' && typeof output === 'string' && output.length > 0;
  const canRerun = typeof onRerun === 'function' && !isPending;
  const canClear = typeof onClear === 'function' && !isPending;

  const handleCopy = async (): Promise<void> => {
    if (!hasOutput || !output) return;
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard) {
        throw new Error('clipboard_unavailable');
      }
      await navigator.clipboard.writeText(output);
      flashFeedback('copied');
    } catch {
      flashFeedback('failed');
    }
  };

  const handleDownload = (): void => {
    if (!hasOutput || !output) return;
    try {
      const safeSlug = sanitizeForFilename(actionSlug);
      const filename = `monkeydo-${safeSlug}-result.txt`;
      const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      flashFeedback('failed');
    }
  };

  return (
    <section className="result-panel" aria-labelledby="result-heading">
      <header className="result-panel__header">
        <div className="result-panel__header-main">
          <h2 className="result-panel__title" id="result-heading">
            תוצאה
          </h2>
          <span
            className={`result-panel__status result-panel__status--${status}`}
          >
            {STATUS_LABEL[status]}
          </span>
        </div>

        {hasOutput ? (
          <div
            className="result-panel__toolbar"
            role="toolbar"
            aria-label="פעולות על התוצאה"
          >
            <Button
              className="result-panel__tool"
              variant="ghost"
              size="sm"
              type="button"
              onClick={handleCopy}
              aria-label="העתק את התוצאה ללוח"
            >
              העתק
            </Button>
            <Button
              className="result-panel__tool"
              variant="ghost"
              size="sm"
              type="button"
              onClick={handleDownload}
              aria-label="הורד את התוצאה כקובץ טקסט"
            >
              הורד
            </Button>
            <Button
              className="result-panel__tool"
              variant="ghost"
              size="sm"
              type="button"
              onClick={onRerun}
              disabled={!canRerun}
              aria-label="הפעל שוב את אותה הפעולה"
            >
              הפעל שוב
            </Button>
            <Button
              className="result-panel__tool"
              variant="ghost"
              size="sm"
              type="button"
              onClick={onClear}
              disabled={!canClear}
              aria-label="נקה את הקלט ואת התוצאה"
            >
              נקה
            </Button>
          </div>
        ) : null}
      </header>

      <div
        className={`result-panel__feedback${
          copyState === 'idle' ? '' : ` result-panel__feedback--${copyState}`
        }`}
        role="status"
        aria-live="polite"
      >
        {copyState === 'idle' ? '' : COPY_FEEDBACK[copyState]}
      </div>

      <div className="result-panel__body">
        {status === 'idle' ? (
          <EmptyState
            icon={<span aria-hidden="true">◇</span>}
            title="הקוף עוד לא יצא לעבודה"
            description="ברגע שתפעיל את הפעולה, התוצאה תופיע כאן וניתן יהיה להעתיק או להוריד אותה."
          />
        ) : status === 'running' ? (
          <div className="result-panel__loading">
            <Loader label="הקוף עובד על זה…" size="lg" />
          </div>
        ) : status === 'failed' ? (
          <div className="result-panel__alert" role="alert">
            <span className="result-panel__alert-message">
              {error ?? 'אירעה שגיאה.'}
            </span>
            {typeof onRerun === 'function' ? (
              <Button
                className="result-panel__alert-action"
                variant="secondary"
                size="sm"
                type="button"
                onClick={onRerun}
                disabled={!canRerun}
              >
                נסה שוב
              </Button>
            ) : null}
          </div>
        ) : (
          <pre className="result-panel__output">{output ?? ''}</pre>
        )}
      </div>
    </section>
  );
};
