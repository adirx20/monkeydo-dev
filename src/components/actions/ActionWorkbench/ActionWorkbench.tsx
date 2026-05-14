'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { ActionRunner } from '@/components/actions/ActionRunner/ActionRunner';
import {
  ResultPanel,
  type ResultStatus,
} from '@/components/actions/ResultPanel/ResultPanel';
import { runAction } from '@/features/actions/run-action';
import { getActionLimits } from '@/features/actions/action-validation';
import type { ActionConfig } from '@/features/actions/action-types';

interface ActionWorkbenchProps {
  action: ActionConfig;
  enabled: boolean;
  sampleInput?: string;
}

export const ActionWorkbench = ({ action, enabled, sampleInput }: ActionWorkbenchProps) => {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const limits = getActionLimits(action.slug);

  // Submit current input to the existing server flow. All credit / validation /
  // rate-limit logic lives server-side — this client only orchestrates UI state.
  const submitCurrentInput = useCallback(
    (textToSubmit: string) => {
      if (pending) return;
      if (!textToSubmit.trim()) {
        setError('יש להזין טקסט לפני הפעלת הפעולה.');
        setOutput(null);
        return;
      }

      setError(null);
      setOutput(null);

      startTransition(async () => {
        try {
          const result = await runAction({
            actionSlug: action.slug,
            userInput: textToSubmit,
          });

          if (result.success) {
            setOutput(result.output);
            // Refresh server data so balance / history / billing pick up
            // the new run on subsequent navigation.
            router.refresh();
          } else {
            setError(result.error);
          }
        } catch (err) {
          console.error('runAction client threw:', err);
          setError('לא הצלחנו להריץ את הפעולה. נסה שוב בעוד רגע.');
        }
      });
    },
    [action.slug, pending, router],
  );

  const handleRun = useCallback(() => {
    submitCurrentInput(input);
  }, [input, submitCurrentInput]);

  // "הפעל שוב" / "נסה שוב" both reuse the same server flow with the same input.
  // Guarded against double-clicks via the `pending` check inside
  // `submitCurrentInput`.
  const handleRerun = useCallback(() => {
    submitCurrentInput(input);
  }, [input, submitCurrentInput]);

  // No-op while a run is in flight — we don't want to drop input the server is
  // already processing, and the user can't unreserve credits client-side.
  const handleClear = useCallback(() => {
    if (pending) return;
    setInput('');
    setOutput(null);
    setError(null);
  }, [pending]);

  const status: ResultStatus = pending
    ? 'running'
    : output
      ? 'completed'
      : error
        ? 'failed'
        : 'idle';

  return (
    <div className="action-detail__grid">
      <ActionRunner
        action={action}
        value={input}
        onChange={setInput}
        onRun={handleRun}
        pending={pending}
        enabled={enabled}
        maxChars={limits?.maxChars}
        sampleInput={sampleInput}
      />
      <ResultPanel
        status={status}
        output={output}
        error={error}
        actionSlug={action.slug}
        onRerun={enabled ? handleRerun : undefined}
        onClear={handleClear}
      />
    </div>
  );
};
