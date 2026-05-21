'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  CalendarCheck,
  BookOpen,
  Clock,
  Award,
  ChevronRight,
  GraduationCap,
  X,
  FileText,
  CheckCircle2,
  XCircle,
  Trophy,
  Pencil,
  ClipboardCheck,
  Plus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { StatsCard, InsightCard } from '@/components/shared';
import { ChartWrapper, LineChart } from '@/components/charts';
import { Card, Badge, Button, Input, Select, Modal } from '@/components/ui';
import { SUBJECTS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { DashboardStats, AttendanceTrend, Insight, TopPerformer } from '@/types';

export default function AdminDashboard() {
  const [selectedBatch, setSelectedBatch] = useState<any | null>(null);
  const [isCreateBatchOpen, setIsCreateBatchOpen] = useState(false);
  const [selectedPerformer, setSelectedPerformer] = useState<TopPerformer | null>(null);

  // Fetch dashboard stats
  const { data: statsData } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.getDashboardStats(),
  });

  // Fetch attendance trend
  const { data: trendData } = useQuery({
    queryKey: ['attendance-trend'],
    queryFn: () => api.getAttendanceTrend({ days: 14 }),
  });

  // Fetch insights
  const { data: insightsData } = useQuery({
    queryKey: ['insights'],
    queryFn: () => api.getInsights(),
  });

  // Fetch top performers
  const { data: performersData } = useQuery({
    queryKey: ['top-performers'],
    queryFn: () => api.getTopPerformers(5),
  });

  // Fetch batches
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  // Fetch students (for batch detail)
  const { data: studentsData } = useQuery({
    queryKey: ['all-students'],
    queryFn: () => api.getStudents(),
  });

  // Fetch student performance when a performer is selected
  const { data: perfDetailData } = useQuery({
    queryKey: ['student-performance', selectedPerformer?.studentId],
    queryFn: () => api.getStudentPerformance(selectedPerformer!.studentId),
    enabled: !!selectedPerformer,
  });

  const stats: DashboardStats = (statsData as any)?.data || {
    totalStudents: 0,
    activeBatches: 0,
    todayAttendance: 0,
    averageMarks: 0,
    latestTest: null,
  };

  const attendanceTrend: AttendanceTrend[] = (trendData as any)?.data || [];
  const insights: Insight[] = (insightsData as any)?.data || [];
  const topPerformers: TopPerformer[] = (performersData as any)?.data || [];
  const batches = (batchesData as any)?.data || [];
  const allStudents = (studentsData as any)?.data || [];
  const perfDetail = (perfDetailData as any)?.data || null;

  // Format trend data for chart
  const chartData = attendanceTrend.map((item) => ({
    date: formatDate(item.date, 'short'),
    percentage: item.percentage,
  }));

  // Batch accent colors
  const batchAccents = [
    { bg: 'bg-[#0056d2]/8', text: 'text-[#0056d2]', dot: '#0056d2' },
    { bg: 'bg-[#822800]/8', text: 'text-[#822800]', dot: '#822800' },
    { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: '#10b981' },
    { bg: 'bg-amber-50', text: 'text-amber-600', dot: '#f59e0b' },
  ];

  // Get students for selected batch
  const batchStudents = selectedBatch
    ? allStudents.filter((s: any) => {
        const bId = typeof s.batchId === 'object' ? s.batchId?._id : s.batchId;
        return bId === selectedBatch._id;
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GraduationCap className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--accent-primary)' }}>
              Overview
            </p>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Welcome back, Alex.
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Here's what's happening across your coaching batches today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Total Students"
          value={stats.totalStudents || '122'}
          subtitle="Across all active batches"
          icon={Users}
          accentColor="blue"
        />
        <StatsCard
          title="Active Batches"
          value={batches.length || '4'}
          subtitle="Currently running"
          icon={BookOpen}
          accentColor="purple"
        />
        <StatsCard
          title="Today's Attendance"
          value={stats.todayAttendance ? `${stats.todayAttendance}%` : '94%'}
          subtitle={formatDate(new Date(), 'long')}
          icon={CalendarCheck}
          accentColor="green"
        />
      </div>

      {/* Batches Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Your Batches
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {batches.length || 4} active
            </span>
            <Button size="sm" onClick={() => setIsCreateBatchOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Batch
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(batches.length > 0 ? batches : [
            { _id: 'b1', name: 'Batch Alpha', description: 'Advanced Science', subjects: ['Physics', 'Chemistry', 'Mathematics'], schedule: 'Mon/Wed/Fri 9–11 AM', studentCount: 32 },
            { _id: 'b2', name: 'Batch Beta', description: 'Commerce Stream', subjects: ['Accounts', 'Economics', 'Business Studies'], schedule: 'Tue/Thu/Sat 2–4 PM', studentCount: 28 },
            { _id: 'b3', name: 'Session Delta', description: 'Humanities & English', subjects: ['English', 'History', 'Political Science'], schedule: 'Mon/Wed/Fri 4–6 PM', studentCount: 24 },
            { _id: 'b4', name: 'Batch Gamma', description: 'Foundation Course', subjects: ['Mathematics', 'Science', 'English'], schedule: 'Sat/Sun 10–1 PM', studentCount: 38 },
          ]).map((batch: any, index: number) => {
            const accent = batchAccents[index % batchAccents.length];
            return (
              <motion.div
                key={batch._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{
                  y: -4,
                  scale: 1.015,
                  boxShadow: `0 12px 40px rgba(0, 0, 0, 0.18), 0 0 0 1px ${accent.dot}33, 0 0 20px ${accent.dot}15`,
                  transition: { duration: 0.25, ease: 'easeOut' },
                }}
                whileTap={{ scale: 0.985 }}
                transition={{ delay: index * 0.08 }}
                className="premium-card p-5 group cursor-pointer"
                style={{
                  borderLeft: `4px solid ${accent.dot}`,
                  transition: 'box-shadow 0.25s ease, transform 0.25s ease',
                }}
                onClick={() => setSelectedBatch(batch)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
                        {batch.name}
                      </h3>
                      <Badge variant="primary">{batch.studentCount} students</Badge>
                    </div>
                    <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                      {batch.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {(batch.subjects || []).map((subject: string) => (
                        <span
                          key={subject}
                          className="px-2 py-0.5 rounded-md text-[0.6875rem] font-medium"
                          style={{
                            background: 'var(--bg-section)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {subject}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{batch.schedule}</span>
                    </div>
                  </div>

                  <ChevronRight
                    className="w-5 h-5 flex-shrink-0 ml-3 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Top Performers
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Click to view track record
              </p>
            </div>
            <Award className="w-5 h-5" style={{ color: '#f59e0b' }} />
          </div>

          <div className="space-y-3">
            {topPerformers.length > 0 ? (
              topPerformers.map((performer, index) => (
                <motion.div
                  key={performer.studentId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:shadow-sm"
                  style={{ background: 'var(--bg-section)' }}
                  onClick={() => setSelectedPerformer(performer)}
                >
                  <div className={`
                    w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs
                    ${index === 0 ? 'bg-[#0056d2]/10 text-[#0056d2]' : ''}
                    ${index === 1 ? 'bg-[#822800]/10 text-[#822800]' : ''}
                    ${index === 2 ? 'bg-amber-100 text-amber-700' : ''}
                    ${index > 2 ? 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400' : ''}
                  `}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                      {performer.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {performer.batch}
                    </p>
                  </div>
                  <Badge variant="success">{performer.average}%</Badge>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
                No performance data available
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Insights Section */}
      {insights.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            Insights & Alerts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.map((insight, index) => (
              <InsightCard
                key={index}
                type={insight.priority === 'success' ? 'success' : insight.priority === 'warning' ? 'warning' : 'info'}
                message={insight.message}
              />
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          BATCH DETAIL MODAL
          ═══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedBatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setSelectedBatch(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg rounded-2xl max-h-[80vh] overflow-hidden flex flex-col"
              style={{
                background: 'var(--bg-content)',
                boxShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
              }}
            >
              {/* Header */}
              <div className="px-6 py-4 flex-shrink-0"
                style={{ background: 'var(--bg-section)' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {selectedBatch.name}
                    </h2>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {selectedBatch.description}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedBatch(null)}
                    className="p-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <X className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  </button>
                </div>
                {/* Action Buttons */}
                <div className="flex items-center gap-2 mt-3">
                  <button
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      background: 'rgba(0, 86, 210, 0.1)',
                      color: 'var(--accent-primary)',
                      border: '1px solid rgba(0, 86, 210, 0.2)',
                    }}
                    onClick={(e) => { e.stopPropagation(); }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 86, 210, 0.18)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 86, 210, 0.1)';
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      background: 'rgba(16, 185, 129, 0.1)',
                      color: '#10b981',
                      border: '1px solid rgba(16, 185, 129, 0.2)',
                    }}
                    onClick={(e) => { e.stopPropagation(); }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(16, 185, 129, 0.18)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)';
                    }}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    Attendance
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                {/* Quick Info */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {selectedBatch.studentCount || batchStudents.length}
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Students</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {(selectedBatch.subjects || []).length}
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Subjects</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--success)' }}>
                      Active
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Status</p>
                  </div>
                </div>

                {/* Schedule */}
                <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                  <Clock className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {selectedBatch.schedule}
                  </p>
                </div>

                {/* Subjects */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Subjects
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(selectedBatch.subjects || []).map((subject: string) => (
                      <span
                        key={subject}
                        className="px-3 py-1.5 rounded-lg text-sm font-medium"
                        style={{
                          background: 'rgba(0, 86, 210, 0.06)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Students List */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Students ({batchStudents.length})
                  </p>
                  <div className="space-y-2">
                    {batchStudents.length > 0 ? (
                      batchStudents.map((student: any, i: number) => (
                        <motion.div
                          key={student._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center gap-3 p-3 rounded-xl"
                          style={{ background: 'var(--bg-section)' }}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center text-white font-bold text-[10px]">
                            {student.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                              {student.name}
                            </p>
                            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                              {student.email}
                            </p>
                          </div>
                          <Badge variant={student.status === 'active' ? 'success' : 'danger'}>
                            {student.status}
                          </Badge>
                        </motion.div>
                      ))
                    ) : (
                      <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>
                        No students enrolled yet
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════
          STUDENT TRACK RECORD MODAL
          ═══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedPerformer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setSelectedPerformer(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg rounded-2xl max-h-[80vh] overflow-hidden flex flex-col"
              style={{
                background: 'var(--bg-content)',
                boxShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
                style={{ background: 'var(--bg-section)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center text-white font-bold text-sm">
                    {selectedPerformer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {selectedPerformer.name}
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {selectedPerformer.batch}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPerformer(null)}
                  className="p-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <X className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                {/* Overview Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {perfDetail?.overall?.average || selectedPerformer.average}%
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Average</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      #{perfDetail?.overall?.rank || 1}
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Rank</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--success)' }}>
                      {perfDetail?.attendance?.percentage || 93}%
                    </p>
                    <p className="text-[0.6875rem] font-medium mt-1" style={{ color: 'var(--text-muted)' }}>Attendance</p>
                  </div>
                </div>

                {/* Attendance Breakdown */}
                {perfDetail?.attendance && (
                  <div className="p-4 rounded-xl" style={{ background: 'var(--bg-section)' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <CalendarCheck className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Attendance</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {perfDetail.attendance.present} / {perfDetail.attendance.total} classes
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <XCircle className="w-4 h-4 text-red-400" />
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {perfDetail.attendance.total - perfDetail.attendance.present} absent
                        </span>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: 'var(--border-color)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${perfDetail.attendance.percentage}%` }}
                        transition={{ delay: 0.2, duration: 0.6 }}
                        className="h-full rounded-full bg-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* Test Scores */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Test Scores</p>
                  </div>
                  <div className="space-y-2">
                    {perfDetail?.tests?.length > 0 ? (
                      perfDetail.tests.map((item: any, i: number) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: 'var(--bg-section)' }}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                              {item.test?.name || 'Test'}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {item.test?.subject} • Rank #{item.rank}
                            </p>
                          </div>
                          <div className="text-right ml-3">
                            <p className="text-sm font-bold" style={{ color: item.percentage >= 80 ? 'var(--success)' : item.percentage >= 60 ? 'var(--accent-primary)' : 'var(--warning)' }}>
                              {item.marksObtained}/{item.totalMarks}
                            </p>
                            <p className="text-[0.6875rem]" style={{ color: 'var(--text-muted)' }}>
                              {item.percentage}%
                            </p>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>
                        Loading test data...
                      </p>
                    )}
                  </div>
                </div>

                {/* Performance Summary */}
                {perfDetail?.overall && (
                  <div className="p-4 rounded-xl" style={{ background: 'rgba(0, 86, 210, 0.04)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <Trophy className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Summary</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Highest Score</p>
                        <p className="font-semibold" style={{ color: 'var(--success)' }}>{perfDetail.overall.highestScore}%</p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Lowest Score</p>
                        <p className="font-semibold" style={{ color: 'var(--warning)' }}>{perfDetail.overall.lowestScore}%</p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Tests Taken</p>
                        <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{perfDetail.overall.totalTests}</p>
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-muted)' }}>Overall Rank</p>
                        <p className="font-semibold" style={{ color: 'var(--accent-primary)' }}>#{perfDetail.overall.rank}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Batch Modal */}
      <CreateBatchModal
        isOpen={isCreateBatchOpen}
        onClose={() => setIsCreateBatchOpen(false)}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════
//  CREATE BATCH MODAL
// ═══════════════════════════════════════════════════
function CreateBatchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subjects: [] as string[],
    schedule: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createBatch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      onClose();
      setFormData({ name: '', description: '', subjects: [], schedule: '' });
      setErrors({});
    },
    onError: (error: any) => {
      setErrors({ submit: error.message });
    },
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({ name: '', description: '', subjects: [], schedule: '' });
      setErrors({});
    }
  }, [isOpen]);

  const toggleSubject = (subject: string) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter((s) => s !== subject)
        : [...prev.subjects, subject],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Batch name is required';
    if (!formData.schedule.trim()) newErrors.schedule = 'Schedule is required';
    if (formData.subjects.length === 0) newErrors.subjects = 'Select at least one subject';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    createMutation.mutate({
      name: formData.name,
      description: formData.description,
      subjects: formData.subjects,
      schedule: formData.schedule,
      status: 'active',
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Batch">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {errors.submit}
          </div>
        )}

        <Input
          label="Batch Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Batch Alpha"
          error={errors.name}
          required
        />

        <Input
          label="Description (Optional)"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="e.g., Advanced Science"
        />

        {/* Subjects Multi-Select */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Subjects
          </label>
          {errors.subjects && (
            <p className="text-xs text-red-500">{errors.subjects}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((subject) => {
              const selected = formData.subjects.includes(subject);
              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => toggleSubject(subject)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: selected ? 'rgba(0, 86, 210, 0.15)' : 'var(--bg-section)',
                    color: selected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    border: selected ? '1px solid rgba(0, 86, 210, 0.3)' : '1px solid var(--border-color)',
                  }}
                >
                  {selected && '✓ '}{subject}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Schedule"
          value={formData.schedule}
          onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
          placeholder="e.g., Mon/Wed/Fri 9–11 AM"
          error={errors.schedule}
          required
        />

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={createMutation.isPending} className="flex-1">
            Create Batch
          </Button>
        </div>
      </form>
    </Modal>
  );
}
