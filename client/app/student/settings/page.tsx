'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  Bell,
  Shield,
  Eye,
  Info,
  Moon,
  Mail,
  ClipboardCheck,
  CalendarCheck,
  Trophy,
  Users,
  Sparkles,
} from 'lucide-react';
import { Card, Badge, Toggle } from '@/components/ui';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action: React.ReactNode;
}

function SettingRow({ icon, title, description, action }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b last:border-b-0" style={{ borderColor: 'var(--border-color)' }}>
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className="p-2 rounded-xl shrink-0 mt-0.5"
          style={{ background: 'var(--bg-content)' }}
        >
          {icon}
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
      <div className="shrink-0">{action}</div>
    </div>
  );
}

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  badge?: string;
}

function SectionHeader({ icon, title, description, badge }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-3 mb-1">
      <div
        className="p-2.5 rounded-xl"
        style={{
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
        }}
      >
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          {badge && <Badge variant="primary">{badge}</Badge>}
        </div>
        {description && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function StudentSettings() {
  // Notification states
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [testResultNotifications, setTestResultNotifications] = useState(true);
  const [attendanceAlerts, setAttendanceAlerts] = useState(false);

  // Privacy states
  const [showProfileToBatch, setShowProfileToBatch] = useState(true);
  const [showRankOnLeaderboard, setShowRankOnLeaderboard] = useState(true);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-3">
          <div
            className="p-3 rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              boxShadow: '0 4px 15px rgba(0, 86, 210, 0.25)',
            }}
          >
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Settings
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Customize your experience
            </p>
          </div>
        </div>
      </motion.div>

      {/* Settings Sections */}
      <motion.div
        className="space-y-5"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Appearance Section */}
        <motion.div variants={itemVariants}>
          <Card
            className="overflow-hidden"
            style={{
              borderLeft: '3px solid var(--accent-primary)',
            }}
          >
            <SectionHeader
              icon={<Moon className="w-4.5 h-4.5 text-white" />}
              title="Appearance"
            />
            <div className="mt-4">
              <SettingRow
                icon={<Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />}
                title="Theme Preference"
                description="Switch between light and dark mode using the theme toggle in the top header bar."
                action={
                  <Badge variant="default">
                    System
                  </Badge>
                }
              />
            </div>
          </Card>
        </motion.div>

        {/* Notifications Section */}
        <motion.div variants={itemVariants}>
          <Card
            className="overflow-hidden"
            style={{
              borderLeft: '3px solid var(--success, #10b981)',
            }}
          >
            <SectionHeader
              icon={<Bell className="w-4.5 h-4.5 text-white" />}
              title="Notifications"
              description="Manage how you receive updates"
            />
            <div className="mt-4">
              <SettingRow
                icon={<Mail className="w-4 h-4" style={{ color: 'var(--success, #10b981)' }} />}
                title="Email Notifications"
                description="Receive important updates and announcements via email."
                action={
                  <Toggle
                    checked={emailNotifications}
                    onChange={setEmailNotifications}
                  />
                }
              />
              <SettingRow
                icon={<ClipboardCheck className="w-4 h-4" style={{ color: 'var(--success, #10b981)' }} />}
                title="Test Results"
                description="Get notified when your test scores are published."
                action={
                  <Toggle
                    checked={testResultNotifications}
                    onChange={setTestResultNotifications}
                  />
                }
              />
              <SettingRow
                icon={<CalendarCheck className="w-4 h-4" style={{ color: 'var(--success, #10b981)' }} />}
                title="Attendance Alerts"
                description="Receive alerts when your attendance falls below threshold."
                action={
                  <Toggle
                    checked={attendanceAlerts}
                    onChange={setAttendanceAlerts}
                  />
                }
              />
            </div>
          </Card>
        </motion.div>

        {/* Privacy Section */}
        <motion.div variants={itemVariants}>
          <Card
            className="overflow-hidden"
            style={{
              borderLeft: '3px solid var(--warning, #f59e0b)',
            }}
          >
            <SectionHeader
              icon={<Shield className="w-4.5 h-4.5 text-white" />}
              title="Privacy"
              description="Control your visibility"
            />
            <div className="mt-4">
              <SettingRow
                icon={<Users className="w-4 h-4" style={{ color: 'var(--warning, #f59e0b)' }} />}
                title="Show Profile to Batch Mates"
                description="Allow other students in your batch to see your profile details."
                action={
                  <Toggle
                    checked={showProfileToBatch}
                    onChange={setShowProfileToBatch}
                  />
                }
              />
              <SettingRow
                icon={<Trophy className="w-4 h-4" style={{ color: 'var(--warning, #f59e0b)' }} />}
                title="Show Rank on Leaderboard"
                description="Display your rank and score on the public leaderboard."
                action={
                  <Toggle
                    checked={showRankOnLeaderboard}
                    onChange={setShowRankOnLeaderboard}
                  />
                }
              />
            </div>
          </Card>
        </motion.div>

        {/* About Section */}
        <motion.div variants={itemVariants}>
          <Card
            className="overflow-hidden"
            style={{
              borderLeft: '3px solid var(--info, #3b82f6)',
            }}
          >
            <SectionHeader
              icon={<Info className="w-4.5 h-4.5 text-white" />}
              title="About"
            />
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-xl"
                    style={{ background: 'var(--bg-content)' }}
                  >
                    <Eye className="w-4 h-4" style={{ color: 'var(--info, #3b82f6)' }} />
                  </div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    App Version
                  </p>
                </div>
                <Badge variant="primary">v1.0.0</Badge>
              </div>

              <div
                className="rounded-xl p-4 text-center"
                style={{ background: 'var(--bg-content)' }}
              >
                <p className="text-lg font-bold gradient-text">CoachPro</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  Empowering coaching excellence
                </p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
                  © {new Date().getFullYear()} CoachPro. All rights reserved.
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
