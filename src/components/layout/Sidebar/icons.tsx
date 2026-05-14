// MonkeyDo · sidebar icons
// ----------------------------------------------------------------------------
// Small inline SVG icons used by the sidebar nav. Stroke colour follows the
// surrounding text via `currentColor`, so active/inactive states picked up
// from sidebar CSS automatically.

import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const BASE_PROPS: IconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const DashboardIcon = (props: IconProps) => (
  <svg {...BASE_PROPS} {...props}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 9.5V20h5v-6h4v6h5V9.5" />
  </svg>
);

export const ActionsIcon = (props: IconProps) => (
  <svg {...BASE_PROPS} {...props}>
    <path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8L12 3z" />
    <path d="M19 16l.8 2L22 19l-2.2.9L19 22l-.8-2.1L16 19l2.2-1L19 16z" />
  </svg>
);

export const HistoryIcon = (props: IconProps) => (
  <svg {...BASE_PROPS} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const BillingIcon = (props: IconProps) => (
  <svg {...BASE_PROPS} {...props}>
    <path d="M3 8a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
    <path d="M3 8l2.5-3h10L18 8" />
    <circle cx="16" cy="13" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

export const SettingsIcon = (props: IconProps) => (
  <svg {...BASE_PROPS} {...props}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.5 4.5l2.1 2.1M17.4 17.4l2.1 2.1M2 12h3M19 12h3M4.5 19.5l2.1-2.1M17.4 6.6l2.1-2.1" />
  </svg>
);
