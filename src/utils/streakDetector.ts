import type { BreakdownStreak, ShiftRecord } from '../types/shift';
import { format } from 'date-fns';

/**
 * Detect meaningful breakdown streaks from the dataset.
 * A streak is defined as Breakdown activity occurring on 2+ consecutive calendar days.
 */
export function findBreakdownStreaks(records: ShiftRecord[]): BreakdownStreak[] {
  // Get valid breakdown records with parseable dates
  const breakdownRecords = records.filter(
    (r) => r.reason === 'Breakdown' && r.parsedDate !== null
  );

  if (breakdownRecords.length === 0) return [];

  // Extract unique dates (as YYYY-MM-DD strings) and sort them
  const dateSet = new Set<string>();
  for (const record of breakdownRecords) {
    if (record.parsedDate) {
      dateSet.add(format(record.parsedDate, 'yyyy-MM-dd'));
    }
    // Also try to get date from parsedStart if parsedDate is null
    if (!record.parsedDate && record.parsedStart) {
      dateSet.add(format(record.parsedStart, 'yyyy-MM-dd'));
    }
  }

  const uniqueDates = [...dateSet].sort();

  if (uniqueDates.length === 0) return [];

  // Find consecutive day sequences
  const streaks: BreakdownStreak[] = [];
  let currentDates: string[] = [uniqueDates[0]];

  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = new Date(uniqueDates[i - 1]);
    const currDate = new Date(uniqueDates[i]);
    const diffDays = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      currentDates.push(uniqueDates[i]);
    } else {
      if (currentDates.length >= 2) {
        streaks.push(buildStreakInfo(currentDates, records));
      }
      currentDates = [uniqueDates[i]];
    }
  }

  // Don't forget the last streak
  if (currentDates.length >= 2) {
    streaks.push(buildStreakInfo(currentDates, records));
  }

  // Sort by streak length (longest first)
  return streaks.sort((a, b) => b.days - a.days);
}

/**
 * Build a BreakdownStreak object from a list of consecutive dates.
 */
function buildStreakInfo(dates: string[], allRecords: ShiftRecord[]): BreakdownStreak {
  const dateSet = new Set(dates);

  // Sum up breakdown hours for these dates
  const totalBreakdownHours = allRecords
    .filter((r) => {
      if (r.reason !== 'Breakdown' || !r.isValid) return false;
      const recordDate = r.parsedDate
        ? format(r.parsedDate, 'yyyy-MM-dd')
        : r.parsedStart
          ? format(r.parsedStart, 'yyyy-MM-dd')
          : null;
      return recordDate !== null && dateSet.has(recordDate);
    })
    .reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  return {
    startDate: dates[0],
    endDate: dates[dates.length - 1],
    days: dates.length,
    totalBreakdownHours: Math.round(totalBreakdownHours * 10) / 10,
    dates,
  };
}

/**
 * Get the longest breakdown streak from the dataset.
 */
export function getLongestStreak(records: ShiftRecord[]): BreakdownStreak | null {
  const streaks = findBreakdownStreaks(records);
  return streaks.length > 0 ? streaks[0] : null;
}
