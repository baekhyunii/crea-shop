import * as React from 'react';
import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-primary text-primary-foreground',
  secondary: 'bg-secondary text-secondary-foreground',
  destructive: 'bg-accent text-white',
  outline: 'border border-border text-foreground bg-transparent',
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-500 text-black',
  new: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
} as const;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variants;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
