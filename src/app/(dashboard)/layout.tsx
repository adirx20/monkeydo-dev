import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell/AppShell';
import { getCurrentUser } from '@/features/auth/session';

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = async ({ children }: DashboardLayoutProps) => {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return <AppShell>{children}</AppShell>;
};

export default DashboardLayout;
