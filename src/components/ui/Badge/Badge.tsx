import type { HTMLAttributes, ReactNode } from 'react';
import './Badge.css';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'banana';
export type BadgeSize = 'sm' | 'md';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
  children: ReactNode;
}

export const Badge = ({
  tone = 'neutral',
  size = 'sm',
  className,
  children,
  ...rest
}: BadgeProps) => {
  const classes = ['badge', `badge--${tone}`, `badge--${size}`, className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
};
