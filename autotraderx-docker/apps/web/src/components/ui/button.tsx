'use client';
import * as React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-glow hover:brightness-110 active:brightness-95',
  secondary:
    'bg-surface-3 text-fg hover:bg-surface-hover border border-border',
  ghost:
    'bg-transparent text-fg hover:bg-surface-3',
  outline:
    'bg-transparent text-fg border border-border-strong hover:bg-surface-3',
  danger:
    'bg-danger/95 text-white hover:bg-danger shadow-soft',
  gold:
    'bg-gold-gradient text-slate-900 font-semibold shadow-soft hover:brightness-110',
};

const sizes: Record<Size, string> = {
  sm:  'h-9 px-3 text-xs rounded-lg gap-1.5',
  md:  'h-10 px-4 text-sm rounded-xl gap-2',
  lg:  'h-12 px-6 text-base rounded-xl gap-2',
  icon:'h-10 w-10 rounded-xl',
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = 'primary',
      size = 'md',
      loading,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60',
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);
