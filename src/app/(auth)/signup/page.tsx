import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/SignupForm/SignupForm';

export const metadata: Metadata = {
  title: 'הרשמה',
};

const SignupPage = () => {
  return <SignupForm />;
};

export default SignupPage;
