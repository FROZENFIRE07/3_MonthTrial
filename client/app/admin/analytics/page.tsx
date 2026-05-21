'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Users, Target, BarChart3 } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, Select, Badge } from '@/components/ui';
import { StatsCard, LoadingSpinner } from '@/components/shared';
import { ChartWrapper, LineChart, BarChart } from '@/components/charts';
import { formatDate } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/constants';

export default function AnalyticsPage() {
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedTest, setSelectedTest] = useState('');
  const [timeRange, setTimeRange] = useState('30');

  // Fetch batches
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  // Fetch tests
  const { data: testsData } = useQuery({
    queryKey: ['tests', selectedBatch],
    queryFn: () => api.getTests({ batchId: selectedBatch || undefined }),
  });

  // Fetch attendance trend
  const { data: trendData, isLoading: trendLoading } = useQuery({
    queryKey: ['attendance-trend', selectedBatch, timeRange],
    queryFn: () =>
      api.getAttendanceTrend({
        batchId: selectedBatch || undefined,
        days: parseInt(timeRange),
      }),
  });

  // Fetch marks distribution
  const { data: distributionData, isLoading: distributionLoading } = useQuery({
    queryKey: ['marks-distribution', selectedTest],
    queryFn: () => api.getMarksDistribution(selectedTest),
    enabled: !!selectedTest,
  });

  // Fetch subject performance
  const { data: subjectData, isLoading: subjectLoading } = useQuery({
    queryKey: ['subject-performance', selectedBatch],
    queryFn: () => api.getSubjectPerformance(selectedBatch || undefined),
  });

  // Fetch attendance stats
  const { data: statsData } = useQuery({
    queryKey: ['attendance-stats', selectedBatch, timeRange],
    queryFn: () =>
      api.getAttendanceStats({
        batchId: selectedBatch || undefined,
        days: parseInt(timeRange),
      }),
  });

  const batches = (batchesData as any)?.data || [];
  const tests = (testsData as any)?.data || [];
  const attendanceTrend = (trendData as any)?.data || [];
  const marksDistribution = (distributionData as any)?.data || [];
  const subjectPerformance = (subjectData as any)?.data || [];
  const stats = (statsData as any)?.data?.overall || { total: 0, present: 0, percentage: 0 };

  const batchOptions = [
    { value: '', label: 'All Batches' },
    ...batches.map((b: any) => ({ value: b._id, label: b.name })),
  ];

  const testOptions = tests.map((t: any) => ({
    value: t._id,
    label: `${t.name} (${t.subject})`,
  }));

  const timeOptions = [
    { value: '7', label: 'Last 7 days' },
    { value: '14', label: 'Last 14 days' },
    { value: '30', label: 'Last 30 days' },
    { value: '60', label: 'Last 60 days' },
  ];

  // Format chart data
  const trendChartData = attendanceTrend.map((item: any) => ({
    date: formatDate(item.date, 'short'),
    percentage: item.percentage,
  }));

  const subjectChartData = subjectPerformance.map((item: any) => ({
    subject: item.subject,
    average: item.average,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Analytics
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Deep insights into performance and attendance
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <Select
            value={selectedBatch}
            onChange={setSelectedBatch}
            options={batchOptions}
            className="sm:w-48"
          />
          <Select
            value={timeRange}
            onChange={setTimeRange}
            options={timeOptions}
            className="sm:w-40"
          />
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Attendance Rate"
          value={`${stats.percentage}%`}
          subtitle={`${timeRange} day average`}
          icon={Users}
          accentColor="green"
        />
        <StatsCard
          title="Total Records"
          value={stats.total}
          subtitle="Attendance entries"
          icon={BarChart3}
          accentColor="blue"
        />
        <StatsCard
          title="Present Count"
          value={stats.present}
          subtitle={`Of ${stats.total} total`}
          icon={Target}
          accentColor="purple"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <ChartWrapper
          title="Attendance Trend"
          subtitle={`Last ${timeRange} days`}
        >
          {trendLoading ? (
            <div className="h-[300px] flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : trendChartData.length > 0 ? (
            <LineChart
              data={trendChartData}
              xKey="date"
              yKey="percentage"
              height={300}
              color={CHART_COLORS.primary}
            />
          ) : (
            <div className="h-[300px] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              No data available
            </div>
          )}
        </ChartWrapper>

        {/* Subject Performance */}
        <ChartWrapper
          title="Subject-wise Performance"
          subtitle="Average marks by subject"
        >
          {subjectLoading ? (
            <div className="h-[300px] flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : subjectChartData.length > 0 ? (
            <BarChart
              data={subjectChartData}
              xKey="subject"
              yKey="average"
              height={300}
              colors={[
                CHART_COLORS.primary,
                CHART_COLORS.secondary,
                CHART_COLORS.success,
                CHART_COLORS.warning,
              ]}
            />
          ) : (
            <div className="h-[300px] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              No data available
            </div>
          )}
        </ChartWrapper>
      </div>

      {/* Marks Distribution */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Marks Distribution
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Select a test to see distribution
            </p>
          </div>
          <Select
            value={selectedTest}
            onChange={setSelectedTest}
            options={testOptions}
            placeholder="Select test"
            className="w-64"
          />
        </div>
        {selectedTest ? (
          distributionLoading ? (
            <div className="h-[250px] flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : marksDistribution.length > 0 ? (
            <BarChart
              data={marksDistribution}
              xKey="range"
              yKey="count"
              height={250}
            />
          ) : (
            <div className="h-[250px] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
              No marks data for this test
            </div>
          )
        ) : (
          <div className="h-[250px] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
            Select a test to view marks distribution
          </div>
        )}
      </Card>

      {/* Subject Performance Table */}
      {subjectPerformance.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            Subject Performance Details
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    Subject
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    Average
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    Tests Count
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                    Performance
                  </th>
                </tr>
              </thead>
              <tbody>
                {subjectPerformance.map((subject: any) => (
                  <tr
                    key={subject.subject}
                    style={{ borderBottom: '1px solid var(--outline-variant)' }}
                  >
                    <td className="py-3 px-4 font-medium" style={{ color: 'var(--text-primary)' }}>
                      {subject.subject}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          subject.average >= 80
                            ? 'success'
                            : subject.average >= 60
                            ? 'primary'
                            : subject.average >= 40
                            ? 'warning'
                            : 'danger'
                        }
                      >
                        {subject.average}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>
                      {subject.testsCount} tests
                    </td>
                    <td className="py-3 px-4">
                      <div className="w-32 h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-section)' }}>
                        <div
                          className={`h-full rounded-full ${
                            subject.average >= 80
                              ? 'bg-emerald-500'
                              : subject.average >= 60
                              ? 'bg-[#0056D2]'
                              : subject.average >= 40
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${subject.average}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
