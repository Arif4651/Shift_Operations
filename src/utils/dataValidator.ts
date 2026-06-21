import type { ShiftRecord, DataQualityStatus } from '../types/shift';

/** Tolerance in hours for duration mismatch (15 minutes) */
const DURATION_TOLERANCE_HOURS = 0.25;

/** Suspicious duration threshold in hours */
const SUSPICIOUS_DURATION_THRESHOLD = 12;

/**
 * Validate and enrich a parsed ShiftRecord with calculated duration
 * and data quality status.
 */
export function validateShiftRecord(record: ShiftRecord): ShiftRecord {
  // Check for missing timestamps
  if (!record.start || !record.end) {
    return {
      ...record,
      isValid: false,
      qualityStatus: 'Missing Timestamp',
    };
  }

  // Check for unparseable timestamps
  if (!record.parsedStart || !record.parsedEnd) {
    return {
      ...record,
      isValid: false,
      qualityStatus: 'Invalid Timestamp',
    };
  }

  // Calculate duration from timestamps
  const calculatedHours =
    (record.parsedEnd.getTime() - record.parsedStart.getTime()) / (1000 * 60 * 60);

  // Check for negative duration (end before start)
  if (calculatedHours <= 0) {
    return {
      ...record,
      calculatedHours,
      isValid: false,
      qualityStatus: 'Negative Duration',
    };
  }

  // Check for suspicious duration (> 12 hours for a single activity)
  if (calculatedHours > SUSPICIOUS_DURATION_THRESHOLD) {
    return {
      ...record,
      calculatedHours,
      isValid: true, // Still usable but flagged
      qualityStatus: 'Suspicious Duration',
    };
  }

  // Check for mismatch between reported and calculated hours
  if (Math.abs(calculatedHours - record.reportedHours) > DURATION_TOLERANCE_HOURS) {
    return {
      ...record,
      calculatedHours,
      isValid: true, // Use calculated hours, but flag the mismatch
      qualityStatus: 'Duration Mismatch',
    };
  }

  // All checks passed
  return {
    ...record,
    calculatedHours,
    isValid: true,
    qualityStatus: 'Valid',
  };
}

/**
 * Validate all records in a dataset.
 */
export function validateAllRecords(records: ShiftRecord[]): ShiftRecord[] {
  return records.map(validateShiftRecord);
}

/**
 * Get data quality summary counts.
 */
export function getQualitySummary(records: ShiftRecord[]): Record<DataQualityStatus, number> {
  const summary: Record<string, number> = {
    'Valid': 0,
    'Missing Timestamp': 0,
    'Invalid Timestamp': 0,
    'Negative Duration': 0,
    'Duration Mismatch': 0,
    'Suspicious Duration': 0,
  };

  for (const record of records) {
    summary[record.qualityStatus] = (summary[record.qualityStatus] || 0) + 1;
  }

  return summary as Record<DataQualityStatus, number>;
}
