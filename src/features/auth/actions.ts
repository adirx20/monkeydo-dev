'use server';

import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AUTH_ERRORS, mapAuthError } from './auth-errors';
import type { AuthFormResult } from './auth.types';

const readString = (formData: FormData, key: string): string => {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
};

export const loginAction = async (formData: FormData): Promise<AuthFormResult> => {
  const email = readString(formData, 'email').trim();
  const password = readString(formData, 'password');

  if (!email || !password) {
    return { error: AUTH_ERRORS.missingFields };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: mapAuthError(error) };
  }

  redirect('/dashboard');
};

export const signupAction = async (formData: FormData): Promise<AuthFormResult> => {
  const email = readString(formData, 'email').trim();
  const password = readString(formData, 'password');
  const confirmPassword = readString(formData, 'confirmPassword');

  if (!email || !password || !confirmPassword) {
    return { error: AUTH_ERRORS.missingFields };
  }

  if (password !== confirmPassword) {
    return { error: AUTH_ERRORS.passwordMismatch };
  }

  if (password.length < 6) {
    return { error: AUTH_ERRORS.passwordTooShort };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { error: mapAuthError(error) };
  }

  if (data.session) {
    redirect('/dashboard');
  }

  return { needsEmailConfirmation: true };
};

export const logoutAction = async (): Promise<void> => {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/login');
};
