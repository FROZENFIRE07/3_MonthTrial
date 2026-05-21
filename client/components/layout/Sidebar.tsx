'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { href: '/admin/dashboard', label: 'Home' },
  { href: '/admin/students', label: 'Students' },
  { href: '/admin/attendance', label: 'Attendance' },
  { href: '/admin/tests', label: 'Tests & Marks' },
  { href: '/admin/analytics', label: 'Analytics' },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 transition-transform lg:translate-x-0',
          'bg-white dark:bg-[#1c1b1d]',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{ borderRight: 'none' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="font-bold text-lg gradient-text tracking-tight">{APP_NAME}</span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-[#2a2a2c] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PRO Badge */}
        <div className="mx-4 mb-2 px-3 py-1.5 rounded-lg bg-[#f3f3f3] dark:bg-[#2a2a2c]">
          <p className="text-[0.6875rem] font-medium uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Pro Plan • Lead Coach
          </p>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose()}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative group',
                  isActive
                    ? 'text-[#0056d2] dark:text-[#b2c5ff]'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-[#f3f3f3] dark:hover:bg-[#2a2a2c]'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-[#0056d2]/8 dark:bg-[#b2c5ff]/10 rounded-xl"
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 30,
                    }}
                  />
                )}
                <span className="relative z-10 flex-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>

      </aside>
    </>
  );
}
