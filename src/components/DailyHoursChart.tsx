import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { DailyAggregate } from '../types/shift';
import { getCategoryColor } from '../utils/categoryConfig';

interface DailyHoursChartProps {
  data: DailyAggregate[];
}

export default function DailyHoursChart({ data }: DailyHoursChartProps) {
  // Collect all unique reasons across all dates
  const allReasons = useMemo(() => {
    const reasons = new Set<string>();
    for (const day of data) {
      for (const reason of Object.keys(day.reasons)) {
        reasons.add(reason);
      }
    }
    return [...reasons].sort();
  }, [data]);

  // Transform data for stacked bars
  const chartData = useMemo(() => {
    return data.map((day) => {
      const point: Record<string, unknown> = {
        date: day.date,
        displayDate: day.displayDate,
        totalHours: Math.round(day.totalHours * 10) / 10,
      };
      for (const reason of allReasons) {
        point[reason] = Math.round((day.reasons[reason] || 0) * 10) / 10;
      }
      return point;
    });
  }, [data, allReasons]);

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; color: string }>;
    label?: string;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    const totalHours = payload.reduce((sum, p) => sum + (p.value || 0), 0);
    return (
      <div className="chart-tooltip">
        <p className="tooltip-date">{label}</p>
        <div className="tooltip-row">
          <span className="tooltip-reason" style={{ fontWeight: 600 }}>Total:</span>
          <span className="tooltip-time">{Math.round(totalHours * 10) / 10}h</span>
        </div>
        {payload
          .filter((p) => p.value > 0)
          .sort((a, b) => b.value - a.value)
          .map((p, i) => (
            <div key={i} className="tooltip-row">
              <span className="tooltip-dot" style={{ backgroundColor: p.color }} />
              <span className="tooltip-reason">{p.name}</span>
              <span className="tooltip-time">{p.value}h</span>
            </div>
          ))}
      </div>
    );
  };

  if (data.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="chart-title">Daily Activity Breakdown</h3>
        <div className="chart-empty">No data available</div>
      </div>
    );
  }

  return (
    <div className="chart-card chart-card-full">
      <h3 className="chart-title">Daily Activity Breakdown</h3>
      <p className="chart-description">
        Stacked view showing how operational hours are distributed across activities each day.
      </p>
      <div className="chart-container" style={{ height: 380 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="displayDate"
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={60}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
            />
            <YAxis
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              label={{
                value: 'Hours',
                angle: -90,
                position: 'insideLeft',
                fill: 'var(--text-secondary)',
                fontSize: 12,
              }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.9)' }} />
            <Legend
              wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
              formatter={(value: string) => (
                <span style={{ color: 'var(--text-secondary)' }}>{value}</span>
              )}
            />
            {allReasons.map((reason) => (
              <Bar
                key={reason}
                dataKey={reason}
                stackId="daily"
                fill={getCategoryColor(reason)}
                fillOpacity={0.85}
                radius={[0, 0, 0, 0]}
                isAnimationActive={true}
                animationDuration={800}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
