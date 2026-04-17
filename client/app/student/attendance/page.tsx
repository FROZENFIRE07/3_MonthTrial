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

  const attendance = attendanceData?.data || [];
  const stats = performanceData?.data?.attendance || { total: 0, present: 0, percentage: 0 };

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
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Attendance
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Your attendance record
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.percentage}%
          </p>
          <p className="text-xs text-gray-500">Overall</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-green-500">{stats.present}</p>
          <p className="text-xs text-gray-500">Present</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-red-500">
            {stats.total - stats.present}
          </p>
          <p className="text-xs text-gray-500">Absent</p>
        </Card>
      </div>

      {/* Status Badge */}
      {stats.percentage < 75 && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">
            Your attendance is below 75%. Please improve to avoid defaulter status.
          </p>
        </div>
      )}

      {/* Calendar */}
      <Card>
        {/* Month Navigator */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {currentMonth.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </h3>
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Week Days */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-gray-400 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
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
                transition={{ delay: index * 0.01 }}
                className={cn(
                  'aspect-square flex items-center justify-center rounded-lg text-sm font-medium relative',
                  isToday(day) && 'ring-2 ring-amber-700',
                  status === 'present' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                  status === 'absent' && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                  !status && 'text-gray-600 dark:text-gray-400'
                )}
              >
                {day}
                {status === 'present' && (
                  <CheckCircle2 className="w-3 h-3 absolute bottom-1 right-1 text-green-500" />
                )}
                {status === 'absent' && (
                  <XCircle className="w-3 h-3 absolute bottom-1 right-1 text-red-500" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900/30" />
            <span className="text-sm text-gray-500">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-100 dark:bg-red-900/30" />
            <span className="text-sm text-gray-500">Absent</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
