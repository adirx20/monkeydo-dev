// MonkeyDo · Supabase database types
// ----------------------------------------------------------------------------
// Hand-written placeholder. Once the schema is stable, replace this file with
// generated types:
//
//   npx supabase gen types typescript \
//     --project-id <your-project-ref> > src/types/database.types.ts
//
// Until then, code that needs typed Supabase clients can import these Row /
// Insert / Update shapes.

export type ActionStatus = 'available' | 'coming-soon' | 'disabled';

export type ProfileRole = 'user' | 'admin';

export type ActionRunStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'refunded';

export type CreditTransactionType =
  | 'purchase'
  | 'bonus'
  | 'reserve'
  | 'charge'
  | 'refund'
  | 'adjustment';

export interface ProfileRow {
  id: string;
  created_at: string;
  updated_at: string;
  email: string | null;
  full_name: string | null;
  role: ProfileRole;
  credit_balance: number;
}

export interface ProfileUpdate {
  full_name?: string | null;
}

export interface ActionRow {
  id: string;
  created_at: string;
  updated_at: string;
  slug: string;
  name: string;
  display_name: string;
  description: string;
  display_description: string;
  category: string;
  display_category: string;
  credit_cost: number;
  status: ActionStatus;
  input_type: string;
  output_type: string;
  is_active: boolean;
  sort_order: number;
}

export interface ActionRunRow {
  id: string;
  created_at: string;
  finished_at: string | null;
  user_id: string;
  action_id: string | null;
  action_slug: string;
  status: ActionRunStatus;
  input: Record<string, unknown>;
  output: Record<string, unknown> | null;
  error_message: string | null;
  credits_reserved: number;
  credits_charged: number;
}

export interface ActionRunInsert {
  user_id: string;
  action_id?: string | null;
  action_slug: string;
  status?: ActionRunStatus;
  input?: Record<string, unknown>;
  credits_reserved?: number;
}

export interface CreditTransactionRow {
  id: string;
  created_at: string;
  user_id: string;
  type: CreditTransactionType;
  amount: number;
  balance_after: number | null;
  reason: string;
  related_run_id: string | null;
  stripe_payment_id: string | null;
  metadata: Record<string, unknown>;
}

export interface CreditPackageRow {
  id: string;
  created_at: string;
  name: string;
  display_name: string;
  credits: number;
  price_cents: number;
  currency: string;
  stripe_price_id: string | null;
  is_active: boolean;
  sort_order: number;
}

// Minimal Database type compatible with @supabase/supabase-js generics.
// Extend as more tables / functions are added.
export interface Database {
  public: {
    Functions: {
      reserve_credits: {
        Args: {
          p_user_id: string;
          p_action_slug: string;
          p_amount: number;
          p_reason: string;
          p_input?: Record<string, unknown>;
        };
        Returns: { run_id: string; new_balance: number };
      };
      charge_reserved_credits: {
        Args: {
          p_run_id: string;
          p_output: Record<string, unknown>;
        };
        Returns: { run_id: string; balance: number };
      };
      refund_reserved_credits: {
        Args: {
          p_run_id: string;
          p_error_message: string;
        };
        Returns: { run_id: string; new_balance: number };
      };
    };
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, 'id'>;
        Update: ProfileUpdate;
        Relationships: [];
      };
      actions: {
        Row: ActionRow;
        Insert: Partial<ActionRow> & Pick<ActionRow, 'slug' | 'name' | 'display_name'>;
        Update: Partial<ActionRow>;
        Relationships: [];
      };
      action_runs: {
        Row: ActionRunRow;
        Insert: ActionRunInsert;
        Update: Partial<ActionRunRow>;
        Relationships: [];
      };
      credit_transactions: {
        Row: CreditTransactionRow;
        Insert: Partial<CreditTransactionRow> &
          Pick<CreditTransactionRow, 'user_id' | 'type' | 'amount' | 'reason'>;
        Update: Partial<CreditTransactionRow>;
        Relationships: [];
      };
      credit_packages: {
        Row: CreditPackageRow;
        Insert: Partial<CreditPackageRow> &
          Pick<CreditPackageRow, 'name' | 'display_name' | 'credits' | 'price_cents'>;
        Update: Partial<CreditPackageRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
