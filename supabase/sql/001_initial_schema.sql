-- ============================================================================
-- MonkeyDo · 001_initial_schema.sql
-- ----------------------------------------------------------------------------
-- Run this file in the Supabase SQL Editor:
--   Dashboard → SQL Editor → New Query → paste this file → Run.
--
-- Idempotent: safe to re-run. Uses `create … if not exists`,
-- `create or replace function`, and drop/recreate for policies + triggers.
--
-- Internal naming stays professional (credits / actions / action_runs / etc.).
-- The "בננות" branding lives only in display columns (display_name etc.).
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- shared functions
-- ============================================================================

-- Generic updated_at bump used by tables that track it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Auto-creates a profile row whenever a new auth user is inserted.
-- security definer + locked search_path so the function is safe to call from
-- the auth trigger context.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ============================================================================
-- profiles
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  credit_balance integer not null default 0 check (credit_balance >= 0)
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column-level grants — clients can only update full_name, never role or
-- credit_balance, even on their own row.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users that signed up before this trigger existed.
insert into public.profiles (id, email, full_name)
select u.id, u.email, nullif(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
on conflict (id) do nothing;

-- ============================================================================
-- actions
-- ============================================================================

create table if not exists public.actions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  name text not null,
  display_name text not null,
  description text not null,
  display_description text not null,
  category text not null,
  display_category text not null,
  credit_cost integer not null check (credit_cost >= 0),
  status text not null default 'available'
    check (status in ('available', 'coming-soon', 'disabled')),
  input_type text not null,
  output_type text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

alter table public.actions enable row level security;

drop policy if exists "actions_select_active" on public.actions;
create policy "actions_select_active"
  on public.actions
  for select
  to anon, authenticated
  using (is_active = true);

revoke all on public.actions from anon, authenticated;
grant select on public.actions to anon, authenticated;

drop trigger if exists trg_actions_updated_at on public.actions;
create trigger trg_actions_updated_at
  before update on public.actions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- action_runs
-- ============================================================================

create table if not exists public.action_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  user_id uuid not null references auth.users(id) on delete cascade,
  action_id uuid references public.actions(id) on delete set null,
  action_slug text not null,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'completed', 'failed', 'refunded')),
  input jsonb not null default '{}'::jsonb,
  output jsonb,
  error_message text,
  credits_reserved integer not null default 0 check (credits_reserved >= 0),
  credits_charged integer not null default 0 check (credits_charged >= 0)
);

create index if not exists action_runs_user_created_idx
  on public.action_runs (user_id, created_at desc);

create index if not exists action_runs_action_slug_idx
  on public.action_runs (action_slug);

alter table public.action_runs enable row level security;

drop policy if exists "action_runs_select_own" on public.action_runs;
create policy "action_runs_select_own"
  on public.action_runs
  for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.action_runs from anon, authenticated;
grant select on public.action_runs to authenticated;

-- ============================================================================
-- credit_transactions
-- ============================================================================

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null
    check (type in ('purchase', 'bonus', 'reserve', 'charge', 'refund', 'adjustment')),
  amount integer not null,
  balance_after integer,
  reason text not null,
  related_run_id uuid references public.action_runs(id) on delete set null,
  stripe_payment_id text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists credit_transactions_user_created_idx
  on public.credit_transactions (user_id, created_at desc);

create index if not exists credit_transactions_related_run_idx
  on public.credit_transactions (related_run_id);

alter table public.credit_transactions enable row level security;

drop policy if exists "credit_transactions_select_own" on public.credit_transactions;
create policy "credit_transactions_select_own"
  on public.credit_transactions
  for select
  to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.credit_transactions from anon, authenticated;
grant select on public.credit_transactions to authenticated;

-- ============================================================================
-- credit_packages
-- ============================================================================

create table if not exists public.credit_packages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique,
  display_name text not null,
  credits integer not null check (credits > 0),
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'ILS',
  stripe_price_id text,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

alter table public.credit_packages enable row level security;

drop policy if exists "credit_packages_select_active" on public.credit_packages;
create policy "credit_packages_select_active"
  on public.credit_packages
  for select
  to anon, authenticated
  using (is_active = true);

