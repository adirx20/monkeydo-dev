import { createBrowserClient } from '@supabase/ssr';
import { readSupabaseEnv } from './env';

export const createSupabaseBrowserClient = () => {
  const { url, anonKey } = readSupabaseEnv();
  return createBrowserClient(url, anonKey);
};
