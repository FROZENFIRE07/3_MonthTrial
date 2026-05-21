'use client';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-t-[#0056D2] dark:border-t-[#3B82F6]',
        sizes[size],
        className
      )}
      style={{ borderColor: 'var(--border-color)', borderTopColor: undefined }}
    />
  );
}

// Standalone exported alias
export function Loading({ size = 'md', className }: LoadingSpinnerProps) {
  return <LoadingSpinner size={size} className={className} />;
}

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={{ background: 'var(--bg-primary)' }}
    >
      <LoadingSpinner size="lg" />
      <p className="animate-pulse text-sm" style={{ color: 'var(--text-muted)' }}>
        {message}
      </p>
    </div>
  );
}
