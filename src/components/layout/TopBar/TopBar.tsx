import Link from 'next/link';
import { CreditBalance } from '@/components/credits/CreditBalance/CreditBalance';
import { Button } from '@/components/ui/Button/Button';
import { UserMenu } from '@/components/layout/UserMenu/UserMenu';
import { getCurrentProfile } from '@/features/profiles/profiles-db';
import './TopBar.css';

interface TopBarProps {
  title?: string;
  subtitle?: string;
}

export const TopBar = async ({ title, subtitle }: TopBarProps) => {
  const profile = await getCurrentProfile();
  const balance = {
    availableCredits: profile?.creditBalance ?? 0,
    usedThisMonth: 0,
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        {title ? <h1 className="topbar__title">{title}</h1> : null}
        {subtitle ? <p className="topbar__subtitle">{subtitle}</p> : null}
      </div>

      <div className="topbar__right">
        <CreditBalance balance={balance} compact />
        <Link className="topbar__buy" href="/billing">
          <Button variant="secondary" size="sm">
            רכישת בננות
          </Button>
        </Link>
        <UserMenu />
      </div>
    </header>
  );
};
