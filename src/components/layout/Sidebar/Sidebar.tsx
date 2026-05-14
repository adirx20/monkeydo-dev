'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType, SVGProps } from 'react';
import {
  ActionsIcon,
  BillingIcon,
  DashboardIcon,
  HistoryIcon,
  SettingsIcon,
} from './icons';
import './Sidebar.css';

interface NavItem {
  label: string;
  href: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'סקירה כללית', href: '/dashboard', Icon: DashboardIcon },
  { label: 'פעולות', href: '/actions', Icon: ActionsIcon },
  { label: 'היסטוריית פעולות', href: '/history', Icon: HistoryIcon },
  { label: 'חיוב ובננות', href: '/billing', Icon: BillingIcon },
  { label: 'הגדרות', href: '/settings', Icon: SettingsIcon },
];

const isActive = (pathname: string, href: string): boolean => {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(`${href}/`);
};

export const Sidebar = () => {
  const pathname = usePathname() ?? '';

  return (
    <aside className="sidebar" aria-label="ניווט ראשי">
      <div className="sidebar__brand">
        <Link className="sidebar__brand-link" href="/dashboard">
          <span className="sidebar__brand-mark" aria-hidden="true">
            M
          </span>
          <span className="sidebar__brand-text">
            <span className="sidebar__brand-name">MonkeyDo</span>
            <span className="sidebar__brand-suffix">מאנקי דו</span>
          </span>
        </Link>
        <span className="sidebar__brand-tagline">אתה בוחר. הקוף עושה.</span>
      </div>

      <nav className="sidebar__nav" aria-label="תפריט">
        <ul className="sidebar__list">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.Icon;
            return (
              <li className="sidebar__item" key={item.href}>
                <Link
                  className={`sidebar__link${active ? ' sidebar__link--active' : ''}`}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="sidebar__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="sidebar__label">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar__footer">
        <span className="sidebar__footer-line">הקוף מוכן לפעולה</span>
      </div>
    </aside>
  );
};