revoke all on public.credit_packages from anon, authenticated;
grant select on public.credit_packages to anon, authenticated;

-- ============================================================================
-- seed: actions
-- ============================================================================

insert into public.actions (
  slug, name, display_name,
  description, display_description,
  category, display_category,
  credit_cost, status,
  input_type, output_type,
  sort_order
) values
  ('text-summarizer',                'Text Summarizer',                'מסכם טקסט',
   'Condense long-form text into a tight, faithful summary.',
   'הדבק טקסט ארוך וקבל סיכום קצר, ברור ושימושי.',
   'text', 'כתיבה וטקסט',
   5, 'available',
   'text', 'text',
   10),

  ('clean-messy-text',               'Clean Messy Text',               'ניקוי טקסט מבולגן',
   'Strip line breaks, fix spacing, and normalize formatting in pasted text.',
   'הפוך טקסט לא מסודר לנקי, קריא ומוכן לשימוש.',
   'text', 'כתיבה וטקסט',
   4, 'available',
   'text', 'text',
   20),

  ('product-description-generator',  'Product Description Generator',  'יצירת תיאור מוצר',
   'Turn a few product details into polished, on-brand marketing copy.',
   'צור תיאור מוצר ברור ומכירתי לפי פרטים בסיסיים.',
   'ai', 'תוכן ומכירות',
   7, 'available',
   'text', 'text',
   30),

  ('translate-improve-text',         'Translate & Improve Text',       'תרגום ושיפור ניסוח',
   'Translate text and rewrite it for clarity, tone, and natural flow.',
   'תרגם טקסט ושפר אותו לניסוח מקצועי יותר.',
   'translate', 'כתיבה וטקסט',
   6, 'available',
   'text', 'text',
   40),

  ('pdf-summarizer',                 'PDF Summarizer',                 'מסכם PDF',
   'Extract the key points from any PDF.',
   'העלה קובץ PDF וקבל סיכום נוח לקריאה.',
   'pdf', 'מסמכים',
   12, 'coming-soon',
   'file', 'text',
   50),

  ('image-text-extractor',           'Image Text Extractor',           'חילוץ טקסט מתמונה',
   'Pull clean, copy-ready text out of screenshots, scans, and photos.',
   'העלה תמונה וקבל את הטקסט שמופיע בה.',
   'image', 'תמונות ו-OCR',
   8, 'coming-soon',
   'file', 'text',
   60),

  ('image-compressor',               'Image Compressor',               'כיווץ תמונה',
   'Shrink images for the web without visibly losing quality.',
   'הקטן משקל של תמונות בלי לסבך את המשתמש.',
   'image', 'תמונות',
   4, 'coming-soon',
   'file', 'file',
   70),

  ('pdf-to-images',                  'PDF to Images',                  'המרת PDF לתמונות',
   'Render every page of a PDF into high-quality images.',
   'המר עמודי PDF לתמונות נפרדות.',
   'pdf', 'מסמכים',
   10, 'coming-soon',
   'file', 'file',
   80)
on conflict (slug) do update set
  name                = excluded.name,
  display_name        = excluded.display_name,
  description         = excluded.description,
  display_description = excluded.display_description,
  category            = excluded.category,
  display_category    = excluded.display_category,
  credit_cost         = excluded.credit_cost,
  status              = excluded.status,
  input_type          = excluded.input_type,
  output_type         = excluded.output_type,
  sort_order          = excluded.sort_order,
  updated_at          = now();

-- ============================================================================
-- seed: credit_packages
-- ============================================================================

insert into public.credit_packages (
  name, display_name, credits, price_cents, currency, sort_order
) values
  ('starter', 'חבילת התחלה',  100,  1900, 'ILS', 10),
  ('studio',  'חבילת סטודיו', 350,  4900, 'ILS', 20),
  ('pro',     'חבילת פרו',    1000, 9900, 'ILS', 30)
on conflict (name) do update set
  display_name = excluded.display_name,
  credits      = excluded.credits,
  price_cents  = excluded.price_cents,
  currency     = excluded.currency,
  sort_order   = excluded.sort_order;
