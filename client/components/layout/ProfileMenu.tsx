'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '@/hooks';
import { useRouter } from 'next/navigation';
import { getInitials } from '@/lib/utils';

export function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-2 rounded-xl transition-colors"
        style={{ background: isOpen ? 'var(--bg-section)' : 'transparent' }}
      >
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center text-white font-semibold text-sm shadow-sm">
          {getInitials(user.name)}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {user.name}
          </p>
          <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
            {user.role}
          </p>
        </div>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-56 rounded-xl overflow-hidden z-50"
            style={{
              background: 'var(--bg-content)',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12)',
              border: '1px solid var(--bg-glass-border)',
            }}
          >
            <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {user.name}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {user.email}
              </p>
            </div>

            <div className="p-2">
              <button
                className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all"
                style={{ color: 'var(--text-secondary)' }}
                onClick={() => {
                  setIsOpen(false);
                  router.push(`/${user.role}/profile`);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-section)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textDecoration = 'underline';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textUnderlineOffset = '3px';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textDecoration = 'none';
                }}
              >
                <User className="w-4 h-4" />
                <span className="menu-label">Profile</span>
              </button>
              <button
                className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all"
                style={{ color: 'var(--text-secondary)' }}
                onClick={() => {
                  setIsOpen(false);
                  router.push(`/${user.role}/settings`);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-section)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textDecoration = 'underline';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textUnderlineOffset = '3px';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  (e.currentTarget.querySelector('.menu-label') as HTMLElement).style.textDecoration = 'none';
                }}
              >
                <Settings className="w-4 h-4" />
                <span className="menu-label">Settings</span>
              </button>
            </div>

            <div className="p-2" style={{ borderTop: '1px solid var(--border-color)' }}>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-500 rounded-lg transition-colors"
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
