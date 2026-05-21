'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Save,
  Users,
  X,
  Phone,
  Mail,
  UserCheck,
  UserX,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card, Badge, Select, Toggle } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { ChartWrapper, LineChart } from '@/components/charts';
import { formatDate, getInitials } from '@/lib/utils';
import { Student, Batch, AttendanceRecord } from '@/types';

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedBatch, setSelectedBatch] = useState('');
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent'>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [showAbsentModal, setShowAbsentModal] = useState(false);

  const queryClient = useQueryClient();

  // Fetch batches
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  // Fetch students for selected batch
  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ['students', selectedBatch],
    queryFn: () => api.getStudents({ batch: selectedBatch }),
    enabled: !!selectedBatch,
  });

  // Fetch existing attendance for selected date and batch
  const { data: existingAttendance } = useQuery({
    queryKey: ['attendance', selectedDate, selectedBatch],
    queryFn: () => api.getAttendance({ date: selectedDate, batchId: selectedBatch }),
    enabled: !!selectedBatch && !!selectedDate,
  });

  // Fetch attendance stats
  const { data: statsData } = useQuery({
    queryKey: ['attendance-stats', selectedBatch],
    queryFn: () => api.getAttendanceStats({ batchId: selectedBatch || undefined, days: 7 }),
  });

  // Fetch attendance trend for chart
  const { data: trendData } = useQuery({
    queryKey: ['attendance-trend', selectedBatch],
    queryFn: () => api.getAttendanceTrend({ batchId: selectedBatch || undefined, days: 14 }),
  });

  // Mark attendance mutation
  const markMutation = useMutation({
    mutationFn: (data: { date: string; batchId: string; attendance: AttendanceRecord[] }) =>
      api.markAttendance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-stats'] });
      setHasChanges(false);
    },
  });

  const batches: Batch[] = (batchesData as any)?.data || [];
  const students: Student[] = (studentsData as any)?.data || [];
  const stats = (statsData as any)?.data?.overall || { total: 0, present: 0, percentage: 0 };

  const batchOptions = batches.map((b) => ({ value: b._id, label: b.name }));

  // Format trend data for chart
  const trendItems: { date: string; percentage: number }[] = (trendData as any)?.data || [];
  const chartData = trendItems.map((item: any) => ({
    date: formatDate(item.date, 'short'),
    percentage: item.percentage,
  }));

  // Initialize attendance state from existing data
  useEffect(() => {
    if ((existingAttendance as any)?.data) {
      const existingMap: Record<string, 'present' | 'absent'> = {};
      (existingAttendance as any).data.forEach((record: any) => {
        const studentId = typeof record.studentId === 'object' ? record.studentId._id : record.studentId;
        existingMap[studentId] = record.status;
      });
      setAttendance(existingMap);
      setHasChanges(false);
    } else if (students.length > 0) {
      // Default all students to present
      const defaultMap: Record<string, 'present' | 'absent'> = {};
      students.forEach((student) => {
        defaultMap[student._id] = 'present';
      });
      setAttendance(defaultMap);
    }
  }, [existingAttendance, students]);

  const handleToggle = (studentId: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present',
    }));
    setHasChanges(true);
  };

  const handleMarkAll = (status: 'present' | 'absent') => {
    const newAttendance: Record<string, 'present' | 'absent'> = {};
    students.forEach((student) => {
      newAttendance[student._id] = status;
    });
    setAttendance(newAttendance);
    setHasChanges(true);
  };

  const handleSave = () => {
    if (!selectedBatch) return;

    const attendanceArray = Object.entries(attendance).map(([studentId, status]) => ({
      studentId,
      status,
    }));

    markMutation.mutate({
      date: selectedDate,
      batchId: selectedBatch,
      attendance: attendanceArray,
    });
  };

  const presentCount = Object.values(attendance).filter((s) => s === 'present').length;
  const absentCount = Object.values(attendance).filter((s) => s === 'absent').length;

  // Get absent students with their details
  const absentStudents = students.filter((s) => attendance[s._id] === 'absent');

  return (
    <div
      className="w-full overflow-hidden"
      style={{ maxWidth: '100%' }}
    >
      {/* ══════════════════════════════════════════
          HEADER — Mobile-first
          ══════════════════════════════════════════ */}
      <div className="px-3 sm:px-0 mb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1
              className="text-xl sm:text-2xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Attendance
            </h1>
            <p
              className="mt-0.5 text-xs sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Mark and track student attendance
            </p>
          </div>
          {hasChanges && selectedBatch && (
            <Button
              onClick={handleSave}
              isLoading={markMutation.isPending}
              size="sm"
              className="flex-shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save</span>
            </Button>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          STATS — 3-col grid, compact on mobile
          ══════════════════════════════════════════ */}
      <div className="px-3 sm:px-0 mb-5">
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {/* Weekly Average */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="premium-card p-3 sm:p-5 border-l-[3px] sm:border-l-4 overflow-hidden"
            style={{ borderLeftColor: '#0056d2' }}
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <p
                  className="text-[10px] sm:text-sm font-medium leading-tight"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Weekly Avg
                </p>
                <div className="p-1.5 sm:p-2.5 rounded-lg bg-[#0056d2]/8 dark:bg-[#b2c5ff]/10 flex-shrink-0 hidden sm:flex">
                  <CalendarDays className="w-4 h-4 sm:w-5 sm:h-5 text-[#0056d2] dark:text-[#b2c5ff]" />
                </div>
              </div>
              <h3
                className="text-lg sm:text-3xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {stats.percentage}%
              </h3>
              <p
                className="text-[9px] sm:text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                Last 7 days
              </p>
            </div>
          </motion.div>

          {/* Today's Present */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="premium-card p-3 sm:p-5 border-l-[3px] sm:border-l-4 overflow-hidden"
            style={{ borderLeftColor: '#10b981' }}
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <p
                  className="text-[10px] sm:text-sm font-medium leading-tight"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Present
                </p>
                <div className="p-1.5 sm:p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/15 flex-shrink-0 hidden sm:flex">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <h3
                className="text-lg sm:text-3xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {presentCount}
              </h3>
              <p
                className="text-[9px] sm:text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                of {students.length} students
              </p>
            </div>
          </motion.div>

          {/* Absent Today */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="premium-card p-3 sm:p-5 border-l-[3px] sm:border-l-4 overflow-hidden cursor-pointer"
            style={{ borderLeftColor: '#ef4444' }}
            onClick={() => absentCount > 0 && setShowAbsentModal(true)}
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <p
                  className="text-[10px] sm:text-sm font-medium leading-tight"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Absent
                </p>
                <div className="p-1.5 sm:p-2.5 rounded-lg bg-red-50 dark:bg-red-900/15 flex-shrink-0 hidden sm:flex">
                  <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                </div>
              </div>
              <h3
                className="text-lg sm:text-3xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {absentCount}
              </h3>
              <p
                className="text-[9px] sm:text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {absentCount > 0 ? 'Tap to view' : 'No absentees'}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          ATTENDANCE TREND CHART
          ══════════════════════════════════════════ */}
      <div className="px-3 sm:px-0 mb-5">
        <ChartWrapper
          title="Attendance Trend"
          subtitle="Last 14 days across all batches"
        >
          {chartData.length > 0 ? (
            <LineChart
              data={chartData}
              xKey="date"
              yKey="percentage"
              height={220}
            />
          ) : (
            <div className="h-[220px] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              No attendance data available
            </div>
          )}
        </ChartWrapper>
      </div>

      {/* ══════════════════════════════════════════
          FILTERS — Date + Batch selector
          ══════════════════════════════════════════ */}
      <div className="px-3 sm:px-0 mb-5">
        <Card padding="sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="flex-1 min-w-0">
              <label
                className="text-xs sm:text-sm font-medium mb-1 block"
                style={{ color: 'var(--text-secondary)' }}
              >
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0056D2]/30"
                style={{
                  background: 'var(--bg-section)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <Select
                label="Batch"
                value={selectedBatch}
                onChange={setSelectedBatch}
                options={batchOptions}
                placeholder="Select batch"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* ══════════════════════════════════════════
          ATTENDANCE LIST — Mobile-first cards
          ══════════════════════════════════════════ */}
      <div className="px-3 sm:px-0">
        {!selectedBatch ? (
          <Card className="text-center py-12">
            <Users className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
            <p style={{ color: 'var(--text-muted)' }}>
              Select a batch to mark attendance
            </p>
          </Card>
        ) : studentsLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : students.length === 0 ? (
          <Card className="text-center py-12">
            <p style={{ color: 'var(--text-muted)' }}>
              No students in this batch
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {/* ── Quick Actions Bar ── */}
            <div
              className="premium-card p-3 sm:p-4 overflow-hidden"
            >
              {/* Top row: Quick action buttons (wrap on mobile) */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className="text-xs sm:text-sm font-medium flex-shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Quick actions:
                </span>
                <button
                  onClick={() => handleMarkAll('present')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: 'rgba(16, 185, 129, 0.08)',
                    color: '#10b981',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                  }}
                >
                  <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
                  All Present
                </button>
                <button
                  onClick={() => handleMarkAll('absent')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                  style={{
                    background: 'rgba(239, 68, 68, 0.08)',
                    color: '#ef4444',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                  }}
                >
                  <UserX className="w-3.5 h-3.5 flex-shrink-0" />
                  All Absent
                </button>
              </div>

              {/* Bottom row: Present / Absent counters */}
              <div
                className="flex items-center justify-between pt-2.5"
                style={{ borderTop: '1px solid var(--border-color)' }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    Present: {presentCount}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-red-500 dark:text-red-400">
                    Absent: {absentCount}
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs" style={{ color: 'var(--text-muted)' }}>
                  Total: {students.length}
                </span>
              </div>
            </div>

            {/* ── Student Cards ── */}
            {students.map((student, index) => {
              const isPresent = attendance[student._id] === 'present';

              return (
                <motion.div
                  key={student._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.025, duration: 0.3 }}
                  className="premium-card overflow-hidden"
                  style={{
                    borderLeft: `3px solid ${isPresent ? '#10b981' : '#ef4444'}`,
                  }}
                >
                  <div
                    className="flex items-center gap-3 p-3 sm:p-4"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    {/* Left: Avatar + Info */}
                    <div
                      className="flex items-center gap-2.5 sm:gap-3"
                      style={{ minWidth: 0, flex: '1 1 0%' }}
                    >
                      {/* Avatar */}
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center text-white font-semibold text-[11px] sm:text-sm"
                        style={{ flexShrink: 0 }}
                      >
                        {getInitials(student.name)}
                      </div>

                      {/* Name + Email */}
                      <div style={{ minWidth: 0, overflow: 'hidden' }}>
                        <p
                          className="font-medium text-[14px] sm:text-[15px] leading-tight"
                          style={{
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {student.name}
                        </p>
                        <p
                          className="text-[11px] sm:text-[13px] mt-0.5"
                          style={{
                            color: 'var(--text-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {student.email}
                        </p>
                      </div>
                    </div>

                    {/* Right: Badge + Toggle */}
                    <div
                      className="flex items-center gap-2 sm:gap-3"
                      style={{ flexShrink: 0 }}
                    >
                      <Badge
                        variant={isPresent ? 'success' : 'danger'}
                        className="text-[10px] sm:text-xs px-2 py-0.5 whitespace-nowrap"
                      >
                        {isPresent ? 'P' : 'A'}
                        <span className="hidden sm:inline">
                          {isPresent ? 'resent' : 'bsent'}
                        </span>
                      </Badge>
                      <Toggle
                        checked={isPresent}
                        onChange={() => handleToggle(student._id)}
                        size="sm"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* ── Save Button — Sticky bottom on mobile ── */}
            {hasChanges && selectedBatch && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sticky bottom-4 z-20 pt-2"
              >
                <Button
                  onClick={handleSave}
                  isLoading={markMutation.isPending}
                  className="w-full py-3 text-sm font-semibold rounded-xl shadow-lg shadow-[#0056d2]/25"
                >
                  <Save className="w-4 h-4" />
                  Save Attendance
                </Button>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          ABSENT STUDENTS MODAL
          ══════════════════════════════════════════ */}
      <AnimatePresence>
        {showAbsentModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowAbsentModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl max-h-[85vh] overflow-hidden flex flex-col"
              style={{
                background: 'var(--bg-content)',
                boxShadow: '0 -8px 40px rgba(0, 0, 0, 0.15)',
              }}
            >
              {/* Drag Handle (mobile) */}
              <div className="flex justify-center pt-2 pb-0 sm:hidden">
                <div
                  className="w-10 h-1 rounded-full"
                  style={{ background: 'var(--border-color)' }}
                />
              </div>

              {/* Header */}
              <div
                className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 flex-shrink-0"
                style={{ background: 'var(--bg-section)' }}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-red-100 dark:bg-red-900/20">
                    <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      className="text-base sm:text-lg font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Absent Students
                    </h2>
                    <p
                      className="text-[10px] sm:text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {formatDate(selectedDate, 'long')} • {absentStudents.length} student{absentStudents.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAbsentModal(false)}
                  className="p-1.5 sm:p-2 rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex-shrink-0"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              {/* Content */}
              <div className="px-3 sm:px-6 py-4 overflow-y-auto flex-1">
                {absentStudents.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-emerald-500" />
                    <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                      All students are present!
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      No absent students for this date.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {absentStudents.map((student, i) => (
                      <motion.div
                        key={student._id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-3 rounded-xl overflow-hidden"
                        style={{ background: 'var(--bg-section)' }}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0040a1] to-[#0056d2] flex items-center justify-center text-white font-bold text-[10px]"
                            style={{ flexShrink: 0 }}
                          >
                            {getInitials(student.name)}
                          </div>
                          <div style={{ flex: '1 1 0%', minWidth: 0, overflow: 'hidden' }}>
                            <p
                              className="font-semibold text-[13px] sm:text-sm"
                              style={{
                                color: 'var(--text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {student.name}
                            </p>
                            <div className="flex items-center gap-2.5 mt-0.5 overflow-hidden">
                              <div
                                className="flex items-center gap-1 text-[10px] sm:text-xs min-w-0"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                <Mail className="w-3 h-3 flex-shrink-0" />
                                <span
                                  style={{
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {student.email}
                                </span>
                              </div>
                              {student.phone && (
                                <div
                                  className="flex items-center gap-1 text-[10px] sm:text-xs flex-shrink-0"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  <Phone className="w-3 h-3" />
                                  <span>{student.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge variant="danger" className="text-[10px] flex-shrink-0">
                            Absent
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
