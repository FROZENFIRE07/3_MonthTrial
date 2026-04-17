'use client';

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { CHART_COLORS } from '@/lib/constants';

interface DataPoint {
  [key: string]: string | number;
}

interface BarChartProps {
  data: DataPoint[];
  xKey: string;
  yKey: string;
  color?: string;
  colors?: string[];
  height?: number;
  showGrid?: boolean;
  horizontal?: boolean;
}

export function BarChart({
  data,
  xKey,
  yKey,
  color = CHART_COLORS.primary,
  colors,
  height = 300,
  showGrid = true,
  horizontal = false,
}: BarChartProps) {
  const defaultColors = [
    CHART_COLORS.error,
    CHART_COLORS.warning,
    CHART_COLORS.primary,
    CHART_COLORS.success,
  ];

  const barColors = colors || defaultColors;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
      >
        {showGrid && (
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--bg-glass-border)"
            horizontal={!horizontal}
            vertical={horizontal}
          />
        )}
        {horizontal ? (
          <>
            <XAxis
              type="number"
              stroke="var(--text-secondary)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              type="category"
              dataKey={xKey}
              stroke="var(--text-secondary)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={80}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey={xKey}
              stroke="var(--text-secondary)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="var(--text-secondary)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
          </>
        )}
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--bg-glass-border)',
            borderRadius: '12px',
            boxShadow: '0 8px 32px var(--shadow-color)',
          }}
          labelStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
          itemStyle={{ color: 'var(--text-secondary)' }}
          cursor={{ fill: 'var(--bg-glass-border)', opacity: 0.5 }}
        />
        <Bar
          dataKey={yKey}
          radius={[6, 6, 0, 0]}
          maxBarSize={50}
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={barColors[index % barColors.length]}
            />
          ))}
        </Bar>
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
