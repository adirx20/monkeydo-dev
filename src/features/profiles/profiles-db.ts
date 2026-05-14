// MonkeyDo · profiles read layer
// ----------------------------------------------------------------------------
// Server-only. Reads `public.profiles` for the currently authenticated user.
// Wrapped in React.cache so a single request that calls this from multiple
// places (TopBar + dashboard page + ...) hits Supabase exactly once.

import { cache } from 'react';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { ProfileRole } from '@/types/database.types';

export interface Profile {
  id: string;
  email: string | null;
  fullName: string | null;
  role: ProfileRole;
  creditBalance: number;
}

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  if (!hasSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, credit_balance')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (error) {
      console.warn('[profiles-db] failed to read profile:', error.message);
      return null;
    }

    if (!data) {
      // Trigger should have created this row; warn in dev so we notice.
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[profiles-db] no profile row for', userData.user.id);
      }
      return null;
    }

    const role: ProfileRole = data.role === 'admin' ? 'admin' : 'user';

    return {
      id: data.id as string,
      email: (data.email as string | null) ?? null,
      fullName: (data.full_name as string | null) ?? null,
      role,
      creditBalance: (data.credit_balance as number) ?? 0,
    };
  } catch (err) {
    console.warn('[profiles-db] threw:', err);
    return null;
  }
});
