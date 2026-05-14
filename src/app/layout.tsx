import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'MonkeyDo — מאנקי דו',
    template: '%s · MonkeyDo',
  },
  description:
    'אתה בוחר. הקוף עושה. MonkeyDo היא פלטפורמת פעולות חכמות מוכנות לשימוש — בוחרים פעולה, מספקים קלט ומקבלים תוצאה. משלמים בבננות, רק על מה שמריצים.',
  icons: {
    icon: '/favicon.svg',
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <html lang="he" dir="rtl">
      <body>
        <div className="ambient-grid" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
