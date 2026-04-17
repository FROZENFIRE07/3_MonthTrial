'use client';

import { cn } from '@/lib/utils';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  size = 'md',
}: ToggleProps) {
  const sizes = {
    sm: { toggle: 'w-8 h-4', dot: 'w-3 h-3', translate: 'translate-x-4' },
    md: { toggle: 'w-11 h-6', dot: 'w-5 h-5', translate: 'translate-x-5' },
    lg: { toggle: 'w-14 h-7', dot: 'w-6 h-6', translate: 'translate-x-7' },
  };

  return (
    <label className="inline-flex items-center gap-3 cursor-pointer">
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={cn(
            sizes[size].toggle,
            'rounded-full transition-all duration-300',
            'bg-gray-200 dark:bg-gray-700',
            'peer-checked:bg-gradient-to-r peer-checked:from-amber-700 peer-checked:to-orange-500',
            'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed'
          )}
        />
        <div
          className={cn(
            sizes[size].dot,
            'absolute left-0.5 top-0.5 rounded-full bg-white shadow-sm transition-all duration-300',
            checked && sizes[size].translate
          )}
        />
      </div>
      {label && (
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </span>
      )}
    </label>
  );
}
