/**
 * Raw CSV row before processing
 */
export interface RawShiftRow {
  DAY_DATE: string;
  START: string;
  END: string;
  HOURS: string;
  REASON: string;
}

/**
 * Data quality status for each record
 */
export type DataQualityStatus =
  | 'Valid'
  | 'Missing Timestamp'
  | 'Invalid Timestamp'
  | 'Negative Duration'
  | 'Duration Mismatch'
  | 'Suspicious Duration'
  | 'Malformed Date'
  | 'Duplicate Record';

/**
 * Processed shift record with validation metadata
 */
export interface ShiftRecord {
  id: string;
  dayDate: string;
  parsedDate: Date | null;
  start: string;
  end: string;
  parsedStart: Date | null;
  parsedEnd: Date | null;
  reportedHours: number;
  reason: string;
  calculatedHours: number | null;
  qualityStatus: DataQualityStatus;
  isValid: boolean;
}

/**
 * KPI summary for the dashboard
 */
export interface KPISummary {
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  totalHours: number;
  productiveHours: number;
  nonProductiveHours: number;
  efficiencyScore: number;
  breakdownHours: number;
  unknownFailureHours: number;
  longestBreakdownStreak: number;
}

/**
 * Breakdown streak info
 */
export interface BreakdownStreak {
  startDate: string;
  endDate: string;
  days: number;
  totalBreakdownHours: number;
  dates: string[];
}

/**
 * Reason aggregation for charts
 */
export interface ReasonAggregate {
  reason: string;
  totalHours: number;
  count: number;
  averageHours: number;
  color: string;
}

/**
 * Daily aggregation for charts
 */
export interface DailyAggregate {
  date: string;
  displayDate: string;
  reasons: Record<string, number>;
  totalHours: number;
}

/**
 * Generated insight
 */
export interface Insight {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  icon: string;
  title: string;
  message: string;
  metric?: string;
}

/**
 * Filter state
 */
export interface FilterState {
  dateRange: { start: string; end: string };
  reasons: string[];
  qualityStatuses: DataQualityStatus[];
  includeInvalid: boolean;
}
