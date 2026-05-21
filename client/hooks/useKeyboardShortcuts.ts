'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useThemeStore } from './useTheme';
import { ROUTES } from '@/lib/constants';

interface ShortcutHandlers {
  onCommandPalette?: () => void;
  onSearch?: () => void;
  onToggleSidebar?: () => void;
  onNewItem?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers = {}) {
  const router = useRouter();
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      // Escape — always works
      if (e.key === 'Escape') {
        handlers.onEscape?.();
        return;
      }

      // Slash to search — only if not in input
      if (e.key === '/' && !isMeta && !isInput) {
        e.preventDefault();
        handlers.onSearch?.();
        return;
      }

      // All meta shortcuts
      if (!isMeta) return;

      switch (e.key.toLowerCase()) {
        case 'k':
          e.preventDefault();
          handlers.onCommandPalette?.();
          break;
        case 'b':
          e.preventDefault();
          handlers.onToggleSidebar?.();
          break;
        case 'n':
          e.preventDefault();
          handlers.onNewItem?.();
          break;
        case 'j':
          e.preventDefault();
          toggleTheme();
          break;
        case '1':
          e.preventDefault();
          router.push(ROUTES.ADMIN_DASHBOARD);
          break;
        case '2':
          e.preventDefault();
          router.push(ROUTES.ADMIN_STUDENTS);
          break;
        case '3':
          e.preventDefault();
          router.push(ROUTES.ADMIN_ATTENDANCE);
          break;
        case '4':
          e.preventDefault();
          router.push(ROUTES.ADMIN_TESTS);
          break;
        case '5':
          e.preventDefault();
          router.push(ROUTES.ADMIN_ANALYTICS);
          break;
        case '6':
          e.preventDefault();
          router.push(ROUTES.ADMIN_ASSIGNMENTS);
          break;
      }
    },
    [handlers, router, toggleTheme]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
