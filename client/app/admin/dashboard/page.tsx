'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Users,
  CalendarCheck,
  Trophy,
  BookOpen,
  TrendingUp,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { api } from '@/lib/api';
import { StatsCard, InsightCard } from '@/components/shared';
import { ChartWrapper, LineChart, BarChart } from '@/components/charts';
import { Card, Badge, Select } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { DashboardStats, AttendanceTrend, Insight, TopPerformer } from '@/types';

export default function AdminDashboard() {
  const [selectedBatch, setSelectedBatch] = useState('');

  // Fetch dashboard stats
  const { data: statsData } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.getDashboardStats(),
  });

  // Fetch attendance trend
  const { data: trendData } = useQuery({
    queryKey: ['attendance-trend', selectedBatch],
    queryFn: () => api.getAttendanceTrend({ batchId: selectedBatch || undefined, days: 14 }),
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

  // Fetch batches for filter
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.getBatches('active'),
  });

  const stats: DashboardStats = statsData?.data || {
    totalStudents: 0,
    activeBatches: 0,
    todayAttendance: 0,
    averageMarks: 0,
    latestTest: null,
  };

  const attendanceTrend: AttendanceTrend[] = trendData?.data || [];
  const insights: Insight[] = insightsData?.data || [];
  const topPerformers: TopPerformer[] = performersData?.data || [];
  const batches = batchesData?.data || [];

  const batchOptions = [
    { value: '', label: 'All Batches' },
    ...batches.map((b: any) => ({ value: b._id, label: b.name })),
  ];

  // Format trend data for chart
  const chartData = attendanceTrend.map((item) => ({
    date: formatDate(item.date, 'short'),
    percentage: item.percentage,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Welcome back! Here's what's happening today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={selectedBatch}
            onChange={setSelectedBatch}
            options={batchOptions}
            className="w-40"
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          subtitle="Active enrollments"
          icon={Users}
          accentColor="blue"
        />
        <StatsCard
          title="Today's Attendance"
          value={`${stats.todayAttendance}%`}
          subtitle={formatDate(new Date(), 'long')}
          icon={CalendarCheck}
          accentColor="green"
        />
        <StatsCard
          title="Average Marks"
          value={`${stats.averageMarks}%`}
          subtitle={stats.latestTest ? `Latest: ${stats.latestTest.subject}` : 'No tests yet'}
          icon={Trophy}
          accentColor="yellow"
        />
        <StatsCard
          title="Active Batches"
          value={stats.activeBatches}
          subtitle="Running classes"
          icon={BookOpen}
          accentColor="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <ChartWrapper
          title="Attendance Trend"
          subtitle="Last 14 days"
        >
          {chartData.length > 0 ? (
            <LineChart
              data={chartData}
              xKey="date"
              yKey="percentage"
              height={280}
            />
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400">
              No attendance data available
            </div>
          )}
        </ChartWrapper>

        {/* Top Performers */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Top Performers
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Based on overall average
              </p>
            </div>
            <Award className="w-5 h-5 text-amber-500" />
          </div>

          <div className="space-y-3">
            {topPerformers.length > 0 ? (
              topPerformers.map((performer, index) => (
                <motion.div
                  key={performer.studentId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-3 rounded-xl bg-orange-50 dark:bg-amber-900/30"
                >
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${index === 0 ? 'bg-amber-100 text-amber-700' : ''}
                    ${index === 1 ? 'bg-yellow-200 text-yellow-700' : ''}
                    ${index === 2 ? 'bg-orange-100 text-orange-700' : ''}
                    ${index > 2 ? 'bg-yellow-100 text-yellow-600' : ''}
                  `}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {performer.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {performer.batch}
                    </p>
                  </div>
                  <Badge variant="success">{performer.average}%</Badge>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400">
                No performance data available
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Insights Section */}
      {insights.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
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
    </div>
  );
}
