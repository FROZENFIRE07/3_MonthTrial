'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Users,
  Calendar,
  ArrowLeft,
  Maximize,
  RefreshCw,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/utils';
import { APP_NAME } from '@/lib/constants';

const motivationalMessages = [
  "Excellence is not a skill. It's an attitude.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Education is the passport to the future.",
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "Every expert was once a beginner.",
];

export default function MonitorPage() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const router = useRouter();

  // Fetch dashboard stats
  const { data: statsData } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.getDashboardStats(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch top performers
  const { data: performersData } = useQuery({
    queryKey: ['top-performers', 5],
    queryFn: () => api.getTopPerformers(5),
    refetchInterval: 30000,
  });

  const stats = statsData?.data || {
    totalStudents: 0,
    todayAttendance: 0,
    averageMarks: 0,
  };

  const topPerformers = performersData?.data || [];

  // Rotate motivational messages
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % motivationalMessages.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          {!isFullscreen && (
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-700 to-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">CP</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">{APP_NAME}</h1>
              <p className="text-white/60 text-sm">Live Dashboard</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold">{formatDate(new Date(), 'long')}</p>
            <p className="text-white/60">
              {new Date().toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <button
            onClick={toggleFullscreen}
            className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          >
            <Maximize className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column - Stats */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Today's Stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 bg-white/5 backdrop-blur-xl"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              Today's Overview
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <Users className="w-6 h-6 text-orange-400" />
                  <span className="text-white/80">Total Students</span>
                </div>
                <span className="text-3xl font-bold">{stats.totalStudents}</span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <Calendar className="w-6 h-6 text-green-400" />
                  <span className="text-white/80">Attendance</span>
                </div>
                <span className="text-3xl font-bold text-green-400">
                  {stats.todayAttendance}%
                </span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <Trophy className="w-6 h-6 text-amber-400" />
                  <span className="text-white/80">Avg. Marks</span>
                </div>
                <span className="text-3xl font-bold text-amber-400">
                  {stats.averageMarks}%
                </span>
              </div>
            </div>
          </motion.div>

          {/* Motivational Message */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 bg-gradient-to-br from-amber-700/20 to-orange-600/20 backdrop-blur-xl"
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={messageIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-xl font-medium text-center italic"
              >
                "{motivationalMessages[messageIndex]}"
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Right Column - Top Performers */}
        <div className="col-span-12 lg:col-span-8">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 bg-white/5 backdrop-blur-xl h-full"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-400" />
                Top Performers
              </h2>
              <div className="flex items-center gap-2 text-white/60">
                <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
                <span className="text-sm">Auto-refreshing</span>
              </div>
            </div>

            <div className="space-y-4">
              {topPerformers.length > 0 ? (
                topPerformers.map((performer: any, index: number) => (
                  <motion.div
                    key={performer.studentId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-4 p-4 rounded-xl ${
                      index === 0
                        ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/30'
                        : index === 1
                        ? 'bg-gradient-to-r from-gray-400/20 to-gray-300/20 border border-gray-400/30'
                        : index === 2
                        ? 'bg-gradient-to-r from-orange-500/20 to-orange-400/20 border border-orange-500/30'
                        : 'bg-white/5'
                    }`}
                  >
                    {/* Rank */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl
                        ${index === 0 ? 'bg-amber-500 text-white' : ''}
                        ${index === 1 ? 'bg-gray-400 text-white' : ''}
                        ${index === 2 ? 'bg-orange-500 text-white' : ''}
                        ${index > 2 ? 'bg-white/10 text-white/60' : ''}
                      `}
                    >
                      {index + 1}
                    </div>

                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-700 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                      {getInitials(performer.name)}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <p className="text-lg font-semibold">{performer.name}</p>
                      <p className="text-white/60">{performer.batch}</p>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <p className="text-3xl font-bold text-white">
                        {performer.average}%
                      </p>
                      <p className="text-white/60 text-sm">
                        {performer.testsCount} tests
                      </p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-white/60">
                  No performance data available
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-white/40 text-sm">
        <p>{APP_NAME} Monitor Mode - Display refreshes automatically</p>
      </div>
    </div>
  );
}
