import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { readSupabaseEnv } from './env';

export const createSupabaseServerClient = async () => {
  const { url, anonKey } = readSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // setAll can be called from a Server Component, where cookie writes are not allowed.
          // The middleware refresh path handles cookie persistence in that case.
        }
      },
    },
  });
};
