'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Save,
  AlertTriangle,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card, Badge, Select, Toggle } from '@/components/ui';
import { LoadingSpinner, StatsCard } from '@/components/shared';
import { formatDate, getInitials } from '@/lib/utils';
import { Student, Batch, AttendanceRecord } from '@/types';

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedBatch, setSelectedBatch] = useState('');
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent'>>({});
  const [hasChanges, setHasChanges] = useState(false);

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

  // Fetch defaulters
  const { data: defaultersData } = useQuery({
    queryKey: ['defaulters', selectedBatch],
    queryFn: () => api.getDefaulters({ batchId: selectedBatch || undefined }),
  });

  // Fetch attendance stats
  const { data: statsData } = useQuery({
    queryKey: ['attendance-stats', selectedBatch],
    queryFn: () => api.getAttendanceStats({ batchId: selectedBatch || undefined, days: 7 }),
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

  const batches: Batch[] = batchesData?.data || [];
  const students: Student[] = studentsData?.data || [];
  const defaulters = defaultersData?.data || [];
  const stats = statsData?.data?.overall || { total: 0, present: 0, percentage: 0 };

  const batchOptions = batches.map((b) => ({ value: b._id, label: b.name }));

  // Initialize attendance state from existing data
  useEffect(() => {
    if (existingAttendance?.data) {
      const existingMap: Record<string, 'present' | 'absent'> = {};
      existingAttendance.data.forEach((record: any) => {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Attendance
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Mark and track student attendance
          </p>
        </div>
        {hasChanges && selectedBatch && (
          <Button onClick={handleSave} isLoading={markMutation.isPending}>
            <Save className="w-4 h-4" />
            Save Attendance
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Weekly Average"
          value={`${stats.percentage}%`}
          subtitle="Last 7 days"
          icon={CalendarDays}
          accentColor="blue"
        />
        <StatsCard
          title="Today's Present"
          value={presentCount}
          subtitle={`Out of ${students.length} students`}
          icon={CheckCircle2}
          accentColor="green"
        />
        <StatsCard
          title="Defaulters"
          value={defaulters.length}
          subtitle="Below 75% attendance"
          icon={AlertTriangle}
          accentColor="red"
        />
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-700"
            />
          </div>
          <div className="flex-1">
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

      {/* Attendance List */}
      {!selectedBatch ? (
        <Card className="text-center py-12">
          <Users className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Select a batch to mark attendance
          </p>
        </Card>
      ) : studentsLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : students.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No students in this batch
          </p>
        </Card>
      ) : (
        <Card>
          {/* Quick Actions */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Quick actions:
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleMarkAll('present')}
              >
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                All Present
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleMarkAll('absent')}
              >
                <XCircle className="w-4 h-4 text-red-500" />
                All Absent
              </Button>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-green-600 dark:text-green-400">
                Present: {presentCount}
              </span>
              <span className="text-red-600 dark:text-red-400">
                Absent: {absentCount}
              </span>
            </div>
          </div>

          {/* Student List */}
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {students.map((student, index) => (
              <motion.div
                key={student._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="flex items-center justify-between py-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-700 to-orange-500 flex items-center justify-center text-white font-semibold text-sm">
                    {getInitials(student.name)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {student.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {student.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge
                    variant={attendance[student._id] === 'present' ? 'success' : 'danger'}
                  >
                    {attendance[student._id] === 'present' ? 'Present' : 'Absent'}
                  </Badge>
                  <Toggle
                    checked={attendance[student._id] === 'present'}
                    onChange={() => handleToggle(student._id)}
                    size="md"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {/* Defaulters List */}
      {defaulters.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Attendance Defaulters
            </h3>
          </div>
          <div className="space-y-3">
            {defaulters.map((defaulter: any) => (
              <div
                key={defaulter.studentId}
                className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {defaulter.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {defaulter.batch}
                  </p>
                </div>
                <Badge variant="warning">{defaulter.percentage}%</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
