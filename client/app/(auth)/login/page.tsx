'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Shield, Quote, Zap } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { ThemeToggle } from '@/components/layout';
import { useAuthStore } from '@/hooks';
import { APP_NAME } from '@/lib/constants';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const login = useAuthStore((state) => state.login);
  const demoLogin = useAuthStore((state) => state.demoLogin);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      // Get user from store after login
      const user = useAuthStore.getState().user;
      if (user?.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/student/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (role: 'admin' | 'student') => {
    demoLogin(role);
    if (role === 'admin') {
      router.push('/admin/dashboard');
    } else {
      router.push('/student/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0040a1] via-[#0056d2] to-[#b2c5ff]" />

        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <span className="text-white font-bold text-lg">CP</span>
            </div>
            <span className="font-bold text-xl tracking-tight">{APP_NAME}</span>
          </div>

          {/* Hero Text */}
          <div className="space-y-6 max-w-md">
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Architecting the Future of Growth.
            </h1>
            <p className="text-lg text-white/80 leading-relaxed">
              The premium workspace designed for elite mentors and their students to achieve extraordinary results through structured progress.
            </p>

            {/* Testimonial */}
            <div className="mt-8 p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
              <Quote className="w-6 h-6 text-white/50 mb-3" />
              <p className="text-sm text-white/90 leading-relaxed italic">
                "CoachPro transformed how I manage my high-performance clients. The clarity is unmatched."
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                  AS
                </div>
                <div>
                  <p className="text-sm font-medium">Alex Sterling</p>
                  <p className="text-xs text-white/60">Lead Coach</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 text-xs text-white/50">
            <span>© 2024 {APP_NAME}. v2.4.0</span>
            <a href="#" className="hover:text-white/80 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/80 transition-colors">Terms</a>
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0040a1] to-[#0056d2] mb-4 shadow-lg"
            >
              <span className="text-white font-bold text-xl">CP</span>
            </motion.div>
            <h1 className="text-2xl font-bold gradient-text">{APP_NAME}</h1>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Welcome back to {APP_NAME}
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Continue your journey of excellence.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              type="email"
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
              required
            />

            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-5 h-5" />}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-end">
              <a
                href="#"
                className="text-sm font-medium transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Forgot password?
              </a>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
            >
              Sign In
            </Button>

            <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Don't have an account?{' '}
              <a
                href="#"
                className="font-medium transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Sign up
              </a>
            </p>
          </form>

          {/* Quick Demo Login */}
          <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--border-color)' }}>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Zap className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                Quick Demo Access
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="p-4 rounded-xl text-left transition-all hover:-translate-y-0.5 hover:shadow-lg group"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 64, 161, 0.08), rgba(0, 86, 210, 0.08))',
                  border: '1px solid rgba(0, 86, 210, 0.15)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center">
                    <span className="text-white font-bold text-[10px]">A</span>
                  </div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Admin</p>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Full dashboard, analytics &amp; management
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('student')}
                className="p-4 rounded-xl text-left transition-all hover:-translate-y-0.5 hover:shadow-lg group"
                style={{
                  background: 'linear-gradient(135deg, rgba(130, 40, 0, 0.06), rgba(169, 56, 2, 0.06))',
                  border: '1px solid rgba(130, 40, 0, 0.12)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#822800] to-[#a93802] flex items-center justify-center">
                    <span className="text-white font-bold text-[10px]">S</span>
                  </div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Student</p>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Performance, attendance &amp; notices
                </p>
              </button>
            </div>
          </div>

          {/* Security Badge */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Shield className="w-3.5 h-3.5" />
            <span>Secure Authentication — Your data is encrypted by default.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
