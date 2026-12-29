'use client';

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] cursor-pointer select-none touch-manipulation',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] hover:opacity-92 shadow-sm',
        secondary:
          'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] shadow-[0_1px_2px_rgba(43,17,21,0.04)]',
        cyan: 'bg-[var(--accent-secondary)] text-[var(--accent-secondary-ink)] hover:opacity-90 shadow-sm',
        ghost: 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
        danger: 'bg-[var(--status-error)] text-[#FFF9EB] hover:opacity-92',
        outline:
          'bg-transparent border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)]',
      },
      size: {
        sm: 'min-h-10 px-4 text-xs',
        md: 'min-h-11 px-4.5 text-sm',
        lg: 'min-h-12 px-6 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = 'Button';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-6 shadow-[0_4px_18px_-10px_rgba(43,17,21,0.10)]',
        className
      )}
      {...props}
    />
  );
}

export function GlassCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl glass-panel p-4 sm:p-6', className)} {...props} />;
}

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase whitespace-nowrap',
  {
    variants: {
      variant: {
        neutral: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]',
        lime: 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] border border-[var(--accent-primary)]/25',
        cyan: 'bg-[var(--accent-secondary)]/35 text-[var(--accent-secondary-ink)] border border-[var(--accent-secondary)]/60',
        success: 'bg-[#2F6F4E]/12 text-[#2F6F4E] border border-[#2F6F4E]/28',
        warning: 'bg-[#A16207]/12 text-[#A16207] border border-[#A16207]/28',
        error: 'bg-[#8F1D2C]/12 text-[#8F1D2C] border border-[#8F1D2C]/28',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'min-h-11 w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'min-h-11 w-full rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Select.displayName = 'Select';

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] leading-none">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}

export function StatCard({
  label,
  value,
  subvalue,
  icon,
  accent = 'neutral',
  className,
}: {
  label: string;
  value: string | number;
  subvalue?: string;
  icon?: React.ReactNode;
  accent?: 'neutral' | 'lime' | 'cyan' | 'success' | 'warning';
  className?: string;
}) {
  const accentBar =
    accent === 'lime'
      ? 'border-t-4 border-t-[var(--accent-primary)]'
      : accent === 'cyan'
      ? 'border-t-4 border-t-[var(--accent-secondary)]'
      : accent === 'success'
      ? 'border-t-4 border-t-[#2F6F4E]'
      : accent === 'warning'
      ? 'border-t-4 border-t-[#A16207]'
      : 'border-t-4 border-t-[var(--bg-elevated)]';
  return (
    <Card className={cn('flex flex-col gap-1.5 p-4 sm:p-5', accentBar, className)}>
      <div className="flex items-center justify-between gap-2 text-[var(--text-secondary)]">
        <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
        {icon && <span className="opacity-85">{icon}</span>}
      </div>
      <div className="font-display text-3xl sm:text-[34px] font-extrabold tracking-tight text-[var(--text-primary)] tabular-nums leading-none mt-0.5">
        {value}
      </div>
      {subvalue && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subvalue}</p>}
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-secondary)] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-card)] text-[var(--accent-primary)] border border-[var(--border-subtle)]">
        {icon}
      </div>
      <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="h-28 w-full rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] animate-pulse" />
  );
}
