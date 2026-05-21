'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Shield,
  Lock,
  KeyRound,
  Users,
  BookOpen,
  FileText,
  Calendar,
  Sparkles,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { Card, Badge, Button, Toggle } from '@/components/ui';
import { useAuth } from '@/hooks';
import { getInitials } from '@/lib/utils';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: {
    transition: { staggerChildren: 0.08 },
  },
};

export default function AdminProfile() {
  const { user } = useAuth();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showPasswordToast, setShowPasswordToast] = useState(false);

  const userName = user?.name || 'Alex Johnson';
  const userEmail = user?.email || 'alex@coachpro.com';
  const userRole = user?.role || 'admin';

  const handleChangePassword = () => {
    setShowPasswordToast(true);
    setTimeout(() => setShowPasswordToast(false), 3000);
  };

  const profileFields = [
    { label: 'Full Name', value: userName, icon: User },
    { label: 'Email Address', value: userEmail, icon: Mail },
    { label: 'Role', value: userRole === 'admin' ? 'Administrator' : 'Student', icon: Shield },
    { label: 'Member Since', value: 'January 2024', icon: Calendar },
  ];

  const quickStats = [
    {
      label: 'Total Students Managed',
      value: '122',
      icon: Users,
      color: '#0056d2',
      bg: 'rgba(0, 86, 210, 0.08)',
    },
    {
      label: 'Active Batches',
      value: '4',
      icon: BookOpen,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.08)',
    },
    {
      label: 'Tests Conducted',
      value: '24',
      icon: FileText,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.08)',
    },
  ];

  return (
    <motion.div
      className="space-y-6 max-w-4xl mx-auto"
      variants={stagger}
      initial="initial"
      animate="animate"
    >
      {/* ═══════════════════════════════════════════════════
          PASSWORD CHANGE TOAST
          ═══════════════════════════════════════════════════ */}
      {showPasswordToast && (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl"
          style={{
            background: 'var(--bg-content)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(16, 185, 129, 0.15)',
          }}
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Password Reset Email Sent
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Check your inbox for further instructions.
            </p>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════════════════════════════════════
          PROFILE HEADER
          ═══════════════════════════════════════════════════ */}
      <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
        <Card padding="none" className="overflow-hidden">
          {/* Gradient Banner */}
          <div
            className="relative h-32 sm:h-36"
            style={{
              background: 'linear-gradient(135deg, #0040a1 0%, #0056d2 40%, #3b82f6 100%)',
            }}
          >
            {/* Decorative pattern */}
            <div className="absolute inset-0 opacity-10">
              <div
                className="absolute top-4 right-8 w-24 h-24 rounded-full"
                style={{ border: '2px solid white' }}
              />
              <div
                className="absolute -bottom-6 right-24 w-36 h-36 rounded-full"
                style={{ border: '2px solid white' }}
              />
              <div
                className="absolute top-8 left-12 w-16 h-16 rounded-full"
                style={{ border: '1.5px solid white' }}
              />
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
          </div>

          {/* Profile Info */}
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <motion.div
              className="absolute -top-12 left-6"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            >
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-xl ring-4"
                style={{
                  background: 'linear-gradient(135deg, #0040a1, #0056d2)',
                  ringColor: 'var(--bg-content)',
                  boxShadow: '0 8px 32px rgba(0, 86, 210, 0.35)',
                }}
              >
                {getInitials(userName)}
              </div>
            </motion.div>

            {/* Name and Details */}
            <div className="pt-16 sm:pt-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1
                    className="text-2xl font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {userName}
                  </h1>
                  <Badge variant="primary" className="capitalize">
                    <Shield className="w-3 h-3 mr-1" />
                    {userRole}
                  </Badge>
                </div>
                <p className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <Mail className="w-3.5 h-3.5" />
                  {userEmail}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Active Account
                </Badge>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ═══════════════════════════════════════════════════
          MAIN CONTENT GRID
          ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Profile Info + Security */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Information Card */}
          <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
            <Card>
              <div className="flex items-center gap-2 mb-5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(0, 86, 210, 0.08)' }}
                >
                  <User className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Profile Information
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Your personal details and account info
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                {profileFields.map((field, index) => {
                  const Icon = field.icon;
                  return (
                    <motion.div
                      key={field.label}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.08 }}
                      className="flex items-center justify-between py-3.5 px-4 rounded-xl group transition-colors"
                      style={{ background: 'transparent' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-section)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                          {field.label}
                        </span>
                      </div>
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {field.value}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Account Security Card */}
          <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
            <Card>
              <div className="flex items-center gap-2 mb-5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(245, 158, 11, 0.08)' }}
                >
                  <Lock className="w-4 h-4" style={{ color: '#f59e0b' }} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Account Security
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Manage your password and security settings
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Password */}
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 }}
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{ background: 'var(--bg-section)' }}
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        Password
                      </p>
                      <p className="text-xs mt-0.5 tracking-widest" style={{ color: 'var(--text-muted)' }}>
                        ••••••••••••
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleChangePassword}>
                    Change Password
                  </Button>
                </motion.div>

                {/* Two-Factor Authentication */}
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.52 }}
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{ background: 'var(--bg-section)' }}
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        Two-Factor Authentication
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {twoFactorEnabled
                          ? 'Your account is protected with 2FA'
                          : 'Add an extra layer of security to your account'}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={twoFactorEnabled}
                    onChange={setTwoFactorEnabled}
                  />
                </motion.div>

                {/* 2FA Status Banner */}
                {twoFactorEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl"
                    style={{
                      background: 'rgba(16, 185, 129, 0.06)',
                      border: '1px solid rgba(16, 185, 129, 0.15)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Two-factor authentication is enabled. Your account has enhanced protection.
                    </p>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Right Column — Quick Stats */}
        <div className="space-y-6">
          <motion.div variants={fadeUp} transition={{ duration: 0.5 }}>
            <Card>
              <div className="flex items-center gap-2 mb-5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(16, 185, 129, 0.08)' }}
                >
                  <Sparkles className="w-4 h-4" style={{ color: '#10b981' }} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Quick Stats
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Your coaching overview
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {quickStats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      whileHover={{
                        y: -2,
                        transition: { duration: 0.2 },
                      }}
                      className="p-4 rounded-xl cursor-default"
                      style={{ background: 'var(--bg-section)' }}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ background: stat.bg }}
                        >
                          <Icon className="w-5 h-5" style={{ color: stat.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-xs font-medium truncate"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {stat.label}
                          </p>
                        </div>
                      </div>
                      <p
                        className="text-3xl font-bold tracking-tight"
                        style={{ color: stat.color }}
                      >
                        {stat.value}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Decorative footer */}
              <div
                className="mt-5 pt-4 flex items-center justify-between"
                style={{ borderTop: '1px solid var(--border-color)' }}
              >
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Last updated today
                </p>
                <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
