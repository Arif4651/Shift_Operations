import Papa from 'papaparse';
import type { RawShiftRow, ShiftRecord } from '../types/shift';

/**
 * Parse a raw CSV text into ShiftRecord objects.
 * Handles column mapping and initial type conversion.
 */
export function parseShiftCSV(csvText: string): ShiftRecord[] {
  const result = Papa.parse<RawShiftRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => header.trim(),
  });

  return result.data.map((row, index) => {
    const startRaw = row.START?.trim() || '';
    const endRaw = row.END?.trim() || '';
    const parsedStart = tryParseDate(startRaw);
    const parsedEnd = tryParseDate(endRaw);
    const dayDateRaw = row.DAY_DATE?.trim() || '';
    const parsedDate = tryParseDayDate(dayDateRaw);

    return {
      id: `shift-${index + 1}`,
      dayDate: dayDateRaw,
      parsedDate,
      start: startRaw,
      end: endRaw,
      parsedStart,
      parsedEnd,
      reportedHours: parseFloat(row.HOURS) || 0,
      reason: row.REASON?.trim() || 'Uncategorized',
      calculatedHours: null,
      qualityStatus: 'Valid' as const,
      isValid: true,
    };
  });
}

/**
 * Try to parse an ISO 8601 timestamp.
 * Returns null if parsing fails.
 */
function tryParseDate(dateStr: string): Date | null {
  if (!dateStr || dateStr === 'invalid-time') return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Try to parse a DAY_DATE which can be in M/D/YYYY or YYYY-MM-DD format.
 * Returns null if parsing fails.
 */
function tryParseDayDate(dateStr: string): Date | null {
  if (!dateStr) return null;

  // Try M/D/YYYY format
  const mdyMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (mdyMatch) {
    const [, month, day, year] = mdyMatch;
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    const y = parseInt(year, 10);
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCMonth() !== m - 1) return null; // Catches invalid dates like Feb 30
    return date;
  }

  // Try YYYY-MM-DD format
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    const y = parseInt(year, 10);
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCMonth() !== m - 1) return null;
    return date;
  }

  return null;
}
