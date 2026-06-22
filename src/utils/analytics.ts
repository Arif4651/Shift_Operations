import { formatUTCDate, formatUTCMonthDay, formatUTCLongDate, parseUTCDate } from './dateUtils';
import type {
  ShiftRecord,
  KPISummary,
  ReasonAggregate,
  DailyAggregate,
  Insight,
} from '../types/shift';
import { isNonProductive, getCategoryColor } from './categoryConfig';
import { findBreakdownStreaks } from './streakDetector';
import { getQualitySummary } from './dataValidator';

/**
 * Calculate KPI summary from validated records.
 * Only uses valid records with calculated hours for time-based metrics.
 */
export function calculateKPIs(records: ShiftRecord[]): KPISummary {
  const validRecords = records.filter((r) => r.isValid && r.calculatedHours !== null);
  const invalidRecords = records.filter((r) => !r.isValid);

  const totalHours = validRecords.reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  const productiveHours = validRecords
    .filter((r) => !isNonProductive(r.reason))
    .reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  const nonProductiveHours = totalHours - productiveHours;

  const breakdownHours = validRecords
    .filter((r) => r.reason === 'Breakdown')
    .reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  const unknownFailureHours = validRecords
    .filter((r) => r.reason === 'Unknown Failure')
    .reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  const efficiencyScore = totalHours > 0 ? (productiveHours / totalHours) * 100 : 0;

  const streaks = findBreakdownStreaks(records);
  const longestStreak = streaks.length > 0 ? streaks[0].days : 0;

  return {
    totalRecords: records.length,
    validRecords: validRecords.length,
    invalidRecords: invalidRecords.length,
    totalHours: Math.round(totalHours * 10) / 10,
    productiveHours: Math.round(productiveHours * 10) / 10,
    nonProductiveHours: Math.round(nonProductiveHours * 10) / 10,
    efficiencyScore: Math.round(efficiencyScore * 10) / 10,
    breakdownHours: Math.round(breakdownHours * 10) / 10,
    unknownFailureHours: Math.round(unknownFailureHours * 10) / 10,
    longestBreakdownStreak: longestStreak,
  };
}

/**
 * Aggregate hours by reason for the reason distribution chart.
 */
export function aggregateByReason(records: ShiftRecord[]): ReasonAggregate[] {
  const validRecords = records.filter((r) => r.isValid && r.calculatedHours !== null);
  const reasonMap = new Map<string, { totalHours: number; count: number }>();

  for (const record of validRecords) {
    const existing = reasonMap.get(record.reason) || { totalHours: 0, count: 0 };
    existing.totalHours += record.calculatedHours || 0;
    existing.count += 1;
    reasonMap.set(record.reason, existing);
  }

  return Array.from(reasonMap.entries())
    .map(([reason, data]) => ({
      reason,
      totalHours: Math.round(data.totalHours * 10) / 10,
      count: data.count,
      averageHours: Math.round((data.totalHours / data.count) * 10) / 10,
      color: getCategoryColor(reason),
    }))
    .sort((a, b) => b.totalHours - a.totalHours);
}

/**
 * Aggregate hours by date for the daily stacked bar chart.
 */
