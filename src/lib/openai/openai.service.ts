import 'server-only';

// MonkeyDo · OpenAI service (SERVER-ONLY)
// ----------------------------------------------------------------------------
// Single helper used by every text action handler. Keeps prompts short, output
// capped, and the API key out of any client bundle.
//
// Hard rules:
//   • Never import this file from a client component.
//   • Never log OPENAI_API_KEY.
//   • Never log raw user input.
//   • Never prefix the OpenAI key with NEXT_PUBLIC.
//   • Caller must catch errors — handlers translate them into refund-friendly
//     errors that runAction picks up. Typed error classes let runAction
//     surface distinct Hebrew messages for rate limit, timeout, and config
//     issues without exposing raw OpenAI messages.

import OpenAI from 'openai';

// gpt-4o-mini is a low-cost, text-capable chat model that supports the
// Responses API and is well-suited for short utility actions like summarizing,
// cleaning, and rewriting Hebrew text.
const DEFAULT_MODEL = 'gpt-4o-mini';

const DEFAULT_TEMPERATURE = 0.4;
const DEFAULT_MAX_OUTPUT_TOKENS = 600;

let cachedClient: OpenAI | null = null;

export class OpenAIRateLimitError extends Error {
  constructor(message = 'OpenAI rate limit') {
    super(message);
    this.name = 'OpenAIRateLimitError';
  }
}

export class OpenAITimeoutError extends Error {
  constructor(message = 'OpenAI timeout') {
    super(message);
    this.name = 'OpenAITimeoutError';
  }
}

export class OpenAIConfigError extends Error {
  constructor(message = 'OpenAI config error') {
    super(message);
    this.name = 'OpenAIConfigError';
  }
}

const getClient = (): OpenAI => {
  if (cachedClient) {
    return cachedClient;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new OpenAIConfigError(
      'OPENAI_API_KEY is missing. Add it to .env.local — see .env.local.example.',
    );
  }

  cachedClient = new OpenAI({ apiKey });
  return cachedClient;
};

export interface GenerateTextOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  model?: string;
}

type OpenAIErrorKind = 'rate_limit' | 'timeout' | 'config' | 'unknown';

const classifyError = (err: unknown): OpenAIErrorKind => {
  if (!err || typeof err !== 'object') return 'unknown';
  const e = err as {
    status?: number;
    code?: string;
    name?: string;
    type?: string;
  };

  if (
    e.status === 429 ||
    e.code === 'rate_limit_exceeded' ||
    e.type === 'rate_limit_exceeded'
  ) {
    return 'rate_limit';
  }

  if (e.status === 401 || e.status === 403) {
    return 'config';
  }

  if (
    e.name === 'APIConnectionTimeoutError' ||
    e.name === 'APIConnectionError' ||
    e.code === 'ETIMEDOUT' ||
    e.code === 'ECONNRESET' ||
    e.code === 'ENOTFOUND'
  ) {
    return 'timeout';
  }

  return 'unknown';
};

export const generateTextWithOpenAI = async ({
  systemPrompt,
  userPrompt,
  temperature = DEFAULT_TEMPERATURE,
  maxOutputTokens = DEFAULT_MAX_OUTPUT_TOKENS,
  model = DEFAULT_MODEL,
}: GenerateTextOptions): Promise<string> => {
  const client = getClient();

  try {
    const response = await client.responses.create({
      model,
      instructions: systemPrompt,
      input: userPrompt,
      temperature,
      max_output_tokens: maxOutputTokens,
    });

    const text = (response.output_text ?? '').trim();
    if (!text) {
      throw new Error('OpenAI returned empty output.');
    }

    return text;
  } catch (err) {
    const kind = classifyError(err);

    if (process.env.NODE_ENV !== 'production') {
      const e = err as { status?: number; code?: string; name?: string; message?: string };
      console.warn('[openai] request failed:', {
        kind,
        status: e?.status,
        code: e?.code,
        name: e?.name,
        // message is included for dev triage only; never user-visible.
        message: e?.message,
      });
    }

    if (kind === 'rate_limit') throw new OpenAIRateLimitError();
    if (kind === 'timeout') throw new OpenAITimeoutError();
    if (kind === 'config') throw new OpenAIConfigError();
    throw err;
  }
};
