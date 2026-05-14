// MonkeyDo · credits read layer
// ----------------------------------------------------------------------------
// Server-only. Reads `profiles.credit_balance` and `public.credit_transactions`
// for the currently authenticated user.

import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getCurrentProfile } from '@/features/profiles/profiles-db';
import type { CreditTransaction, CreditTransactionType } from './credits.types';

export const getCurrentCreditBalance = async (): Promise<number> => {
  const profile = await getCurrentProfile();
  return profile?.creditBalance ?? 0;
};

const startOfCurrentMonthIso = (): string => {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString();
};

export const getCreditsUsedThisMonth = async (): Promise<number> => {
  // Sum credits_charged on completed runs since the start of the current
  // month. This is more accurate than summing credit_transactions because
  // the ledger uses amount=0 for the 'charge' row (reserve already moved
  // the balance), so transactions alone wouldn't surface usage totals.
  if (!hasSupabaseEnv()) {
    return 0;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return 0;
    }

    const { data, error } = await supabase
      .from('action_runs')
      .select('credits_charged')
      .eq('user_id', userData.user.id)
      .eq('status', 'completed')
      .gte('created_at', startOfCurrentMonthIso());

    if (error || !data) {
      return 0;
    }

    return data.reduce(
      (sum, row) => sum + ((row.credits_charged as number) ?? 0),
      0,
    );
  } catch (err) {
    console.warn('[credits-db] getCreditsUsedThisMonth threw:', err);
    return 0;
  }
};

export const fetchRecentCreditTransactions = async (
  limit = 10,
): Promise<CreditTransaction[]> => {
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
      .from('credit_transactions')
      .select('id, type, amount, balance_after, reason, related_run_id, created_at')
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id as string,
      type: row.type as CreditTransactionType,
      amount: (row.amount as number) ?? 0,
      balanceAfter: (row.balance_after as number | null) ?? null,
      reason: (row.reason as string) ?? '',
      relatedRunId: (row.related_run_id as string | null) ?? null,
      createdAt: row.created_at as string,
    }));
  } catch (err) {
    console.warn('[credits-db] fetchRecentCreditTransactions threw:', err);
    return [];
  }
};
