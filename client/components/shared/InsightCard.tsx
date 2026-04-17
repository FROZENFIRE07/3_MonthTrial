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
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
  },
  success: {
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: TrendingUp,
    iconColor: 'text-emerald-500',
  },
  achievement: {
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    border: 'border-orange-200 dark:border-orange-800',
    icon: Award,
    iconColor: 'text-orange-500',
  },
  info: {
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
    icon: Info,
    iconColor: 'text-amber-700',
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
    >
      <div className={cn('p-1 rounded-lg', styles.bg)}>
        <Icon className={cn('w-5 h-5', styles.iconColor)} />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>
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
