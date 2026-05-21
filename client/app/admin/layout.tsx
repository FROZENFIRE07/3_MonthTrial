'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar, Sidebar } from '@/components/layout';
import { LoadingScreen } from '@/components/shared';
import { useAuth } from '@/hooks';
import { useAuthStore } from '@/hooks/useAuth';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isLoading, isAuthenticated, checkAuth, demoLogin } = useAuth();
  const router = useRouter();

  // Check auth on mount — auto demo login if not authenticated
  useEffect(() => {
    const init = async () => {
      await checkAuth();
      const state = useAuthStore.getState();
      if (!state.isAuthenticated) {
        demoLogin('admin');
      }
    };
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return <LoadingScreen message="Loading CoachPro..." />;
  }

  // Auto demo login if not authenticated (no redirect to login)
  if (!isAuthenticated) {
    demoLogin('admin');
    return <LoadingScreen message="Loading CoachPro..." />;
  }

  if (user?.role !== 'admin') {
    router.push('/student/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

