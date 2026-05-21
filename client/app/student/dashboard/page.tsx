'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  TrendingUp,
  Award,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Card, Badge } from '@/components/ui';
import { StatsCard, LoadingSpinner, InsightCard } from '@/components/shared';
import { ChartWrapper, LineChart, BarChart } from '@/components/charts';
import { useAuth } from '@/hooks';
import { formatDate } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/constants';

export default function StudentDashboard() {
  const { user } = useAuth();

  // Fetch student performance using /me endpoint
  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['my-performance'],
    queryFn: () => api.getMyPerformance(),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const performance = (performanceData as any)?.data || {
    attendance: { total: 0, present: 0, percentage: 0 },
    marks: [],
    subjectPerformance: [],
  };

  // Get latest marks
  const latestMarks = performance.marks.slice(0, 5);

  // Calculate overall average
  const overallAverage = performance.marks.length > 0
    ? Math.round(
        performance.marks.reduce((sum: number, m: any) => {
          const test = m.testId;
          return sum + (m.marksObtained / test.totalMarks) * 100;
        }, 0) / performance.marks.length
      )
    : 0;

  // Identify weak and strong subjects
  const weakSubjects = performance.subjectPerformance
    .filter((s: any) => s.average < 60)
    .map((s: any) => s.subject);

  const strongSubjects = performance.subjectPerformance
    .filter((s: any) => s.average >= 80)
    .map((s: any) => s.subject);

  // Format subject data for chart
  const subjectChartData = performance.subjectPerformance.map((s: any) => ({
    subject: s.subject,
    average: s.average,
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Here's your performance summary
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-4 border-l-4 border-l-emerald-500">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/15">
                <CalendarCheck className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Attendance</p>
                <p className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {performance.attendance.percentage}%
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4 border-l-4 border-l-[#0056D2]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#0056D2]/8 dark:bg-[#3B82F6]/10">
                <TrendingUp className="w-5 h-5 text-[#0056D2] dark:text-[#3B82F6]" />
              </div>
              <div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Average</p>
                <p className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {overallAverage}%
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Insights */}
      <div className="space-y-3">
        {weakSubjects.length > 0 && (
          <InsightCard
            type="warning"
            message={`Focus needed in: ${weakSubjects.join(', ')}`}
          />
        )}
        {strongSubjects.length > 0 && (
          <InsightCard
            type="achievement"
            message={`Excellent in: ${strongSubjects.join(', ')}`}
          />
        )}
        {performance.attendance.percentage < 75 && (
          <InsightCard
            type="warning"
            message={`Your attendance is below 75%. Improve to avoid defaulter status.`}
          />
        )}
      </div>

      {/* Subject Performance Chart */}
      {subjectChartData.length > 0 && (
        <ChartWrapper
          title="Subject-wise Performance"
          subtitle="Your average in each subject"
        >
          <BarChart
            data={subjectChartData}
            xKey="subject"
            yKey="average"
            height={200}
            colors={[
              CHART_COLORS.primary,
              CHART_COLORS.secondary,
              CHART_COLORS.success,
              CHART_COLORS.warning,
            ]}
          />
        </ChartWrapper>
      )}

      {/* Recent Tests */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            Recent Tests
          </h3>
          <BookOpen className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
        </div>

        {latestMarks.length > 0 ? (
          <div className="space-y-3">
            {latestMarks.map((mark: any, index: number) => {
              const test = mark.testId;
              const percentage = Math.round((mark.marksObtained / test.totalMarks) * 100);
              return (
                <motion.div
                  key={mark._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'var(--bg-section)' }}
                >
                  <div>
                    <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                      {test.name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {test.subject} • {formatDate(test.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {mark.marksObtained}/{test.totalMarks}
                    </p>
                    <Badge
                      variant={
                        percentage >= 80
                          ? 'success'
                          : percentage >= 60
                          ? 'primary'
                          : percentage >= 40
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {percentage}%
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-center py-8" style={{ color: 'var(--text-muted)' }}>No test results yet</p>
        )}
      </Card>
    </div>
  );
}
