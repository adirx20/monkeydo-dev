'use client';

import Link from 'next/link';
import { useState, useTransition, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { signupAction } from '@/features/auth/actions';
import { AUTH_ERRORS } from '@/features/auth/auth-errors';
import '../auth-form.css';
import './SignupForm.css';

export const SignupForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNeedsConfirmation(false);

    if (password !== confirmPassword) {
      setError(AUTH_ERRORS.passwordMismatch);
      return;
    }

    if (password.length < 6) {
      setError(AUTH_ERRORS.passwordTooShort);
      return;
    }

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        const result = await signupAction(formData);
        if (result?.error) {
          setError(result.error);
          return;
        }
        if (result?.needsEmailConfirmation) {
          setNeedsConfirmation(true);
        }
      } catch (err) {
        console.error('signup action failed', err);
        setError(AUTH_ERRORS.generic);
      }
    });
  };

  if (needsConfirmation) {
    return (
      <div className="auth-form signup-form">
        <div className="auth-form__heading">
          <Badge tone="success">בדוק את האימייל שלך</Badge>
          <h1 className="auth-form__title">כמעט שם.</h1>
          <p className="auth-form__lede">שלחנו לך אימייל לאישור החשבון.</p>
        </div>

        <div className="auth-form__alert auth-form__alert--info" role="status">
          <span className="auth-form__alert-icon" aria-hidden="true">
            ✓
          </span>
          <span>אם המייל לא הגיע תוך כמה דקות, בדוק בתיקיית הספאם.</span>
        </div>

        <p className="auth-form__footer">
          כבר אישרת? <Link href="/login">התחברות</Link>
        </p>
      </div>
    );
  }

  return (
    <form className="auth-form signup-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__heading">
        <Badge tone="banana">50 בננות חינם</Badge>
        <h1 className="auth-form__title">יצירת חשבון.</h1>
        <p className="auth-form__lede">
          תוך פחות מדקה הקוף יהיה מוכן לעבודה. נטען לחשבון 50 בננות מתנה לפתיחה.
        </p>
      </div>

      {error ? (
        <div className="auth-form__alert auth-form__alert--error" role="alert">
          <span className="auth-form__alert-icon" aria-hidden="true">
            !
          </span>
          <span>{error}</span>
        </div>
      ) : null}

      <div className="auth-form__fields">
        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-email">
            אימייל
          </label>
          <input
            className="auth-form__input"
            id="signup-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            required
            disabled={isPending}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-password">
            סיסמה
          </label>
          <input
            className="auth-form__input"
            id="signup-password"
            name="password"
            type="password"
            placeholder="לפחות 6 תווים"
            autoComplete="new-password"
            required
            minLength={6}
            disabled={isPending}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <div className="auth-form__field">
          <label className="auth-form__label" htmlFor="signup-confirm-password">
            אישור סיסמה
          </label>
          <input
            className="auth-form__input"
            id="signup-confirm-password"
            name="confirmPassword"
            type="password"
            placeholder="הקלד את הסיסמה שוב"
            autoComplete="new-password"
            required
            minLength={6}
            disabled={isPending}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>

        <Button variant="primary" size="lg" fullWidth disabled={isPending} type="submit">
          {isPending ? 'יוצר חשבון…' : 'צור חשבון'}
        </Button>
      </div>

      <p className="auth-form__footer">
        כבר יש לך חשבון? <Link href="/login">התחברות</Link>
      </p>
    </form>
  );
};
