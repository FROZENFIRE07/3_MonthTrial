'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  accentColor?: 'blue' | 'green' | 'yellow' | 'purple' | 'red';
}

const accentColors = {
  blue: {
    bg: 'bg-[#0056d2]/8 dark:bg-[#b2c5ff]/10',
    icon: 'text-[#0056d2] dark:text-[#b2c5ff]',
    border: 'border-l-[#0056d2]',
    stripe: '#0056d2',
  },
  green: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/15',
    icon: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-l-emerald-500',
    stripe: '#10b981',
  },
  yellow: {
    bg: 'bg-amber-50 dark:bg-amber-900/15',
    icon: 'text-amber-600 dark:text-amber-400',
    border: 'border-l-amber-500',
    stripe: '#f59e0b',
  },
  purple: {
    bg: 'bg-[#822800]/8 dark:bg-[#ffb59b]/10',
    icon: 'text-[#822800] dark:text-[#ffb59b]',
    border: 'border-l-[#822800]',
    stripe: '#822800',
  },
  red: {
    bg: 'bg-red-50 dark:bg-red-900/15',
    icon: 'text-red-500',
    border: 'border-l-red-500',
    stripe: '#ef4444',
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'blue',
}: StatsCardProps) {
  const colors = accentColors[accentColor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'premium-card p-6 border-l-4',
        colors.border
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {value}
            </h3>
            {trend && (
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-emerald-500' : 'text-red-500'
                )}
              >
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', colors.bg)}>
          <Icon className={cn('w-6 h-6', colors.icon)} />
        </div>
      </div>
    </motion.div>
  );
}
