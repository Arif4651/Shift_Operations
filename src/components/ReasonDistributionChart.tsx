import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import type { ReasonAggregate } from '../types/shift';

interface ReasonDistributionChartProps {
  data: ReasonAggregate[];
}

export default function ReasonDistributionChart({ data }: ReasonDistributionChartProps) {
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: ReasonAggregate }> }) => {
    if (!active || !payload || payload.length === 0) return null;
    const item = payload[0].payload;
    return (
      <div className="chart-tooltip">
        <p className="tooltip-date">{item.reason}</p>
        <div className="tooltip-row">
          <span className="tooltip-reason">Total Hours:</span>
          <span className="tooltip-time">{item.totalHours}h</span>
        </div>
        <div className="tooltip-row">
          <span className="tooltip-reason">Occurrences:</span>
          <span className="tooltip-time">{item.count}</span>
        </div>
        <div className="tooltip-row">
          <span className="tooltip-reason">Avg Duration:</span>
          <span className="tooltip-time">{item.averageHours}h</span>
        </div>
      </div>
    );
  };

  if (data.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="chart-title">Activity Distribution</h3>
        <div className="chart-empty">No data available</div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <h3 className="chart-title">Activity Distribution by Hours</h3>
      <p className="chart-description">
        Total operational hours consumed by each activity reason.
      </p>
      <div className="chart-container" style={{ height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 20, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="reason"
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
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="totalHours"
              radius={[6, 6, 0, 0]}
              isAnimationActive={true}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
