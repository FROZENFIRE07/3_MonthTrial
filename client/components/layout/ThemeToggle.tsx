'use client';

import { Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { useThemeStore } from '@/hooks/useTheme';

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2 rounded-xl transition-colors group"
      style={{ background: 'var(--bg-section)' }}
      aria-label="Toggle theme"
      title="Toggle theme (⌘J)"
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 180 : 0 }}
        transition={{ duration: 0.3 }}
      >
        {theme === 'light' ? (
          <Sun className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
        ) : (
          <Moon className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
        )}
      </motion.div>
    </button>
  );
}
