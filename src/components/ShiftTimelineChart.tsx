import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { ShiftRecord } from '../types/shift';
import { getCategoryColor } from '../utils/categoryConfig';
import { formatUTCDate } from '../utils/dateUtils';

interface ShiftTimelineChartProps {
  records: ShiftRecord[];
}

interface TimelineEntry {
  date: string;
  displayDate: string;
  reason: string;
  startHour: number;
  endHour: number;
  duration: number;
  color: string;
  recordId: string;
}

/**
 * Shift Timeline Chart — visualizes activities as bars on a time-of-day Y-axis.
 * This matches the assignment's example chart showing when activities occur during the day.
 */
export default function ShiftTimelineChart({ records }: ShiftTimelineChartProps) {
  const timelineData = useMemo(() => {
    const validRecords = records.filter(
      (r) => r.isValid && r.parsedStart && r.parsedEnd && r.calculatedHours !== null
    );

    const entries: TimelineEntry[] = validRecords.map((r) => {
      const startHour = r.parsedStart!.getUTCHours() + r.parsedStart!.getUTCMinutes() / 60;
      const endHour = r.parsedEnd!.getUTCHours() + r.parsedEnd!.getUTCMinutes() / 60;

      // Handle overnight shifts
      const effectiveEnd = endHour <= startHour ? endHour + 24 : endHour;

      const dateStr = formatUTCDate(r.parsedStart!);

      return {
        date: dateStr,
        displayDate: formatUTCDate(r.parsedStart!),
        reason: r.reason,
        startHour,
        endHour: effectiveEnd,
        duration: effectiveEnd - startHour,
        color: getCategoryColor(r.reason),
        recordId: r.id,
      };
    });

    // Group by date & reason, and keep only the longest shift per reason per day
    const grouped = new Map<string, TimelineEntry>();
    for (const entry of entries) {
      const key = `${entry.date}|${entry.reason}`;
      const existing = grouped.get(key);
      if (!existing || entry.duration > existing.duration) {
        grouped.set(key, entry);
      }
    }

    return Array.from(grouped.values()).sort(
      (a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour
    );
  }, [records]);

  // Get unique dates for X-axis grouping
  const uniqueDates = useMemo(() => {
    const dates = [...new Set(timelineData.map((e) => e.date))].sort();
    return dates;
  }, [timelineData]);

  // Get unique reasons for rendering bars
  const uniqueReasons = useMemo(() => {
    return [...new Set(timelineData.map((e) => e.reason))].sort();
  }, [timelineData]);

  // Build data for the chart: one entry per date, mapping reason to range tuple
  const chartData = useMemo(() => {
    return uniqueDates.map((date) => {
      const dateEntries = timelineData.filter((e) => e.date === date);
      const displayDate = dateEntries[0]?.displayDate || date;

      const dataPoint: Record<string, unknown> = { date, displayDate };

      dateEntries.forEach((entry) => {
        dataPoint[entry.reason] = [entry.startHour, entry.endHour];
      });

      return dataPoint;
    });
  }, [uniqueDates, timelineData]);

  // Custom tooltip
  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{
      name: string;
      value: [number, number];
      color: string;
      payload: { displayDate: string };
    }>;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    const data = payload[0].payload;

    // Filter, calculate duration, and sort alphabetically
    const items = payload
      .filter((p) => p.value && Array.isArray(p.value))
      .map((p) => {
        const duration = p.value[1] - p.value[0];
        return {
          name: p.name,
          color: p.color,
          duration,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return (
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #d1d5db',
        borderRadius: '4px',
        padding: '10px 14px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        fontFamily: 'sans-serif',
        fontSize: '13px',
        lineHeight: '1.5',
      }}>
        <p style={{
          margin: '0 0 6px 0',
          fontWeight: 'bold',
          color: '#111827',
        }}>
          Date: {data.displayDate}
        </p>
        {items.map((item, i) => (
          <div key={i} style={{
            color: item.color,
            fontWeight: 500,
            margin: '2px 0',
            whiteSpace: 'nowrap',
          }}>
            {item.name} : {item.duration.toFixed(2)} h duration
          </div>
        ))}
      </div>
    );
  };

  if (timelineData.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="chart-title">Shift Activity Timeline</h3>
        <div className="chart-empty">No valid records to display</div>
      </div>
    );
  }

  return (
    <div className="chart-card chart-card-full">
      <h3 className="chart-title">Shift timeline</h3>
      <p className="chart-description">
        Each bar shows the longest shift per reason per day, positioned by time-of-day (UTC). For days with multiple shifts of the same reason, only the longest is shown here -- see the stacked daily chart above for total hours.
      </p>
      <div className="chart-container" style={{ height: 420 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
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
              domain={[0, 24]}
              ticks={[0, 3, 6, 9, 12, 15, 18, 21, 24]}
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              label={{
                value: 'Time of day (UTC hr)',
                angle: -90,
                position: 'insideLeft',
                fill: 'var(--text-secondary)',
                fontSize: 12,
                dx: -10,
              }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.9)' }} />
            {uniqueReasons.map((reason) => (
              <Bar
                key={reason}
                dataKey={reason}
                fill={getCategoryColor(reason)}
                barSize={10}
                radius={[3, 3, 3, 3]}
                isAnimationActive={true}
                animationDuration={800}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Custom Legend */}
      <div className="chart-legend">
        {uniqueReasons.map((reason) => (
          <div key={reason} className="legend-item">
            <span
              className="legend-dot"
              style={{ backgroundColor: getCategoryColor(reason) }}
            />
            <span className="legend-label">{reason}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
