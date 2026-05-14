// MonkeyDo · credit packages read layer
// ----------------------------------------------------------------------------
// Server-only. Reads `public.credit_packages`. RLS allows anon + authenticated
// to select active rows. Falls back to a small in-repo list when env is
// missing or the read fails so /pricing still renders during local dev.

import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface CreditPackage {
  id: string;
  name: string;
  displayName: string;
  credits: number;
  priceCents: number;
  currency: string;
  sortOrder: number;
}

const FALLBACK_PACKAGES: readonly CreditPackage[] = [
  {
    id: 'fallback-starter',
    name: 'starter',
    displayName: 'חבילת התחלה',
    credits: 100,
    priceCents: 1900,
    currency: 'ILS',
    sortOrder: 10,
  },
  {
    id: 'fallback-studio',
    name: 'studio',
    displayName: 'חבילת סטודיו',
    credits: 350,
    priceCents: 4900,
    currency: 'ILS',
    sortOrder: 20,
  },
  {
    id: 'fallback-pro',
    name: 'pro',
    displayName: 'חבילת פרו',
    credits: 1000,
    priceCents: 9900,
    currency: 'ILS',
    sortOrder: 30,
  },
];

export const fetchActiveCreditPackages = async (): Promise<readonly CreditPackage[]> => {
  if (!hasSupabaseEnv()) {
    return FALLBACK_PACKAGES;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('credit_packages')
      .select('id, name, display_name, credits, price_cents, currency, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('[credit-packages-db] failed:', error.message);
      return FALLBACK_PACKAGES;
    }

    if (!data || data.length === 0) {
      return FALLBACK_PACKAGES;
    }

    return data.map((row) => ({
      id: row.id as string,
      name: row.name as string,
      displayName: row.display_name as string,
      credits: (row.credits as number) ?? 0,
      priceCents: (row.price_cents as number) ?? 0,
      currency: (row.currency as string) ?? 'ILS',
      sortOrder: (row.sort_order as number) ?? 0,
    }));
  } catch (err) {
    console.warn('[credit-packages-db] threw:', err);
    return FALLBACK_PACKAGES;
  }
};
