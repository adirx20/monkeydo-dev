interface SupabaseLikeError {
  message?: string;
  code?: string;
  status?: number;
}

const DEFAULT_ERROR = 'משהו השתבש. נסה שוב בעוד רגע.';

export const mapAuthError = (error: SupabaseLikeError | null | undefined): string => {
  if (!error) return DEFAULT_ERROR;

  const code = (error.code ?? '').toLowerCase();
  const message = (error.message ?? '').toLowerCase();

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return 'אימייל או סיסמה לא נכונים.';
  }

  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'יש לאשר את כתובת האימייל לפני ההתחברות.';
  }

  if (
    code === 'user_already_exists' ||
    message.includes('already registered') ||
    message.includes('user already')
  ) {
    return 'משתמש עם האימייל הזה כבר קיים.';
  }

  if (
    code === 'weak_password' ||
    message.includes('password should be') ||
    message.includes('password is too short')
  ) {
    return 'הסיסמה צריכה להיות חזקה יותר.';
  }

  if (message.includes('rate limit') || code.includes('rate_limit')) {
    return 'יותר מדי ניסיונות. נסה שוב בעוד מספר דקות.';
  }

  if (message.includes('invalid email') || message.includes('email address')) {
    return 'כתובת האימייל לא תקינה.';
  }

  return DEFAULT_ERROR;
};

export const AUTH_ERRORS = {
  passwordMismatch: 'הסיסמאות לא תואמות.',
  passwordTooShort: 'הסיסמה צריכה להכיל לפחות 6 תווים.',
  missingFields: 'יש למלא את כל השדות.',
  generic: DEFAULT_ERROR,
} as const;
