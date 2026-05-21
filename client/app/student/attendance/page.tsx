'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Card, Badge } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { useAuth } from '@/hooks';
import { cn } from '@/lib/utils';

export default function StudentAttendance() {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Fetch student's attendance
  const { data: attendanceData, isLoading } = useQuery({
    queryKey: ['student-attendance', user?.studentId, currentMonth.toISOString()],
    queryFn: () => {
      const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      return api.getAttendance({
        studentId: user?.studentId!,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      });
    },
    enabled: !!user?.studentId,
  });

  // Fetch student performance for overall stats
  const { data: performanceData } = useQuery({
    queryKey: ['my-performance'],
    queryFn: () => api.getMyPerformance(),
  });

  const attendance = (attendanceData as any)?.data || [];
  const stats = (performanceData as any)?.data?.attendance || { total: 0, present: 0, percentage: 0 };

  // Create attendance map for calendar
  const attendanceMap: Record<string, 'present' | 'absent'> = {};
  attendance.forEach((record: any) => {
    const date = new Date(record.date).toISOString().split('T')[0];
    attendanceMap[date] = record.status;
  });

  // Generate calendar days
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: (number | null)[] = [];

    // Add empty days for offset
    for (let i = 0; i < startOffset; i++) {
      days.push(null);
    }

    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const days = generateCalendarDays();
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const weekDaysFull = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const navigateMonth = (direction: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1));
  };

  const getDateKey = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return date.toISOString().split('T')[0];
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden">
      {/* Page Header */}
      <div className="mb-5">
        <h1
          className="text-xl sm:text-2xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Attendance
        </h1>
        <p
          className="text-xs sm:text-sm mt-0.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          Your attendance record
        </p>
      </div>

      {/* Stats — 3 compact cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="premium-card p-3 sm:p-4 text-center overflow-hidden"
        >
          <p
            className="text-xl sm:text-2xl font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {stats.percentage}%
          </p>
          <p
            className="text-[10px] sm:text-xs mt-0.5 font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Overall
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="premium-card p-3 sm:p-4 text-center overflow-hidden"
        >
          <p className="text-xl sm:text-2xl font-bold text-emerald-500">
            {stats.present}
          </p>
          <p
            className="text-[10px] sm:text-xs mt-0.5 font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Present
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          className="premium-card p-3 sm:p-4 text-center overflow-hidden"
        >
          <p className="text-xl sm:text-2xl font-bold text-red-500">
            {stats.total - stats.present}
          </p>
          <p
            className="text-[10px] sm:text-xs mt-0.5 font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            Absent
          </p>
        </motion.div>
      </div>

      {/* Attendance Warning */}
      {stats.percentage < 75 && (
        <div
          className="p-3 sm:p-4 rounded-xl mb-5 border overflow-hidden"
          style={{
            background: 'rgba(239, 68, 68, 0.04)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
          }}
        >
          <p className="text-xs sm:text-sm text-red-600 dark:text-red-400">
            Your attendance is below 75%. Please improve to avoid defaulter status.
          </p>
        </div>
      )}

      {/* Calendar */}
      <Card padding="sm" className="overflow-hidden">
        {/* Month Navigator */}
        <div className="flex items-center justify-between mb-3 px-1">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-1.5 sm:p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <h3
            className="text-sm sm:text-lg font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {currentMonth.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </h3>
          <button
            onClick={() => navigateMonth(1)}
            className="p-1.5 sm:p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1">
          {weekDays.map((day, i) => (
            <div
              key={`${day}-${i}`}
              className="text-center text-[10px] sm:text-xs font-medium py-1.5"
              style={{ color: 'var(--text-muted)' }}
            >
              <span className="sm:hidden">{day}</span>
              <span className="hidden sm:inline">{weekDaysFull[i]}</span>
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            const dateKey = getDateKey(day);
            const status = attendanceMap[dateKey];

            return (
              <motion.div
                key={day}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.008 }}
                className={cn(
                  'aspect-square flex items-center justify-center rounded-lg text-xs sm:text-sm font-medium relative',
                  isToday(day) && 'ring-2 ring-[#0056D2]',
                  status === 'present' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                  status === 'absent' && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                  !status && 'dark:text-gray-400'
                )}
                style={{
                  color: !status ? 'var(--text-secondary)' : undefined,
                }}
              >
                {day}
                {status === 'present' && (
                  <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 absolute bottom-0.5 right-0.5 text-green-500" />
                )}
                {status === 'absent' && (
                  <XCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 absolute bottom-0.5 right-0.5 text-red-500" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div
          className="flex items-center justify-center gap-4 sm:gap-6 mt-3 pt-3"
          style={{ borderTop: '1px solid var(--border-color)' }}
        >
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-green-100 dark:bg-green-900/30" />
            <span className="text-[10px] sm:text-sm" style={{ color: 'var(--text-muted)' }}>Present</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded bg-red-100 dark:bg-red-900/30" />
            <span className="text-[10px] sm:text-sm" style={{ color: 'var(--text-muted)' }}>Absent</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
