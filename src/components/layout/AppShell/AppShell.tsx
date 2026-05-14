import type { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/Sidebar/Sidebar';
import { TopBar } from '@/components/layout/TopBar/TopBar';
import './AppShell.css';

interface AppShellProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

export const AppShell = ({ title, subtitle, children }: AppShellProps) => {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-shell__main">
        <TopBar title={title} subtitle={subtitle} />
        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  );
};
