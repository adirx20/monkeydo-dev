// MonkeyDo · action runs read layer
// ----------------------------------------------------------------------------
// Server-only. Reads `public.action_runs` for the currently authenticated
// user. RLS already restricts rows to the caller — the explicit user_id eq is
// belt-and-suspenders. No service-role key is used here; the cookie-aware
// client + RLS is the security boundary.

import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { ActionRunStatus } from '@/types/database.types';

export interface ActionRun {
  id: string;
  actionSlug: string;
  status: ActionRunStatus;
  createdAt: string;
  finishedAt: string | null;
  creditsCharged: number;
  creditsReserved: number;
  errorMessage: string | null;
  // The DB stores these as jsonb. For current text actions the shape is
  // `{ text: string }`; future shapes can extend this without breaking the
  // type — callers should treat the contents as opaque and use a helper to
  // pull out the text field.
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
}

const toJsonRecord = (raw: unknown): Record<string, unknown> | null => {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return null;
};

export const fetchActionRunsForCurrentUser = async (
  limit = 50,
): Promise<ActionRun[]> => {
  if (!hasSupabaseEnv()) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return [];
    }

    const { data, error } = await supabase
      .from('action_runs')
      .select(
        'id, action_slug, status, created_at, finished_at, credits_charged, credits_reserved, error_message, input, output',
      )
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id as string,
      actionSlug: row.action_slug as string,
      status: row.status as ActionRunStatus,
      createdAt: row.created_at as string,
      finishedAt: (row.finished_at as string | null) ?? null,
      creditsCharged: (row.credits_charged as number) ?? 0,
      creditsReserved: (row.credits_reserved as number) ?? 0,
      errorMessage: (row.error_message as string | null) ?? null,
      input: toJsonRecord(row.input),
      output: toJsonRecord(row.output),
    }));
  } catch (err) {
    console.warn('[action-runs-db] threw:', err);
    return [];
  }
};

export const fetchRecentActionRuns = (limit = 5): Promise<ActionRun[]> => {
  return fetchActionRunsForCurrentUser(limit);
};

// Helper: pull a plain text payload out of a stored jsonb input/output.
// Returns `null` if no `text` string is present.
export const extractRunText = (
  payload: Record<string, unknown> | null,
): string | null => {
  if (!payload) return null;
  const value = payload['text'];
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return null;
};
