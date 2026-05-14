import Link from 'next/link';
import type { ReactNode } from 'react';
import './auth-layout.css';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="auth-layout">
      <div className="auth-layout__panel">
        <Link className="auth-layout__brand" href="/">
          <span className="auth-layout__brand-mark" aria-hidden="true">
            M
          </span>
          <span className="auth-layout__brand-name">MonkeyDo</span>
        </Link>

        {children}
      </div>

      <aside className="auth-layout__visual" aria-hidden="true">
        <div className="auth-layout__visual-grid" />
        <div className="auth-layout__visual-card">
          <span className="auth-layout__visual-eyebrow">MonkeyDo · מאנקי דו</span>
          <p className="auth-layout__visual-quote">
            אתה בוחר. הקוף עושה. קטלוג של פעולות חכמות שעובדות עבורך, מבוססות על בננות.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default AuthLayout;
