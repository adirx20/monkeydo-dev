import { cache } from 'react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { AuthUser } from './auth.types';

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email ?? null,
  };
});
