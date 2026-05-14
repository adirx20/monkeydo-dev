import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { readSupabaseEnv } from './env';

interface UpdateSessionResult {
  response: NextResponse;
  user: Awaited<ReturnType<typeof getUser>>;
}

const getUser = async (
  supabase: ReturnType<typeof createServerClient>,
): Promise<{ id: string; email: string | null } | null> => {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
};

export const updateSession = async (request: NextRequest): Promise<UpdateSessionResult> => {
  const { url, anonKey } = readSupabaseEnv();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const user = await getUser(supabase);

  return { response, user };
};
