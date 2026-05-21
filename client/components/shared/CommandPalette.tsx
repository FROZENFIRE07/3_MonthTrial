'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Users,
  ClipboardList,
  FileText,
  BarChart3,

  Sun,
  Moon,

  Settings,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { ROUTES, KEYBOARD_SHORTCUTS } from '@/lib/constants';
import { useThemeStore } from '@/hooks/useTheme';
import { useAuthStore } from '@/hooks/useAuth';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const theme = useThemeStore((state) => state.theme);
  const logout = useAuthStore((state) => state.logout);

  const commands: CommandItem[] = [
    // Navigation
    {
      id: 'dashboard',
      label: 'Go to Home',
      icon: <LayoutDashboard className="w-4 h-4" />,
      shortcut: '⌘1',
      action: () => { router.push(ROUTES.ADMIN_DASHBOARD); onClose(); },
      category: 'Navigation',
    },
    {
      id: 'students',
      label: 'Go to Students',
      icon: <Users className="w-4 h-4" />,
      shortcut: '⌘2',
      action: () => { router.push(ROUTES.ADMIN_STUDENTS); onClose(); },
      category: 'Navigation',
    },
    {
      id: 'attendance',
      label: 'Go to Attendance',
      icon: <ClipboardList className="w-4 h-4" />,
      shortcut: '⌘3',
      action: () => { router.push(ROUTES.ADMIN_ATTENDANCE); onClose(); },
      category: 'Navigation',
    },
    {
      id: 'tests',
      label: 'Go to Tests & Marks',
      icon: <FileText className="w-4 h-4" />,
      shortcut: '⌘4',
      action: () => { router.push(ROUTES.ADMIN_TESTS); onClose(); },
      category: 'Navigation',
    },
    {
      id: 'analytics',
      label: 'Go to Analytics',
      icon: <BarChart3 className="w-4 h-4" />,
      shortcut: '⌘5',
      action: () => { router.push(ROUTES.ADMIN_ANALYTICS); onClose(); },
      category: 'Navigation',
    },


    // Actions
    {
      id: 'theme',
      label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
      shortcut: '⌘J',
      action: () => { toggleTheme(); onClose(); },
      category: 'Actions',
    },
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="w-4 h-4" />,
      action: () => { logout(); router.push(ROUTES.LOGIN); onClose(); },
      category: 'Actions',
    },
  ];

  const filteredCommands = query
    ? commands.filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(query.toLowerCase()) ||
          cmd.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  // Group by category
  const grouped = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  const flatList = filteredCommands;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((i) => Math.min(i + 1, flatList.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((i) => Math.max(i - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (flatList[selectedIndex]) {
            flatList[selectedIndex].action();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [flatList, selectedIndex, onClose]
  );

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="cmd-palette-overlay"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="cmd-palette"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
              <Search className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent border-none outline-none text-sm"
                style={{ color: 'var(--text-primary)' }}
              />
              <span className="kbd">Esc</span>
            </div>

            {/* Results */}
            <div
              ref={listRef}
              className="max-h-80 overflow-y-auto py-2 no-scrollbar"
            >
              {Object.entries(grouped).length === 0 && (
                <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No results found
                </div>
              )}

              {Object.entries(grouped).map(([category, items]) => (
                <div key={category}>
                  <div
                    className="px-4 py-1.5 text-xs font-medium uppercase"
                    style={{ color: 'var(--text-muted)', letterSpacing: '0.05em' }}
                  >
                    {category}
                  </div>
                  {items.map((item) => {
                    const globalIndex = flatList.indexOf(item);
                    const isSelected = globalIndex === selectedIndex;

                    return (
                      <button
                        key={item.id}
                        data-index={globalIndex}
                        onClick={item.action}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
                        style={{
                          color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)',
                          background: isSelected ? 'var(--bg-section)' : 'transparent',
                        }}
                      >
                        <span className="flex-shrink-0" style={{ opacity: 0.7 }}>
                          {item.icon}
                        </span>
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.shortcut && (
                          <span className="kbd">{item.shortcut}</span>
                        )}
                        {isSelected && (
                          <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div
              className="flex items-center gap-4 px-4 py-2.5 border-t text-xs"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
            >
              <span className="flex items-center gap-1"><span className="kbd">↑↓</span> Navigate</span>
              <span className="flex items-center gap-1"><span className="kbd">↵</span> Select</span>
              <span className="flex items-center gap-1"><span className="kbd">Esc</span> Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
