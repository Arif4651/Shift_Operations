import { Filter, RotateCcw, Eye, EyeOff } from 'lucide-react';
import type { FilterState, DataQualityStatus } from '../types/shift';

interface FilterPanelProps {
  filters: FilterState;
  allReasons: string[];
  allQualityStatuses: DataQualityStatus[];
  onDateRangeChange: (start: string, end: string) => void;
  onReasonsChange: (reasons: string[]) => void;
  onQualityStatusesChange: (statuses: DataQualityStatus[]) => void;
  onToggleInvalid: () => void;
  onReset: () => void;
  totalRecords: number;
  filteredCount: number;
}

export default function FilterPanel({
  filters,
  allReasons,
  allQualityStatuses,
  onDateRangeChange,
  onReasonsChange,
  onQualityStatusesChange,
  onToggleInvalid,
  onReset,
  totalRecords,
  filteredCount,
}: FilterPanelProps) {
  const hasActiveFilters =
    filters.dateRange.start !== '' ||
    filters.dateRange.end !== '' ||
    filters.reasons.length > 0 ||
    filters.qualityStatuses.length > 0 ||
    !filters.includeInvalid;

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <div className="filter-title">
          <Filter size={18} />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="filter-active-badge">
              {filteredCount} / {totalRecords} records
            </span>
          )}
        </div>
        <div className="filter-actions">
          <button
            className="filter-toggle-btn"
            onClick={onToggleInvalid}
            title={filters.includeInvalid ? 'Hide invalid records' : 'Show invalid records'}
          >
            {filters.includeInvalid ? <Eye size={16} /> : <EyeOff size={16} />}
            {filters.includeInvalid ? 'Showing Invalid' : 'Hiding Invalid'}
          </button>
          {hasActiveFilters && (
            <button className="filter-reset-btn" onClick={onReset}>
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </div>
      <div className="filter-controls">
        <div className="filter-group">
          <label htmlFor="filter-date-start">Start Date</label>
          <input
            id="filter-date-start"
            type="date"
            value={filters.dateRange.start}
            onChange={(e) => onDateRangeChange(e.target.value, filters.dateRange.end)}
            className="filter-input"
          />
        </div>
        <div className="filter-group">
          <label htmlFor="filter-date-end">End Date</label>
          <input
            id="filter-date-end"
            type="date"
            value={filters.dateRange.end}
            onChange={(e) => onDateRangeChange(filters.dateRange.start, e.target.value)}
            className="filter-input"
          />
        </div>
        <div className="filter-group filter-group-wide">
          <label htmlFor="filter-reasons">Activity Reason</label>
          <select
            id="filter-reasons"
            multiple
            value={filters.reasons}
            onChange={(e) => {
              const selected = Array.from(e.target.selectedOptions, (o) => o.value);
              onReasonsChange(selected);
            }}
            className="filter-select"
          >
            {allReasons.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="filter-quality">Data Quality</label>
          <select
            id="filter-quality"
            multiple
            value={filters.qualityStatuses}
            onChange={(e) => {
              const selected = Array.from(
                e.target.selectedOptions,
                (o) => o.value as DataQualityStatus
              );
              onQualityStatusesChange(selected);
            }}
            className="filter-select"
          >
            {allQualityStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
