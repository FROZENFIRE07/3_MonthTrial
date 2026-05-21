'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Bell,
  Shield,
  Palette,
  Info,
  Download,
  Trash2,
  Moon,
  Sun,
  Monitor,
  Mail,
  BellRing,
  CalendarDays,
  Minimize2,
  CheckCircle2,
  Zap,
  Heart,
} from 'lucide-react';
import { Card, Badge, Button, Toggle } from '@/components/ui';
import { useTheme } from '@/hooks';

// ═══════════════════════════════════════════════════
//  TOAST NOTIFICATION
// ═══════════════════════════════════════════════════
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl"
      style={{
        background: 'var(--bg-content)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px var(--border-color)',
      }}
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(16, 185, 129, 0.12)' }}
      >
        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        {message}
      </p>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════
//  SETTINGS ROW COMPONENT
// ═══════════════════════════════════════════════════
function SettingRow({
  icon: Icon,
  iconColor,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  iconColor?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 group">
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
          style={{ background: `${iconColor || 'var(--accent-primary)'}14` }}
        >
          <Icon
            className="w-[18px] h-[18px]"
            style={{ color: iconColor || 'var(--accent-primary)' }}
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </p>
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {description}
          </p>
        </div>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
//  SECTION WRAPPER
// ═══════════════════════════════════════════════════
function SettingsSection({
  icon: Icon,
  title,
  description,
  accentColor,
  index,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  accentColor: string;
  index: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: 0.1 + index * 0.1,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <div
        className="premium-card p-6 overflow-hidden relative"
        style={{ borderLeft: `4px solid ${accentColor}` }}
      >
        {/* Subtle top-right glow */}
        <div
          className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-[0.04] pointer-events-none"
          style={{ background: accentColor }}
        />

        {/* Section Header */}
        <div className="flex items-center gap-3 mb-1">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${accentColor}14` }}
          >
            <Icon className="w-5 h-5" style={{ color: accentColor }} />
          </div>
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              {title}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {description}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px my-3"
          style={{ background: 'var(--border-color)', opacity: 0.6 }}
        />

        {/* Settings Content */}
        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          {children}
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════
//  MAIN SETTINGS PAGE
// ═══════════════════════════════════════════════════
export default function AdminSettings() {
  const { theme, toggleTheme } = useTheme();

  // Local settings state
  const [compactMode, setCompactMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Toast state
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleToggle = (
    setter: (val: boolean) => void,
    newValue: boolean,
    message: string
  ) => {
    setter(newValue);
    showToast(message);
  };

  const handleExportData = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      showToast('Data exported successfully');
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Settings className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--accent-primary)' }}
          >
            Configuration
          </p>
        </div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Settings
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Manage your preferences, notifications, and account settings.
        </p>
      </motion.div>

      {/* ═══════════════════════════════════════════════════
          APPEARANCE SECTION
          ═══════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Palette}
        title="Appearance"
        description="Customize the look and feel of your workspace"
        accentColor="#8b5cf6"
        index={0}
      >
        <SettingRow
          icon={theme === 'dark' ? Moon : Sun}
          iconColor="#f59e0b"
          title="Theme"
          description={`Currently using ${theme} mode. Toggle to switch.`}
        >
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {theme === 'light' ? (
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5" /> Light
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5" /> Dark
                </span>
              )}
            </span>
            <Toggle
              checked={theme === 'dark'}
              onChange={() => {
                toggleTheme();
                showToast(`Switched to ${theme === 'light' ? 'dark' : 'light'} mode`);
              }}
            />
          </div>
        </SettingRow>

        <SettingRow
          icon={Minimize2}
          iconColor="#8b5cf6"
          title="Compact Mode"
          description="Reduce spacing and padding for denser information display"
        >
          <Toggle
            checked={compactMode}
            onChange={(val) =>
              handleToggle(setCompactMode, val, `Compact mode ${val ? 'enabled' : 'disabled'}`)
            }
          />
        </SettingRow>
      </SettingsSection>

      {/* ═══════════════════════════════════════════════════
          NOTIFICATIONS SECTION
          ═══════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Bell}
        title="Notifications"
        description="Choose how and when you'd like to be notified"
        accentColor="#0056d2"
        index={1}
      >
        <SettingRow
          icon={Mail}
          iconColor="#0056d2"
          title="Email Notifications"
          description="Receive important updates and alerts via email"
        >
          <Toggle
            checked={emailNotifications}
            onChange={(val) =>
              handleToggle(
                setEmailNotifications,
                val,
                `Email notifications ${val ? 'enabled' : 'disabled'}`
              )
            }
          />
        </SettingRow>

        <SettingRow
          icon={BellRing}
          iconColor="#10b981"
          title="Push Notifications"
          description="Get real-time push notifications in your browser"
        >
          <Toggle
            checked={pushNotifications}
            onChange={(val) =>
              handleToggle(
                setPushNotifications,
                val,
                `Push notifications ${val ? 'enabled' : 'disabled'}`
              )
            }
          />
        </SettingRow>

        <SettingRow
          icon={CalendarDays}
          iconColor="#f59e0b"
          title="Weekly Digest"
          description="Receive a summary of the week's activity every Monday"
        >
          <Toggle
            checked={weeklyDigest}
            onChange={(val) =>
              handleToggle(setWeeklyDigest, val, `Weekly digest ${val ? 'enabled' : 'disabled'}`)
            }
          />
        </SettingRow>
      </SettingsSection>

      {/* ═══════════════════════════════════════════════════
          DATA & PRIVACY SECTION
          ═══════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Shield}
        title="Data & Privacy"
        description="Manage your data, exports, and account"
        accentColor="#10b981"
        index={2}
      >
        <SettingRow
          icon={Download}
          iconColor="#10b981"
          title="Export Data"
          description="Download all your data including students, batches, and test records"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportData}
            isLoading={isExporting}
            disabled={isExporting}
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>
        </SettingRow>

        <SettingRow
          icon={Trash2}
          iconColor="#ef4444"
          title="Delete Account"
          description="Permanently delete your account and all associated data"
        >
          {!showDeleteConfirm ? (
            <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2"
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  showToast('Account deletion is disabled in demo mode');
                }}
              >
                Confirm Delete
              </Button>
            </motion.div>
          )}
        </SettingRow>
      </SettingsSection>

      {/* ═══════════════════════════════════════════════════
          ABOUT SECTION
          ═══════════════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.4,
          duration: 0.5,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <div
          className="premium-card p-6 overflow-hidden relative"
          style={{ borderLeft: '4px solid #6366f1' }}
        >
          {/* Background glow */}
          <div
            className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full opacity-[0.03] pointer-events-none"
            style={{
              background: 'radial-gradient(circle, #6366f1, transparent)',
            }}
          />

          {/* Section Header */}
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(99, 102, 241, 0.1)' }}
            >
              <Info className="w-5 h-5" style={{ color: '#6366f1' }} />
            </div>
            <div>
              <h2
                className="text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                About
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                App information and credits
              </p>
            </div>
          </div>

          <div
            className="h-px my-3"
            style={{ background: 'var(--border-color)', opacity: 0.6 }}
          />

          {/* App Info */}
          <div className="space-y-4">
            {/* CoachPro Branding */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center shadow-lg shadow-[#0056d2]/20">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3
                    className="text-lg font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Coach
                    <span
                      className="bg-gradient-to-r from-[#0040a1] to-[#0056d2] bg-clip-text"
                      style={{ WebkitTextFillColor: 'transparent' }}
                    >
                      Pro
                    </span>
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Premium Coaching Management System
                  </p>
                </div>
              </div>
              <Badge variant="primary">v1.0.0</Badge>
            </div>

            {/* Details Grid */}
            <div
              className="grid grid-cols-2 gap-3 p-4 rounded-xl"
              style={{ background: 'var(--bg-section)' }}
            >
              <div>
                <p className="text-[0.6875rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Version
                </p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  1.0.0
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Build
                </p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  2026.05.21
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Framework
                </p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  Next.js 14
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  License
                </p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  Premium
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-center gap-1.5 pt-2">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Made with
              </p>
              <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                by CoachPro Team
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
