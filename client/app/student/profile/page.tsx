'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  TrendingUp,
  Trophy,
  ClipboardList,
  CalendarCheck,
  Lock,
  BellRing,
  ChevronRight,
  Sparkles,
  Shield,
} from 'lucide-react';
import { Card, Badge, Button, Toggle } from '@/components/ui';
import { useAuth } from '@/hooks';
import { getInitials } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <div
      className="flex items-center gap-4 py-3.5 px-1"
      style={{ borderBottom: '1px solid var(--border-color)' }}
    >
      <div
        className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ background: 'var(--bg-section)' }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
          {value}
        </p>
      </div>
    </div>
  );
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bgColor: string;
}

function StatItem({ icon, label, value, color, bgColor }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-3">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center"
        style={{ background: bgColor }}
      >
        {icon}
      </div>
      <span className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
        {value}
      </span>
      <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
    </div>
  );
}

export default function StudentProfile() {
  const { user } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);

  const initials = getInitials(user?.name || 'Student');

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ─── Profile Header ─── */}
      <motion.div variants={itemVariants} className="flex flex-col items-center pt-2 pb-2">
        {/* Avatar */}
        <motion.div
          className="relative mb-4"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
        >
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #0040a1 0%, #0056d2 50%, #3b82f6 100%)',
              boxShadow: '0 8px 32px rgba(0, 86, 210, 0.35)',
            }}
          >
            {initials}
          </div>
          {/* Online indicator */}
          <div
            className="absolute bottom-1 right-1 w-5 h-5 rounded-full border-[3px] flex items-center justify-center"
            style={{
              background: 'var(--success, #10b981)',
              borderColor: 'var(--bg-primary)',
            }}
          />
          {/* Sparkle accent */}
          <motion.div
            className="absolute -top-1 -right-1"
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
          </motion.div>
        </motion.div>

        {/* Name & Email */}
        <h1
          className="text-xl font-bold tracking-tight text-center"
          style={{ color: 'var(--text-primary)' }}
        >
          {user?.name || 'Student'}
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {user?.email || 'student@example.com'}
        </p>

        {/* Role Badge */}
        <motion.div className="mt-3" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Badge variant="primary" className="px-4 py-1 text-xs font-semibold gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            Student
          </Badge>
        </motion.div>
      </motion.div>

      {/* ─── Personal Information ─── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5" style={{ color: 'var(--accent-primary, #0056d2)' }} />
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Personal Information
            </h2>
          </div>

          <div className="space-y-0">
            <InfoRow
              icon={<User className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />}
              label="Full Name"
              value={user?.name || 'Student'}
            />
            <InfoRow
              icon={<Mail className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />}
              label="Email Address"
              value={user?.email || 'student@example.com'}
            />
            <InfoRow
              icon={<Phone className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />}
              label="Phone"
              value="+91-98765-43210"
            />
            <div className="flex items-center gap-4 py-3.5 px-1">
              <div
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--bg-section)' }}
              >
                <GraduationCap className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Batch
                </p>
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  Batch Alpha - Advanced Science
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ─── Academic Snapshot ─── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--accent-primary, #0056d2)' }} />
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Academic Snapshot
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Overall Average */}
            <motion.div
              className="rounded-xl p-4 text-center"
              style={{ background: 'var(--bg-section)' }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <StatItem
                icon={<TrendingUp className="w-5 h-5 text-[#0056d2] dark:text-[#3b82f6]" />}
                label="Overall Average"
                value="88%"
                color="#0056d2"
                bgColor="rgba(0, 86, 210, 0.08)"
              />
            </motion.div>

            {/* Class Rank */}
            <motion.div
              className="rounded-xl p-4 text-center"
              style={{ background: 'var(--bg-section)' }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <StatItem
                icon={<Trophy className="w-5 h-5 text-amber-500" />}
                label="Class Rank"
                value="#1"
                color="#f59e0b"
                bgColor="rgba(245, 158, 11, 0.08)"
              />
            </motion.div>

            {/* Tests Taken */}
            <motion.div
              className="rounded-xl p-4 text-center"
              style={{ background: 'var(--bg-section)' }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <StatItem
                icon={<ClipboardList className="w-5 h-5 text-emerald-500" />}
                label="Tests Taken"
                value="6"
                color="#10b981"
                bgColor="rgba(16, 185, 129, 0.08)"
              />
            </motion.div>

            {/* Attendance */}
            <motion.div
              className="rounded-xl p-4 text-center"
              style={{ background: 'var(--bg-section)' }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <StatItem
                icon={<CalendarCheck className="w-5 h-5 text-violet-500" />}
                label="Attendance"
                value="93%"
                color="#8b5cf6"
                bgColor="rgba(139, 92, 246, 0.08)"
              />
            </motion.div>
          </div>
        </Card>
      </motion.div>

      {/* ─── Account & Security ─── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5" style={{ color: 'var(--accent-primary, #0056d2)' }} />
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              Account & Security
            </h2>
          </div>

          {/* Password */}
          <div
            className="flex items-center justify-between py-3.5 px-1"
            style={{ borderBottom: '1px solid var(--border-color)' }}
          >
            <div className="flex items-center gap-4">
              <div
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--bg-section)' }}
              >
                <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Password
                </p>
                <p
                  className="text-sm font-semibold tracking-widest"
                  style={{ color: 'var(--text-primary)' }}
                >
                  ••••••••••
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              Change Password
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {/* Email Notifications */}
          <div className="flex items-center justify-between py-3.5 px-1">
            <div className="flex items-center gap-4">
              <div
                className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--bg-section)' }}
              >
                <BellRing className="w-4 h-4" style={{ color: 'var(--accent-primary, #0056d2)' }} />
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Email Notifications
                </p>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {emailNotifications ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
            <Toggle
              checked={emailNotifications}
              onChange={setEmailNotifications}
            />
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