export function aggregateByDate(records: ShiftRecord[]): DailyAggregate[] {
  const validRecords = records.filter((r) => r.isValid && r.calculatedHours !== null);
  const dateMap = new Map<string, Record<string, number>>();

  for (const record of validRecords) {
    // Use parsedStart date as the canonical date for the record
    const dateKey = record.parsedStart
      ? formatUTCDate(record.parsedStart)
      : record.parsedDate
        ? formatUTCDate(record.parsedDate)
        : null;

    if (!dateKey) continue;

    if (!dateMap.has(dateKey)) {
      dateMap.set(dateKey, {});
    }

    const dayReasons = dateMap.get(dateKey)!;
    dayReasons[record.reason] = (dayReasons[record.reason] || 0) + (record.calculatedHours || 0);
  }

  return Array.from(dateMap.entries())
    .map(([date, reasons]) => ({
      date,
      displayDate: date,
      reasons,
      totalHours: Object.values(reasons).reduce((sum, h) => sum + h, 0),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Generate dynamic, data-driven insights.
 * Returns at least 3 actionable insights based on the actual data.
 */
export function generateInsights(records: ShiftRecord[]): Insight[] {
  const insights: Insight[] = [];
  const kpis = calculateKPIs(records);
  const reasonAggregates = aggregateByReason(records);
  const streaks = findBreakdownStreaks(records);
  const qualitySummary = getQualitySummary(records);

  // Insight 1: Biggest time-loss reason
  if (reasonAggregates.length > 0) {
    const top = reasonAggregates[0];
    insights.push({
      id: 'top-reason',
      type: isNonProductive(top.reason) ? 'critical' : 'info',
      icon: 'BarChart3',
      title: 'Highest Time Consumer',
      message: `${top.reason} accounts for the most operational time at ${top.totalHours} hours across ${top.count} occurrences (avg ${top.averageHours}h each). ${
        isNonProductive(top.reason)
          ? 'This is a non-productive category — investigate root causes to improve efficiency.'
          : 'Consider whether this time allocation is optimal for operations.'
      }`,
      metric: `${top.totalHours}h`,
    });
  }

  // Insight 2: Efficiency status
  if (kpis.efficiencyScore < 80) {
    insights.push({
      id: 'low-efficiency',
      type: 'critical',
      icon: 'TrendingDown',
      title: 'Low Operational Efficiency',
      message: `Operational efficiency is ${kpis.efficiencyScore}%, which is below the 80% target. Breakdown (${kpis.breakdownHours}h) and Unknown Failure (${kpis.unknownFailureHours}h) together account for ${kpis.nonProductiveHours} non-productive hours. Prioritize root cause analysis for these categories.`,
      metric: `${kpis.efficiencyScore}%`,
    });
  } else {
    insights.push({
      id: 'good-efficiency',
      type: 'success',
      icon: 'TrendingUp',
      title: 'Healthy Operational Efficiency',
      message: `Operational efficiency is ${kpis.efficiencyScore}%, meeting the 80% target. Continue monitoring breakdown trends to maintain this level.`,
      metric: `${kpis.efficiencyScore}%`,
    });
  }

  // Insight 3: Breakdown streak warning
  if (streaks.length > 0) {
    const longest = streaks[0];
    insights.push({
      id: 'breakdown-streak',
      type: 'warning',
      icon: 'AlertTriangle',
      title: 'Recurring Breakdown Pattern Detected',
      message: `Breakdowns occurred for ${longest.days} consecutive day${longest.days > 1 ? 's' : ''} (${formatUTCMonthDay(parseUTCDate(longest.startDate))} – ${formatUTCMonthDay(parseUTCDate(longest.endDate))}), totalling ${longest.totalBreakdownHours} hours of downtime. Schedule a root-cause investigation and preventive maintenance review.`,
      metric: `${longest.days} days`,
    });
  }

  // Insight 4: Data quality warning
  const invalidCount = kpis.invalidRecords;
  const mismatchCount = qualitySummary['Duration Mismatch'] || 0;
  const suspiciousCount = qualitySummary['Suspicious Duration'] || 0;

  if (invalidCount > 0 || mismatchCount > 0) {
    insights.push({
      id: 'data-quality',
      type: 'warning',
      icon: 'ShieldAlert',
      title: 'Data Quality Issues Detected',
      message: `${invalidCount} record${invalidCount !== 1 ? 's' : ''} have invalid/missing timestamps and ${mismatchCount + suspiciousCount} have duration discrepancies. These records cannot be fully trusted for analysis. Improve shift data entry validation and operator training.`,
      metric: `${invalidCount + mismatchCount + suspiciousCount} issues`,
    });
  }

  // Insight 5: Maintenance vs Breakdown correlation
  const maintenanceAgg = reasonAggregates.find((r) => r.reason === 'Maintenance');
  const breakdownAgg = reasonAggregates.find((r) => r.reason === 'Breakdown');

  if (maintenanceAgg && breakdownAgg && breakdownAgg.totalHours > maintenanceAgg.totalHours * 0.5) {
    insights.push({
      id: 'maintenance-ineffective',
      type: 'warning',
      icon: 'Wrench',
      title: 'Maintenance Effectiveness Concern',
      message: `Maintenance consumed ${maintenanceAgg.totalHours}h but breakdowns still accounted for ${breakdownAgg.totalHours}h. Current maintenance may not be addressing the root causes of equipment failures. Consider a predictive maintenance approach.`,
      metric: `${breakdownAgg.totalHours}h breakdowns`,
    });
  }

  // Insight 6: Day with highest disruption
  const dailyAggregates = aggregateByDate(records);
  if (dailyAggregates.length > 0) {
    const worstDay = dailyAggregates.reduce((worst, day) => {
      const nonProdHours = Object.entries(day.reasons)
        .filter(([reason]) => isNonProductive(reason))
        .reduce((sum, [, hours]) => sum + hours, 0);
      const worstNonProd = Object.entries(worst.reasons)
        .filter(([reason]) => isNonProductive(reason))
        .reduce((sum, [, hours]) => sum + hours, 0);
      return nonProdHours > worstNonProd ? day : worst;
    });

    const worstDayNonProd = Object.entries(worstDay.reasons)
      .filter(([reason]) => isNonProductive(reason))
      .reduce((sum, [, hours]) => sum + hours, 0);

    if (worstDayNonProd > 0) {
      insights.push({
        id: 'worst-day',
        type: 'info',
        icon: 'Calendar',
        title: 'Most Disrupted Day',
        message: `${formatUTCLongDate(parseUTCDate(worstDay.date))} had the highest non-productive time at ${Math.round(worstDayNonProd * 10) / 10} hours. Investigate what conditions were different on this day.`,
        metric: `${Math.round(worstDayNonProd * 10) / 10}h lost`,
      });
    }
  }

  return insights;
}
