-- ============================================================================
-- MonkeyDo · 002_credit_ledger_functions.sql
-- ----------------------------------------------------------------------------
-- Three Postgres functions that own all writes to credit_balance,
-- action_runs, and credit_transactions during an action run:
--
--   1. reserve_credits          — atomically reserves balance and creates a
--                                 'running' action_runs row.
--   2. charge_reserved_credits  — finalizes a running run as 'completed'
--                                 (the balance was already debited at reserve
--                                 time, so this DOES NOT subtract again).
--   3. refund_reserved_credits  — restores the reserved amount when a handler
--                                 fails and marks the run 'failed'.
--
-- All three are SECURITY DEFINER with a locked search_path. Execute is revoked
-- from anon and authenticated — only the service-role key (used exclusively
-- by server-only code in src/lib/supabase/service.ts) can call them.
--
-- Idempotent: safe to re-run. Functions are CREATE OR REPLACE; revokes are
-- explicit.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- reserve_credits
-- ----------------------------------------------------------------------------
create or replace function public.reserve_credits(
  p_user_id     uuid,
  p_action_slug text,
  p_amount      integer,
  p_reason      text,
  p_input       jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance       integer;
  v_new_balance   integer;
  v_action_id     uuid;
  v_run_id        uuid;
begin
  if p_user_id is null then
    raise exception 'invalid_user' using errcode = 'P0001';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;

  -- Lock the user's profile row.
  select credit_balance into v_balance
  from public.profiles
  where id = p_user_id
  for update;

  if v_balance is null then
    raise exception 'profile_not_found' using errcode = 'P0001';
  end if;

  if v_balance < p_amount then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;

  v_new_balance := v_balance - p_amount;

  -- Best-effort lookup of action_id; null is acceptable if the row was deleted.
  select id into v_action_id from public.actions where slug = p_action_slug;

  -- Debit the balance.
  update public.profiles
     set credit_balance = v_new_balance,
         updated_at     = now()
   where id = p_user_id;

  -- Create the running action_runs row.
  insert into public.action_runs (
    user_id, action_id, action_slug,
    status, credits_reserved, credits_charged, input
  )
  values (
    p_user_id, v_action_id, p_action_slug,
    'running', p_amount, 0, coalesce(p_input, '{}'::jsonb)
  )
  returning id into v_run_id;

  -- Ledger row: reserve is the moment the user's balance actually moves.
  -- amount = -p_amount (debit); balance_after = the post-reserve balance.
  insert into public.credit_transactions (
    user_id, type, amount, balance_after, reason, related_run_id
  )
  values (
    p_user_id, 'reserve', -p_amount, v_new_balance,
    p_reason, v_run_id
  );

  return jsonb_build_object(
    'run_id', v_run_id,
    'new_balance', v_new_balance
  );
end;
$$;

revoke execute on function public.reserve_credits(uuid, text, integer, text, jsonb)
  from public, anon, authenticated;

grant execute on function public.reserve_credits(uuid, text, integer, text, jsonb)
  to service_role;

-- ----------------------------------------------------------------------------
-- charge_reserved_credits
-- ----------------------------------------------------------------------------
create or replace function public.charge_reserved_credits(
  p_run_id uuid,
  p_output jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id           uuid;
  v_credits_reserved  integer;
  v_status            text;
  v_balance           integer;
begin
  if p_run_id is null then
    raise exception 'invalid_run' using errcode = 'P0001';
  end if;

  -- Lock the run row to prevent double charges.
  select user_id, credits_reserved, status
    into v_user_id, v_credits_reserved, v_status
  from public.action_runs
  where id = p_run_id
  for update;

  if v_user_id is null then
    raise exception 'run_not_found' using errcode = 'P0001';
  end if;

  if v_status <> 'running' then
    raise exception 'invalid_state' using errcode = 'P0001';
  end if;

  -- Reserve already debited the balance; charge only finalizes the run.
  update public.action_runs
     set status          = 'completed',
         output          = coalesce(p_output, '{}'::jsonb),
         credits_charged = v_credits_reserved,
         finished_at     = now()
   where id = p_run_id;

  -- Read the current balance for the ledger row.
  select credit_balance into v_balance
  from public.profiles
  where id = v_user_id;

  -- Ledger row: charge marks the action as completed. amount = 0 because
  -- reserve already moved the balance. balance_after is the snapshot.
  insert into public.credit_transactions (
    user_id, type, amount, balance_after, reason, related_run_id
  )
  values (
    v_user_id, 'charge', 0, v_balance,
    'Action completed', p_run_id
  );

  return jsonb_build_object(
    'run_id', p_run_id,
    'balance', v_balance
  );
end;
$$;

revoke execute on function public.charge_reserved_credits(uuid, jsonb)
  from public, anon, authenticated;

grant execute on function public.charge_reserved_credits(uuid, jsonb)
  to service_role;

-- ----------------------------------------------------------------------------
-- refund_reserved_credits
-- ----------------------------------------------------------------------------
create or replace function public.refund_reserved_credits(
  p_run_id        uuid,
  p_error_message text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id           uuid;
  v_credits_reserved  integer;
  v_status            text;
  v_new_balance       integer;
begin
  if p_run_id is null then
    raise exception 'invalid_run' using errcode = 'P0001';
  end if;

  -- Lock the run row to prevent double refunds.
  select user_id, credits_reserved, status
    into v_user_id, v_credits_reserved, v_status
  from public.action_runs
  where id = p_run_id
  for update;

  if v_user_id is null then
    raise exception 'run_not_found' using errcode = 'P0001';
  end if;

  if v_status <> 'running' then
    raise exception 'invalid_state' using errcode = 'P0001';
  end if;

  -- Refund the reserved amount back to the user's balance.
  update public.profiles
     set credit_balance = credit_balance + v_credits_reserved,
         updated_at     = now()
   where id = v_user_id
   returning credit_balance into v_new_balance;

  -- Mark the run as failed.
  update public.action_runs
     set status          = 'failed',
         error_message   = coalesce(p_error_message, 'unknown'),
         credits_charged = 0,
         finished_at     = now()
   where id = p_run_id;

  -- Ledger row: refund returns the reserved amount.
  insert into public.credit_transactions (
    user_id, type, amount, balance_after, reason, related_run_id
  )
  values (
    v_user_id, 'refund', v_credits_reserved, v_new_balance,
    'Action failed refund', p_run_id
  );

  return jsonb_build_object(
    'run_id', p_run_id,
    'new_balance', v_new_balance
  );
end;
$$;

revoke execute on function public.refund_reserved_credits(uuid, text)
  from public, anon, authenticated;

grant execute on function public.refund_reserved_credits(uuid, text)
  to service_role;
