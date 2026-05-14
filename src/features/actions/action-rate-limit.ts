// MonkeyDo · per-user action rate limit
// ----------------------------------------------------------------------------
// Simple, DB-backed rate limit. Counts the user's own action_runs in the
// last 10 minutes and refuses to start a new run when the threshold is hit.
// RLS already restricts the user to their own rows; the explicit user_id
// equality is belt-and-suspenders.
//
// Fail-open on infrastructure errors: if the count query itself errors out,
// we let the run proceed rather than block legitimate users on a transient
// DB hiccup. The reserve_credits RPC is still gated by RLS / GRANTs, so
// nothing escapes the credit ledger either way.

import { createSupabaseServerClient } from '@/lib/supabase/server';

// Basic abuse protection — rolling 60-second window, max 5 runs per user.
// Adjustable here; no DB schema change needed.
const WINDOW_MS = 60 * 1000;
const MAX_RUNS = 5;

const RATE_LIMIT_MESSAGE =
  'שלחת יותר מדי בקשות בזמן קצר. נסה שוב בעוד רגע.';

export interface RateLimitResult {
  ok: boolean;
  message?: string;
}

const windowStartIso = (): string => {
  return new Date(Date.now() - WINDOW_MS).toISOString();
};

export const assertActionRateLimit = async (
  userId: string,
): Promise<RateLimitResult> => {
  if (!userId) return { ok: true };

  try {
    const supabase = await createSupabaseServerClient();

    const { count, error } = await supabase
      .from('action_runs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', windowStartIso());

    if (error) {
      console.warn('[rate-limit] count failed:', error.message);
      return { ok: true };
    }

    if ((count ?? 0) >= MAX_RUNS) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }

    return { ok: true };
  } catch (err) {
    console.warn('[rate-limit] threw:', err);
    return { ok: true };
  }
};
