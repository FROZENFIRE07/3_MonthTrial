'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-[#0040a1] to-[#0056d2] text-white hover:shadow-lg hover:shadow-[#0056d2]/30 hover:-translate-y-0.5 active:translate-y-0 focus:ring-[#0056d2]/50',
        secondary:
          'bg-[#f3f3f3] text-[#1a1c1c] hover:bg-[#e8e8e8] dark:bg-[#2a2a2c] dark:text-[#e5e1e4] dark:hover:bg-[#353437]',
        outline:
          'border-2 border-[#0056d2] text-[#0056d2] hover:bg-[#0056d2] hover:text-white dark:border-[#b2c5ff] dark:text-[#b2c5ff] dark:hover:bg-[#b2c5ff] dark:hover:text-[#131315]',
        ghost:
          'text-[#424654] hover:bg-[#f3f3f3] dark:text-[#a0a0a5] dark:hover:bg-[#2a2a2c]',
        danger:
          'bg-red-500 text-white hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/30',
        success:
          'bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/30',
      },
      size: {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
        icon: 'p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
