import { useState } from 'react';
import { Filter, RotateCcw, Eye, EyeOff, ChevronDown, Check } from 'lucide-react';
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

interface MultiSelectProps {
  id: string;
  label: string;
  options: string[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
}

function MultiSelect({
  id,
  label,
  options,
  selectedValues,
  onChange,
  placeholder = 'Select options...',
  className = '',
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (option: string) => {
    if (selectedValues.includes(option)) {
      onChange(selectedValues.filter((v) => v !== option));
    } else {
      onChange([...selectedValues, option]);
    }
  };

  const handleSelectAll = () => {
    onChange(options);
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const getButtonText = () => {
    if (selectedValues.length === 0) {
      return placeholder;
    }
    if (selectedValues.length === options.length) {
      return 'All Selected';
    }
    if (selectedValues.length <= 2) {
      return selectedValues.join(', ');
    }
    return `${selectedValues.length} selected`;
  };

  return (
    <div className={`filter-group multiselect-container ${className}`}>
      <label htmlFor={id}>{label}</label>
      <button
        id={id}
        type="button"
        className="filter-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={`trigger-text ${selectedValues.length === 0 ? 'placeholder' : ''}`}>
          {getButtonText()}
        </span>
        <ChevronDown size={16} className={`chevron-icon ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="multiselect-backdrop" onClick={() => setIsOpen(false)} />
          <div className="multiselect-dropdown" role="listbox">
            <div className="multiselect-actions">
              <button type="button" className="multiselect-action-btn" onClick={handleSelectAll}>
                Select All
              </button>
              <button type="button" className="multiselect-action-btn" onClick={handleClearAll}>
                Clear
              </button>
            </div>
            <div className="multiselect-options-list">
              {options.map((option) => {
                const isSelected = selectedValues.includes(option);
                return (
                  <div
                    key={option}
                    role="option"
                    aria-selected={isSelected}
                    className={`multiselect-option ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleOption(option)}
                  >
                    <div className="multiselect-checkbox">
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                    <span className="option-label">{option}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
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
        <MultiSelect
          id="filter-reasons"
          label="Activity Reason"
          options={allReasons}
          selectedValues={filters.reasons}
          onChange={onReasonsChange}
          placeholder="All Reasons"
          className="filter-group-wide"
        />
        <MultiSelect
          id="filter-quality"
          label="Data Quality"
          options={allQualityStatuses}
          selectedValues={filters.qualityStatuses}
          onChange={(statuses) => onQualityStatusesChange(statuses as DataQualityStatus[])}
          placeholder="All Quality Statuses"
        />
      </div>
    </div>
  );
}

