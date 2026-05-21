'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, TrendingUp, Award, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InsightCardProps {
  type: 'warning' | 'success' | 'info' | 'achievement';
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const typeStyles = {
  warning: {
    bg: 'bg-amber-50 dark:bg-amber-900/15',
    border: 'border-amber-200/50 dark:border-amber-800/30',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    stripe: '#f59e0b',
  },
  success: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/15',
    border: 'border-emerald-200/50 dark:border-emerald-800/30',
    icon: TrendingUp,
    iconColor: 'text-emerald-500',
    stripe: '#10b981',
  },
  achievement: {
    bg: 'bg-[#822800]/5 dark:bg-[#ffb59b]/5',
    border: 'border-[#822800]/15 dark:border-[#ffb59b]/15',
    icon: Award,
    iconColor: 'text-[#822800] dark:text-[#ffb59b]',
    stripe: '#822800',
  },
  info: {
    bg: 'bg-[#0056d2]/5 dark:bg-[#b2c5ff]/5',
    border: 'border-[#0056d2]/15 dark:border-[#b2c5ff]/15',
    icon: Info,
    iconColor: 'text-[#0056d2] dark:text-[#b2c5ff]',
    stripe: '#0056d2',
  },
};

export function InsightCard({ type, message, action }: InsightCardProps) {
  const styles = typeStyles[type];
  const Icon = styles.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border',
        styles.bg,
        styles.border
      )}
      style={{ borderLeft: `3px solid ${styles.stripe}` }}
    >
      <div className={cn('p-1 rounded-lg', styles.bg)}>
        <Icon className={cn('w-5 h-5', styles.iconColor)} />
      </div>
      <div className="flex-1">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{message}</p>
        {action && (
          <button
            onClick={action.onClick}
            className={cn(
              'mt-2 text-sm font-medium underline-offset-4 hover:underline',
              styles.iconColor
            )}
          >
            {action.label}
          </button>
        )}
      </div>
    </motion.div>
  );
}
