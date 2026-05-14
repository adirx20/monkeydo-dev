'use client';

import type { ActionConfig } from '@/features/actions/action-types';
import { Button } from '@/components/ui/Button/Button';
import './ActionRunner.css';

interface ActionRunnerProps {
  action: ActionConfig;
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  pending: boolean;
  enabled: boolean;
  maxChars?: number;
  sampleInput?: string;
}

const placeholderForInput = (input: ActionConfig['inputType']): string => {
  switch (input) {
    case 'text':
      return 'הדבק כאן את הטקסט שלך…';
    case 'url':
      return 'https://…';
    default:
      return '';
  }
};

const isFileInputType = (input: ActionConfig['inputType']): boolean => {
  return input === 'file' || input.startsWith('file-');
};

export const ActionRunner = ({
  action,
  value,
  onChange,
  onRun,
  pending,
  enabled,
  maxChars,
  sampleInput,
}: ActionRunnerProps) => {
  const isFileInput = isFileInputType(action.inputType);
  const interactable = enabled && !pending;
  const showCounter = !isFileInput && typeof maxChars === 'number' && maxChars > 0;
  const isOverLimit = showCounter && value.length > (maxChars ?? 0);
  const hasSample = !isFileInput && typeof sampleInput === 'string' && sampleInput.length > 0;

  const handleLoadSample = (): void => {
    if (!hasSample || !sampleInput || pending) return;
    onChange(sampleInput);
  };

  return (
    <section className="action-runner" aria-labelledby="runner-heading">
      <header className="action-runner__header">
        <div className="action-runner__header-row">
          <h2 className="action-runner__title" id="runner-heading">
            קלט
          </h2>
          {hasSample ? (
            <button
              className="action-runner__sample-action"
              type="button"
              onClick={handleLoadSample}
              disabled={pending}
              aria-label="טען טקסט דוגמה לתיבת הקלט"
            >
              טען דוגמה
            </button>
          ) : null}
        </div>
        <p className="action-runner__hint">
          הפעולה עולה <strong>{action.creditCost} בננות</strong>.{' '}
          {enabled
            ? 'מספקים את הקלט והקוף יוצא לעבודה.'
            : 'הפעולה תתחבר בקרוב.'}
        </p>
        {hasSample ? (
          <p className="action-runner__sample-hint">
            לא בטוח מה לכתוב? טען דוגמה ותראה איך זה עובד.
          </p>
        ) : null}
      </header>

      <div className="action-runner__field">
        {isFileInput ? (
          <div className="action-runner__dropzone" aria-disabled="true">
            <span className="action-runner__dropzone-icon" aria-hidden="true">
              ⬆
            </span>
            <span className="action-runner__dropzone-title">גרור קובץ לכאן</span>
            <span className="action-runner__dropzone-meta">
              העלאת קבצים תתחבר בשלב הבא.
            </span>
          </div>
        ) : (
          <textarea
            className="action-runner__textarea"
            placeholder={placeholderForInput(action.inputType)}
            rows={10}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            disabled={!interactable}
            aria-label="קלט הפעולה"
          />
        )}
        {showCounter ? (
          <div
            className={`action-runner__counter${
              isOverLimit ? ' action-runner__counter--over' : ''
            }`}
            aria-live="polite"
          >
            {value.length.toLocaleString('he-IL')}
            {' / '}
            {(maxChars ?? 0).toLocaleString('he-IL')} תווים
          </div>
        ) : null}
      </div>

      <footer className="action-runner__footer">
        <span className="action-runner__cost">
          <span className="action-runner__cost-label">עלות הפעולה</span>
          <span className="action-runner__cost-value">{action.creditCost} בננות</span>
        </span>
        <Button
          variant="primary"
          size="lg"
          onClick={onRun}
          disabled={!interactable || isFileInput}
          type="button"
        >
          {pending ? 'הקוף עובד…' : enabled ? 'הפעל פעולה' : 'בקרוב'}
        </Button>
      </footer>
    </section>
  );
};
