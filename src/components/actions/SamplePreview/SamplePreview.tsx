'use client';

import { useId, useState } from 'react';
import './SamplePreview.css';

interface SamplePreviewProps {
  output: string;
}

export const SamplePreview = ({ output }: SamplePreviewProps) => {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  const toggle = (): void => {
    setOpen((previous) => !previous);
  };

  return (
    <section className="sample-preview" aria-label="תוצאה לדוגמה">
      <button
        className="sample-preview__toggle"
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={toggle}
      >
        <span className="sample-preview__toggle-icon" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
        <span className="sample-preview__toggle-label">תוצאה לדוגמה</span>
        <span className="sample-preview__toggle-hint" aria-hidden="true">
          {open ? 'לחץ לסגירה' : 'לחץ לפתיחה'}
        </span>
      </button>
      <div
        id={bodyId}
        className="sample-preview__body"
        hidden={!open}
        role="region"
        aria-label="תצוגה מקדימה של פלט הפעולה"
      >
        <pre className="sample-preview__output">{output}</pre>
        <p className="sample-preview__note">
          תצוגה זו היא דוגמה בלבד ולא צורכת בננות.
        </p>
      </div>
    </section>
  );
};
