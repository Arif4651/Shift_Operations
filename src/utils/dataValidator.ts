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
    const fallbackHours = record.reportedHours > 0 ? record.reportedHours : null;
    return {
      ...record,
      calculatedHours: fallbackHours,
      isValid: fallbackHours !== null,
      qualityStatus: 'Missing Timestamp',
    };
  }

  // Check for unparseable timestamps
  if (!record.parsedStart || !record.parsedEnd) {
    const fallbackHours = record.reportedHours > 0 ? record.reportedHours : null;
    return {
      ...record,
      calculatedHours: fallbackHours,
      isValid: fallbackHours !== null,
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
      isValid: false, // Flagged and excluded from numeric analysis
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

  // Check for malformed date
  const isMalformedDate = record.dayDate !== '' && record.parsedDate === null;
  if (isMalformedDate) {
    return {
      ...record,
      calculatedHours,
      isValid: true,
      qualityStatus: 'Malformed Date',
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
  const seenKeys = new Set<string>();
  return records.map((record) => {
    const validated = validateShiftRecord(record);
    
    // Create a unique key for duplicate checking based on key record fields
    const key = `${validated.dayDate}|${validated.start}|${validated.end}|${validated.reportedHours}|${validated.reason}`;
    
    if (seenKeys.has(key)) {
      return {
        ...validated,
        isValid: false, // Exclude duplicates from analysis
        qualityStatus: 'Duplicate Record' as const,
      };
    }
    
    seenKeys.add(key);
    return validated;
  });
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
    'Malformed Date': 0,
    'Duplicate Record': 0,
  };

  for (const record of records) {
    summary[record.qualityStatus] = (summary[record.qualityStatus] || 0) + 1;
  }

  return summary as Record<DataQualityStatus, number>;
}
