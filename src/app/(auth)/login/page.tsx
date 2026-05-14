import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm/LoginForm';

export const metadata: Metadata = {
  title: 'התחברות',
};

const LoginPage = () => {
  return <LoginForm />;
};

export default LoginPage;
