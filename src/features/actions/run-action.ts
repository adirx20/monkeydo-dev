'use server';

// Server action that orchestrates a real action run:
//   1. Authenticate the caller.
//   2. Fetch the action server-side (cost is read from the DB, never the client).
//   3. Look up the handler.
//   4. Validate input (per-action character limits).
//   5. Per-user rate limit check (rolling 60-second window, 5 runs max).
//   6. reserve_credits → execute handler → charge_reserved_credits.
//      Any failure path → refund_reserved_credits.
//
// Input validation and rate-limit checks happen BEFORE reserve, so a rejected
// run never moves the user's balance and never creates a row in action_runs
// or credit_transactions. The user never controls credit_cost or
// credits_charged.

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/service';
import {
  OpenAIConfigError,
  OpenAIRateLimitError,
  OpenAITimeoutError,
} from '@/lib/openai/openai.service';
import { fetchActionBySlug } from './actions-db';
import { getHandler } from './handlers/handler-registry';
import { validateActionInput } from './action-validation';
import { assertActionRateLimit } from './action-rate-limit';
import type {
  ActionHandlerInput,
  RunActionInput,
  RunActionResult,
} from './handlers/action-handler.types';

const ERROR_GENERIC = 'לא הצלחנו להריץ את הפעולה. נסה שוב בעוד רגע.';
const ERROR_REFUNDED = 'אירעה שגיאה זמנית. הבננות הוחזרו לחשבון.';
const ERROR_OPENAI_RATE_LIMITED =
  'המערכת עמוסה כרגע. הבננות הוחזרו לחשבון. נסה שוב בעוד רגע.';
const ERROR_OPENAI_TIMEOUT =
  'שירות ה-AI לא הגיב בזמן. הבננות הוחזרו לחשבון. נסה שוב בעוד רגע.';
const ERROR_OPENAI_CONFIG =
  'תקלה זמנית בשירות. הבננות הוחזרו לחשבון. נסה שוב מאוחר יותר.';
const ERROR_INSUFFICIENT = 'אין לך מספיק בננות להפעלת הפעולה.';
const ERROR_UNAUTH = 'יש להתחבר כדי להפעיל פעולה.';
const ERROR_NOT_FOUND = 'הפעולה לא נמצאה.';
const ERROR_UNAVAILABLE = 'הפעולה הזו עדיין לא זמינה.';
const ERROR_NO_HANDLER = 'הפעולה הזו תתחבר בקרוב.';

type ServiceClient = ReturnType<typeof createSupabaseServiceClient>;

interface ReserveResult {
  run_id: string;
  new_balance: number;
}

// supabase-js's rpc generic falls back to `never` against hand-written
// Database types. Cast args via `as never` at each call site — runtime is
// untouched because the call still goes through `service.rpc(...)` as a method
// (preserving `this`). When we replace database.types.ts with `supabase gen
// types` output, the casts can be removed.
type RpcArgs = Record<string, unknown>;

interface HandlerFailureMapping {
  userMessage: string;
  refundReason: string;
}

const mapHandlerError = (err: unknown): HandlerFailureMapping => {
  if (err instanceof OpenAIRateLimitError) {
    return { userMessage: ERROR_OPENAI_RATE_LIMITED, refundReason: 'openai rate limit' };
  }
  if (err instanceof OpenAITimeoutError) {
    return { userMessage: ERROR_OPENAI_TIMEOUT, refundReason: 'openai timeout' };
  }
  if (err instanceof OpenAIConfigError) {
    return { userMessage: ERROR_OPENAI_CONFIG, refundReason: 'openai config' };
  }
  return { userMessage: ERROR_REFUNDED, refundReason: 'handler failure' };
};

const refundQuiet = async (
  service: ServiceClient,
  runId: string,
  reason: string,
): Promise<void> => {
  try {
    const args: RpcArgs = {
      p_run_id: runId,
      p_error_message: reason,
    };
    const { error } = await service.rpc('refund_reserved_credits', args as never);
    if (error) {
      console.warn('[run-action] refund failed:', error.message);
    }
  } catch (err) {
    console.warn('[run-action] refund threw:', err);
  }
};

