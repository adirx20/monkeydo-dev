// MonkeyDo · server-side action fetcher
// ----------------------------------------------------------------------------
// Reads `public.actions` from Supabase. Falls back to the in-repo mock when
// Supabase env is missing or any read fails so local dev never breaks.
//
// Pages currently still consume the synchronous registry from `actions.config`
// for simplicity. Wire `fetchActiveActions` / `fetchActionBySlug` into pages
// when we're ready to make the catalog data-driven from the database.

import { ACTIONS as MOCK_ACTIONS } from './actions.config';
import type {
  ActionCategory,
  ActionConfig,
  ActionInputType,
  ActionOutputType,
  ActionStatus,
} from './action-types';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { ActionRow } from '@/types/database.types';

const KNOWN_CATEGORIES: readonly ActionCategory[] = [
  'text',
  'pdf',
  'image',
  'ai',
  'translate',
];
const KNOWN_INPUT_TYPES: readonly ActionInputType[] = [
  'text',
  'file',
  'file-pdf',
  'file-image',
  'file-any',
  'url',
];
const KNOWN_OUTPUT_TYPES: readonly ActionOutputType[] = [
  'text',
  'file',
  'file-zip',
  'file-image',
  'file-pdf',
  'json',
];

const isKnown = <T extends string>(value: string, list: readonly T[]): value is T => {
  return (list as readonly string[]).includes(value);
};

const mapRow = (row: ActionRow): ActionConfig => ({
  slug: row.slug,
  name: row.name,
  description: row.description,
  category: isKnown(row.category, KNOWN_CATEGORIES) ? row.category : 'text',
  creditCost: row.credit_cost,
  status: row.status as ActionStatus,
  inputType: isKnown(row.input_type, KNOWN_INPUT_TYPES) ? row.input_type : 'text',
  outputType: isKnown(row.output_type, KNOWN_OUTPUT_TYPES) ? row.output_type : 'text',
  displayName: row.display_name,
  displayDescription: row.display_description,
  displayCategory: row.display_category,
});

export const fetchActiveActions = async (): Promise<readonly ActionConfig[]> => {
  if (!hasSupabaseEnv()) {
    return MOCK_ACTIONS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('actions')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('[actions-db] select failed, falling back to mock:', error.message);
      return MOCK_ACTIONS;
    }

    if (!data || data.length === 0) {
      return MOCK_ACTIONS;
    }

    return (data as ActionRow[]).map(mapRow);
  } catch (err) {
    console.warn('[actions-db] threw, falling back to mock:', err);
    return MOCK_ACTIONS;
  }
};

export const fetchActionBySlug = async (slug: string): Promise<ActionConfig | undefined> => {
  if (!hasSupabaseEnv()) {
    return MOCK_ACTIONS.find((action) => action.slug === slug);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('actions')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.warn('[actions-db] select-by-slug failed, falling back to mock:', error.message);
      return MOCK_ACTIONS.find((action) => action.slug === slug);
    }

    if (!data) {
      return MOCK_ACTIONS.find((action) => action.slug === slug);
    }

    return mapRow(data as ActionRow);
  } catch (err) {
    console.warn('[actions-db] threw, falling back to mock:', err);
    return MOCK_ACTIONS.find((action) => action.slug === slug);
  }
};
