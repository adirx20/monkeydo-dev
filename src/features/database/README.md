# MonkeyDo · Database

This folder is the home for database-related glue code (queries, repositories,
seed loaders). The actual schema lives in SQL files under `/supabase/sql`.

## Schema location

```
supabase/sql/001_initial_schema.sql
```

Idempotent — safe to re-run.

## How to apply the schema

1. Open the Supabase dashboard for the MonkeyDo project.
2. Navigate to **SQL Editor → New Query**.
3. Paste the entire contents of `supabase/sql/001_initial_schema.sql`.
4. Click **Run**.
5. Confirm there are no errors. The "results" panel should be empty (success).

The script:

- creates `pgcrypto` extension if missing,
- creates the `set_updated_at` and `handle_new_user` functions,
- creates `profiles`, `actions`, `action_runs`, `credit_transactions`,
  `credit_packages`,
- enables RLS on every table and installs the policies,
- locks down column-level updates on `profiles` so clients can only modify
  `full_name`,
- attaches the `on_auth_user_created` trigger to `auth.users` so a new profile
  row is created automatically on every signup,
- back-fills `profiles` for any users that were created before the trigger
  existed,
- seeds the eight initial actions and three credit packages.

## After running

Verify in the Supabase dashboard:

- **Table Editor** → `profiles`, `actions`, `action_runs`,
  `credit_transactions`, `credit_packages` all exist.
- `actions` has 8 rows; `credit_packages` has 3 rows.
- **Authentication → Policies** shows RLS enabled on every public table.
- Sign up a new user via the running app and confirm a profile row appears
  with `credit_balance = 0` and the user's email.

## TypeScript types

`src/types/database.types.ts` is a hand-written placeholder so we can type
queries today. Once the schema settles, regenerate from the live database:

```bash
npx supabase gen types typescript \
  --project-id <your-project-ref> > src/types/database.types.ts
```

The generated file replaces the hand-written one and stays accurate as the
schema evolves.

## RLS summary

| Table                 | anon | authenticated                                                   |
| --------------------- | ---- | --------------------------------------------------------------- |
| `profiles`            | —    | select own; update own (column-grant: only `full_name`)         |
| `actions`             | select active | select active                                          |
| `action_runs`         | —    | select own (server code only writes)                            |
| `credit_transactions` | —    | select own (server code only writes)                            |
| `credit_packages`     | select active | select active                                          |

No client-side write paths exist for `credit_balance`, `credit_transactions`,
or `action_runs`. Those are handled exclusively from server actions / route
handlers that call Supabase with the user's session — which can still only
read, not write — and from privileged server-only logic that uses the service
role key (added later when we wire credit charging and action running).

## Coming next

- A repository layer in this folder (`profiles.ts`, `credit-transactions.ts`,
  `action-runs.ts`) that wraps typed queries.
- Server-only Supabase client helpers that use the service-role key for
  privileged operations (credit charging, refunds).
- RPC functions for `reserve_credits` / `charge_credits` / `refund_credits`
  to ensure credit ledger integrity inside the database.
