'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { TrendingUp, Award, BookOpen } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, Badge } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { ChartWrapper, LineChart, BarChart } from '@/components/charts';
import { useAuth } from '@/hooks';
import { formatDate } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/constants';

export default function StudentPerformance() {
  const { user } = useAuth();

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
    marks: [],
    subjectPerformance: [],
  };

  // Format marks for timeline chart
  const marksTimeline = [...performance.marks]
    .reverse()
    .map((mark: any) => {
      const test = mark.testId;
      return {
        date: formatDate(test.date, 'short'),
        percentage: Math.round((mark.marksObtained / test.totalMarks) * 100),
        test: test.name,
      };
    });

  // Subject performance data
  const subjectData = performance.subjectPerformance.map((s: any) => ({
    subject: s.subject,
    average: s.average,
    tests: s.testsCount,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Performance
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Track your academic progress
        </p>
      </div>

      {/* Performance Trend */}
      {marksTimeline.length > 0 && (
        <ChartWrapper
          title="Performance Trend"
          subtitle="Your marks over time"
        >
          <LineChart
            data={marksTimeline}
            xKey="date"
            yKey="percentage"
            height={220}
            color={CHART_COLORS.primary}
          />
        </ChartWrapper>
      )}

      {/* Subject Breakdown */}
      <ChartWrapper
        title="Subject-wise Analysis"
        subtitle="Average performance by subject"
      >
        {subjectData.length > 0 ? (
          <BarChart
            data={subjectData}
            xKey="subject"
            yKey="average"
            height={200}
          />
        ) : (
          <div className="h-[200px] flex items-center justify-center text-gray-400">
            No subject data available
          </div>
        )}
      </ChartWrapper>

      {/* All Tests */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            All Test Results
          </h3>
          <span className="text-sm text-gray-400">
            {performance.marks.length} tests
          </span>
        </div>

        {performance.marks.length > 0 ? (
          <div className="space-y-3">
            {performance.marks.map((mark: any, index: number) => {
              const test = mark.testId;
              const percentage = Math.round((mark.marksObtained / test.totalMarks) * 100);
              return (
                <motion.div
                  key={mark._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-xl bg-gray-50 dark:bg-black/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {test.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {test.subject}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(test.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {mark.marksObtained}
                        <span className="text-sm font-normal text-gray-400">
                          /{test.totalMarks}
                        </span>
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
                      {mark.rank && (
                        <p className="text-xs text-gray-400 mt-1">
                          Rank: #{mark.rank}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-center py-8 text-gray-400">No tests taken yet</p>
        )}
      </Card>
    </div>
  );
}
