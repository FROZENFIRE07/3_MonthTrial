'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'bg-[#f3f3f3] text-[#424654] dark:bg-[#2a2a2c] dark:text-[#a0a0a5]',
        primary:
          'bg-[#0056d2]/10 text-[#0040a1] dark:bg-[#b2c5ff]/15 dark:text-[#b2c5ff]',
        success:
          'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
        warning:
          'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
        danger:
          'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
        purple:
          'bg-[#822800]/10 text-[#822800] dark:bg-[#ffb59b]/10 dark:text-[#ffb59b]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
