import { useState, useEffect, useMemo, useCallback } from 'react';
import type { ShiftRecord, FilterState, DataQualityStatus } from '../types/shift';
import { parseShiftCSV } from '../utils/dataParser';
import { validateAllRecords } from '../utils/dataValidator';
import { calculateKPIs, aggregateByReason, aggregateByDate, generateInsights } from '../utils/analytics';
import { findBreakdownStreaks } from '../utils/streakDetector';
import { getUniqueReasons } from '../utils/categoryConfig';

const DEFAULT_FILTER: FilterState = {
  dateRange: { start: '', end: '' },
  reasons: [],
  qualityStatuses: [],
  includeInvalid: true,
};

export function useShiftData() {
  const [allRecords, setAllRecords] = useState<ShiftRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER);

  // Fetch and parse CSV on mount
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const response = await fetch('/shift_data.csv');
        if (!response.ok) {
          throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        const csvText = await response.text();
        const parsed = parseShiftCSV(csvText);
        const validated = validateAllRecords(parsed);
        setAllRecords(validated);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Get all unique reasons from the full dataset
  const allReasons = useMemo(
    () => getUniqueReasons(allRecords.map((r) => r.reason)),
    [allRecords]
  );

  // Get all unique quality statuses from the full dataset
  const allQualityStatuses = useMemo(
    () => [...new Set(allRecords.map((r) => r.qualityStatus))] as DataQualityStatus[],
    [allRecords]
  );

  // Apply filters
  const filteredRecords = useMemo(() => {
    let result = allRecords;

    // Date range filter
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      result = result.filter((r) => {
        const d = r.parsedDate || r.parsedStart;
        return d ? d >= startDate : true;
      });
    }
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      result = result.filter((r) => {
        const d = r.parsedDate || r.parsedStart;
        return d ? d <= endDate : true;
      });
    }

    // Reason filter
    if (filters.reasons.length > 0) {
      result = result.filter((r) => filters.reasons.includes(r.reason));
    }

    // Quality status filter
    if (filters.qualityStatuses.length > 0) {
      result = result.filter((r) => filters.qualityStatuses.includes(r.qualityStatus));
    }

    // Include/exclude invalid
    if (!filters.includeInvalid) {
      result = result.filter((r) => r.qualityStatus === 'Valid');
    }

    return result;
  }, [allRecords, filters]);

  // Compute derived analytics
  const kpis = useMemo(() => calculateKPIs(filteredRecords), [filteredRecords]);
  const reasonAggregates = useMemo(() => aggregateByReason(filteredRecords), [filteredRecords]);
  const dailyAggregates = useMemo(() => aggregateByDate(filteredRecords), [filteredRecords]);
  const breakdownStreaks = useMemo(() => findBreakdownStreaks(filteredRecords), [filteredRecords]);
  const insights = useMemo(() => generateInsights(filteredRecords), [filteredRecords]);

  // Filter update helpers
  const updateDateRange = useCallback((start: string, end: string) => {
    setFilters((prev) => ({ ...prev, dateRange: { start, end } }));
  }, []);

  const updateReasons = useCallback((reasons: string[]) => {
    setFilters((prev) => ({ ...prev, reasons }));
  }, []);

  const updateQualityStatuses = useCallback((statuses: DataQualityStatus[]) => {
    setFilters((prev) => ({ ...prev, qualityStatuses: statuses }));
  }, []);

  const toggleIncludeInvalid = useCallback(() => {
    setFilters((prev) => ({ ...prev, includeInvalid: !prev.includeInvalid }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER);
  }, []);

  return {
    // Data
    allRecords,
    filteredRecords,
    loading,
    error,

    // Analytics
    kpis,
    reasonAggregates,
    dailyAggregates,
    breakdownStreaks,
    insights,

    // Filter metadata
    filters,
    allReasons,
    allQualityStatuses,

    // Filter actions
    updateDateRange,
    updateReasons,
    updateQualityStatuses,
    toggleIncludeInvalid,
    resetFilters,
  };
}
