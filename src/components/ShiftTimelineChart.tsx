import { useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,

  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import { format } from 'date-fns';
import type { ShiftRecord } from '../types/shift';
import { getCategoryColor } from '../utils/categoryConfig';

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

      const dateStr = format(r.parsedStart!, 'yyyy-MM-dd');

      return {
        date: dateStr,
        displayDate: format(r.parsedStart!, 'MMM dd'),
        reason: r.reason,
        startHour,
        endHour: effectiveEnd,
        duration: effectiveEnd - startHour,
        color: getCategoryColor(r.reason),
        recordId: r.id,
      };
    });

    return entries.sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);
  }, [records]);

  // Get unique dates for X-axis grouping
  const uniqueDates = useMemo(() => {
    const dates = [...new Set(timelineData.map((e) => e.date))].sort();
    return dates;
  }, [timelineData]);

  // Get unique reasons for the legend
  const uniqueReasons = useMemo(() => {
    return [...new Set(timelineData.map((e) => e.reason))].sort();
  }, [timelineData]);

  // Build data for the chart: one entry per date, with bar ranges per activity
  const chartData = useMemo(() => {
    return uniqueDates.map((date) => {
      const dateEntries = timelineData.filter((e) => e.date === date);
      const displayDate = dateEntries[0]?.displayDate || date;

      const dataPoint: Record<string, unknown> = { date, displayDate };

      // For each activity on this date, store the start/end range
      dateEntries.forEach((entry, idx) => {
        dataPoint[`range_${idx}`] = [entry.startHour, entry.endHour];
        dataPoint[`reason_${idx}`] = entry.reason;
        dataPoint[`color_${idx}`] = entry.color;
      });
      dataPoint['entryCount'] = dateEntries.length;

      return dataPoint;
    });
  }, [uniqueDates, timelineData]);

  // Determine max entries per date for bar slots
  const maxEntries = useMemo(() => {
    return Math.max(...chartData.map((d) => d.entryCount as number), 0);
  }, [chartData]);

  // Y-axis tick formatter
  const formatHour = (hour: number) => {
    if (hour >= 24) hour -= 24;
    const h = Math.floor(hour);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12} ${suffix}`;
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: Record<string, unknown>; dataKey: string }> }) => {
    if (!active || !payload || payload.length === 0) return null;
    const data = payload[0].payload;

    const entries: { reason: string; start: number; end: number; color: string }[] = [];
    for (let i = 0; i < (data.entryCount as number); i++) {
      const range = data[`range_${i}`] as [number, number] | undefined;
      if (range) {
        entries.push({
          reason: data[`reason_${i}`] as string,
          start: range[0],
          end: range[1],
          color: data[`color_${i}`] as string,
        });
      }
    }

    return (
      <div className="chart-tooltip">
        <p className="tooltip-date">{data.displayDate as string}</p>
        {entries.map((entry, i) => (
          <div key={i} className="tooltip-row">
            <span className="tooltip-dot" style={{ backgroundColor: entry.color }} />
            <span className="tooltip-reason">{entry.reason}</span>
            <span className="tooltip-time">
              {formatHour(entry.start)} – {formatHour(entry.end)}
            </span>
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
      <h3 className="chart-title">Shift Activity Timeline</h3>
      <p className="chart-description">
        Activity distribution across time of day. Each bar represents an activity's start and end time.
      </p>
      <div className="chart-container" style={{ height: 420 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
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
              tickFormatter={formatHour}
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              label={{
                value: 'Time (0 – 24 hrs)',
                angle: -90,
                position: 'insideLeft',
                fill: 'var(--text-secondary)',
                fontSize: 12,
                dx: -10,
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            {/* Render bars for each activity slot */}
            {Array.from({ length: maxEntries }, (_, i) => (
              <Bar
                key={`bar-${i}`}
                dataKey={`range_${i}`}
                barSize={Math.max(6, 40 / maxEntries)}
                radius={[3, 3, 3, 3]}
                isAnimationActive={true}
                animationDuration={800}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={(entry[`color_${i}`] as string) || 'transparent'}
                    fillOpacity={entry[`range_${i}`] ? 0.85 : 0}
                  />
                ))}
              </Bar>
            ))}
          </ComposedChart>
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
