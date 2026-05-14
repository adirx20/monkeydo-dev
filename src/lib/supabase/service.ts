// MonkeyDo · service-role Supabase client (SERVER-ONLY)
// ----------------------------------------------------------------------------
// Used exclusively for privileged operations that must bypass RLS, e.g.
// reserve_credits / charge_reserved_credits / refund_reserved_credits.
//
// Hard rules:
//   • Never import this file from a client component.
//   • Never log SUPABASE_SERVICE_ROLE_KEY.
//   • Never prefix the service-role key with NEXT_PUBLIC.
//   • Never persist or auto-refresh a session — this client has no user.
//   • Always invoke RPCs as `client.rpc(...)` so the method's `this` binding
//     is preserved. Extracting `const fn = client.rpc; fn(...)` strips `this`
//     and breaks the internal PostgrestClient.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';

let cachedClient: SupabaseClient<Database> | null = null;

const assertServer = (): void => {
  if (typeof window !== 'undefined') {
    throw new Error(
      'Service-role Supabase client must not be used on the client. ' +
        'Move the call into a server action, route handler, or server component.',
    );
  }
};

export const createSupabaseServiceClient = (): SupabaseClient<Database> => {
  assertServer();

  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Supabase service-role client is not configured. ' +
        'Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.',
    );
  }

  cachedClient = createClient<Database>(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return cachedClient;
};

// Convenience alias — preferred name in newer code paths.
export const getServiceSupabaseClient = createSupabaseServiceClient;
