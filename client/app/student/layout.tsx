'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  LayoutDashboard,
  TrendingUp,
  CalendarCheck,
  Bell,
} from 'lucide-react';
import { LoadingScreen } from '@/components/shared';
import { ThemeToggle, ProfileMenu } from '@/components/layout';
import { useAuth } from '@/hooks';
import { useAuthStore } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';

const navItems = [
  { href: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/student/performance', icon: TrendingUp, label: 'Performance' },
  { href: '/student/attendance', icon: CalendarCheck, label: 'Attendance' },
  { href: '/student/notices', icon: Bell, label: 'Notices' },
];

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, isAuthenticated, checkAuth, demoLogin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      const state = useAuthStore.getState();
      if (!state.isAuthenticated) {
        demoLogin('student');
      }
    };
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return <LoadingScreen message="Loading..." />;
  }

  // Auto demo login if not authenticated
  if (!isAuthenticated) {
    demoLogin('student');
    return <LoadingScreen message="Loading..." />;
  }

  if (user?.role !== 'student') {
    router.push('/admin/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Top Header */}
      <header
        className="sticky top-0 z-30"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg gradient-text tracking-tight">
              {APP_NAME}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ProfileMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 px-4 py-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 safe-area-inset-bottom"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors',
                  isActive
                    ? 'text-[#0056d2] dark:text-[#b2c5ff]'
                    : 'text-gray-500 dark:text-gray-400'
                )}
              >
                <div
                  className={cn(
                    'p-2 rounded-xl transition-colors',
                    isActive && 'bg-[#0056d2]/8 dark:bg-[#b2c5ff]/10'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

