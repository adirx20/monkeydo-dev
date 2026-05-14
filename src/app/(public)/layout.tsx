import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button/Button';
import './public-layout.css';

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  return (
    <div className="public-layout">
      <header className="public-layout__header">
        <Link className="public-layout__brand" href="/">
          <span className="public-layout__brand-mark" aria-hidden="true">
            M
          </span>
          <span className="public-layout__brand-name">MonkeyDo</span>
        </Link>

        <nav className="public-layout__nav" aria-label="ניווט שיווקי">
          <Link className="public-layout__nav-link" href="/pricing">
            מחירים
          </Link>
          <Link className="public-layout__nav-link" href="/login">
            התחברות
          </Link>
          <Link className="public-layout__nav-cta" href="/signup">
            <Button variant="primary" size="sm">
              התחל עכשיו
            </Button>
          </Link>
        </nav>
      </header>

      <main className="public-layout__main">{children}</main>

      <footer className="public-layout__footer">
        <span>© 2026 MonkeyDo · מאנקי דו</span>
        <div className="public-layout__footer-links">
          <Link href="/pricing">מחירים</Link>
          <Link href="/login">התחברות</Link>
          <Link href="/signup">הרשמה</Link>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
