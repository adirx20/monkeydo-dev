'use client';

import Link from 'next/link';
import { useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button/Button';
import { loginAction } from '@/features/auth/actions';
import { AUTH_ERRORS } from '@/features/auth/auth-errors';
import '../auth-form.css';
import './LoginForm.css';

export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        const result = await loginAction(formData);
        if (result?.error) {
          setError(result.error);
        }
      } catch (err) {
        console.error('login action failed', err);
        setError(AUTH_ERRORS.generic);
      }
    });
  };

  return (
    <form className="auth-form login-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__heading">
        <h1 className="auth-form__title">ברוך שובך.</h1>
        <p className="auth-form__lede">המשך מהמקום שעצרת — הבננות שלך והקוף מחכים.</p>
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
          <label className="auth-form__label" htmlFor="login-email">
            אימייל
          </label>
          <input
            className="auth-form__input"
            id="login-email"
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
          <label className="auth-form__label" htmlFor="login-password">
            סיסמה
          </label>
          <input
            className="auth-form__input"
            id="login-password"
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            disabled={isPending}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <Button variant="primary" size="lg" fullWidth disabled={isPending} type="submit">
          {isPending ? 'מתחבר…' : 'התחבר'}
        </Button>
      </div>

      <p className="auth-form__footer">
        אין לך חשבון עדיין? <Link href="/signup">צור חשבון</Link>
      </p>
    </form>
  );
};
