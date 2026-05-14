// MonkeyDo · action input validation
// ----------------------------------------------------------------------------
// Per-action character limits used as PRODUCT / BUSINESS safety, not
// security. They keep the OpenAI bill predictable and prevent a single
// pasted document from running away with a user's bananas.
//
// These limits can be tuned per action over time without changing this
// module's API. They live here (not in the DB) so the runner and the client
// counter share the same source of truth.
//
// This file is pure logic — no server-only imports — so the client UI can
// import it for the character counter while the server uses the same
// `validateActionInput()` for the authoritative check before reserving
// credits.

export type ActionValidationCode =
  | 'empty'
  | 'too_short'
  | 'too_long'
  | 'invalid_input'
  | 'unknown_action';

export type ActionValidationResult =
  | { ok: true; value: string }
  | { ok: false; code: ActionValidationCode; message: string };

export interface ActionInputLimits {
  /** Inclusive lower bound (after trim). */
  minChars: number;
  /** Inclusive upper bound (after trim). */
  maxChars: number;
  /** Hebrew message shown when the input is below `minChars`. */
  tooShort: string;
  /** Hebrew message shown when the input exceeds `maxChars`. */
  tooLong: string;
}

const LIMITS: Record<string, ActionInputLimits> = {
  'text-summarizer': {
    minChars: 80,
    maxChars: 6000,
    tooShort: 'הטקסט קצר מדי לסיכום.',
    tooLong: 'הטקסט ארוך מדי. נסה לקצר אותו לפני ההרצה.',
  },
  'clean-messy-text': {
    minChars: 10,
    maxChars: 5000,
    tooShort: 'יש להזין טקסט לניקוי.',
    tooLong: 'הטקסט ארוך מדי לניקוי בפעולה אחת.',
  },
  'product-description-generator': {
    minChars: 20,
    maxChars: 3000,
    tooShort: 'יש להזין מספיק פרטים על המוצר.',
    tooLong: 'הפרטים ארוכים מדי. נסה לקצר אותם.',
  },
  'translate-improve-text': {
    minChars: 10,
    maxChars: 5000,
    tooShort: 'יש להזין טקסט לתרגום או שיפור.',
    tooLong: 'הטקסט ארוך מדי לפעולה אחת.',
  },
};

const UNKNOWN_ACTION_MESSAGE = 'הפעולה הזו עדיין לא זמינה.';
const INVALID_INPUT_MESSAGE = 'יש להזין טקסט תקין לפני הפעלת הפעולה.';

export const getActionLimits = (slug: string): ActionInputLimits | null => {
  return LIMITS[slug] ?? null;
};

export const validateActionInput = (
  slug: string,
  input: unknown,
): ActionValidationResult => {
  const limits = LIMITS[slug];
  if (!limits) {
    return {
      ok: false,
      code: 'unknown_action',
      message: UNKNOWN_ACTION_MESSAGE,
    };
  }

  if (typeof input !== 'string') {
    return {
      ok: false,
      code: 'invalid_input',
      message: INVALID_INPUT_MESSAGE,
    };
  }

  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return { ok: false, code: 'empty', message: limits.tooShort };
  }

  if (trimmed.length < limits.minChars) {
    return { ok: false, code: 'too_short', message: limits.tooShort };
  }

  if (trimmed.length > limits.maxChars) {
    return { ok: false, code: 'too_long', message: limits.tooLong };
  }

  return { ok: true, value: trimmed };
};