const devLog = (event: string, payload: Record<string, unknown>): void => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[run-action] ${event}`, payload);
  }
};

export const runAction = async (
  input: RunActionInput,
): Promise<RunActionResult> => {
  const slug = (input?.actionSlug ?? '').trim();
  const rawInput = input?.userInput;

  if (!slug) return { success: false, error: ERROR_NOT_FOUND };

  // 1. Authenticated user.
  const supabase = await createSupabaseServerClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { success: false, error: ERROR_UNAUTH };
  }

  // 2. Action (cost is read from DB only).
  const action = await fetchActionBySlug(slug);
  if (!action) return { success: false, error: ERROR_NOT_FOUND };
  if (action.status !== 'available') {
    return { success: false, error: ERROR_UNAVAILABLE };
  }

  // 3. Handler.
  const handler = getHandler(action.slug);
  if (!handler) return { success: false, error: ERROR_NO_HANDLER };

  // 4. Input validation (server-side source of truth).
  //    Rejected runs never reserve credits or create rows.
  const validation = validateActionInput(action.slug, rawInput);
  if (!validation.ok) {
    devLog('validation_failed', {
      slug: action.slug,
      code: validation.code,
      inputLength: typeof rawInput === 'string' ? rawInput.length : 0,
    });
    return { success: false, error: validation.message };
  }

  const userInput = validation.value;

  // 5. Rate limit (rolling 60-second window of action_runs for this user).
  const rate = await assertActionRateLimit(userData.user.id);
  if (!rate.ok) {
    devLog('rate_limited', {
      slug: action.slug,
      userId: userData.user.id.slice(0, 8) + '…',
    });
    return { success: false, error: rate.message ?? ERROR_GENERIC };
  }

  devLog('start', {
    slug: action.slug,
    inputLength: userInput.length,
    cost: action.creditCost,
  });

  // 6. Service-role client.
  let service: ServiceClient;
  try {
    service = createSupabaseServiceClient();
  } catch (err) {
    console.warn('[run-action] service client init failed:', err);
    return { success: false, error: ERROR_GENERIC };
  }

  // 7. Reserve. Direct method call on the client so `this` stays bound.
  const reserveArgs: RpcArgs = {
    p_user_id: userData.user.id,
    p_action_slug: action.slug,
    p_amount: action.creditCost,
    p_reason: `Run action: ${action.slug}`,
    p_input: { text: userInput },
  };
  const { data: reserveData, error: reserveError } = await service.rpc(
    'reserve_credits',
    reserveArgs as never,
  );

  if (reserveError) {
    const message = (reserveError.message ?? '').toLowerCase();
    if (message.includes('insufficient_credits') || message.includes('insufficient')) {
      return { success: false, error: ERROR_INSUFFICIENT };
    }
    console.warn('[run-action] reserve failed:', reserveError.message);
    return { success: false, error: ERROR_GENERIC };
  }

  const reserved = reserveData as ReserveResult | null;
  const runId = reserved?.run_id;
  if (!runId) {
    console.warn('[run-action] reserve returned no run_id:', reserveData);
    return { success: false, error: ERROR_GENERIC };
  }

  // 8. Run the handler.
  const handlerInput: ActionHandlerInput = { text: userInput };
  let handlerOutput: string;
  try {
    const handlerResult = await handler(handlerInput);
    if (!handlerResult.success) {
      await refundQuiet(service, runId, handlerResult.error);
      return { success: false, error: ERROR_REFUNDED };
    }
    handlerOutput = handlerResult.output;
  } catch (err) {
    const { userMessage, refundReason } = mapHandlerError(err);
    devLog('handler_failed', { slug: action.slug, refundReason });
    await refundQuiet(service, runId, refundReason);
    return { success: false, error: userMessage };
  }

  // 9. Charge.
  const chargeArgs: RpcArgs = {
    p_run_id: runId,
    p_output: { text: handlerOutput },
  };
  const { error: chargeError } = await service.rpc(
    'charge_reserved_credits',
    chargeArgs as never,
  );

  if (chargeError) {
    console.warn('[run-action] charge failed:', chargeError.message);
    await refundQuiet(service, runId, 'charge step failed');
    return { success: false, error: ERROR_REFUNDED };
  }

  devLog('completed', { slug: action.slug, runId });

  return { success: true, runId, output: handlerOutput };
};
