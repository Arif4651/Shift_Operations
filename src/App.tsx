import { useShiftData } from './hooks/useShiftData';
import DashboardHeader from './components/DashboardHeader';
import FilterPanel from './components/FilterPanel';
import KPIGrid from './components/KPIGrid';
import ShiftTimelineChart from './components/ShiftTimelineChart';
import ReasonDistributionChart from './components/ReasonDistributionChart';
import DailyHoursChart from './components/DailyHoursChart';
import BreakdownStreakCard from './components/BreakdownStreakCard';
import InsightsPanel from './components/InsightsPanel';
import DataQualityPanel from './components/DataQualityPanel';
import { Loader2 } from 'lucide-react';
import './index.css';

export default function App() {
  const {
    allRecords,
    filteredRecords,
    loading,
    error,
    kpis,
    reasonAggregates,
    dailyAggregates,
    breakdownStreaks,
    insights,
    filters,
    allReasons,
    allQualityStatuses,
    updateDateRange,
    updateReasons,
    updateQualityStatuses,
    toggleIncludeInvalid,
    resetFilters,
  } = useShiftData();

  if (loading) {
    return (
      <div className="loading-screen">
        <Loader2 className="spinner" size={48} />
        <p>Loading shift data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <h2>Error Loading Data</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="app">
      <DashboardHeader />

      <main className="dashboard-main">
        {/* Filters */}
        <FilterPanel
          filters={filters}
          allReasons={allReasons}
          allQualityStatuses={allQualityStatuses}
          onDateRangeChange={updateDateRange}
          onReasonsChange={updateReasons}
          onQualityStatusesChange={updateQualityStatuses}
          onToggleInvalid={toggleIncludeInvalid}
          onReset={resetFilters}
          totalRecords={allRecords.length}
          filteredCount={filteredRecords.length}
        />

        {/* KPI Cards */}
        <KPIGrid kpis={kpis} />

        {/* Shift Timeline Chart (full width) */}
        <ShiftTimelineChart records={filteredRecords} />

        {/* Distribution Charts */}
        <div className="charts-row">
          <ReasonDistributionChart data={reasonAggregates} />
          <BreakdownStreakCard streaks={breakdownStreaks} />
        </div>

        {/* Daily Activity Chart (full width) */}
        <DailyHoursChart data={dailyAggregates} />

        {/* Insights */}
        <InsightsPanel insights={insights} />

        {/* Data Quality */}
        <DataQualityPanel records={filteredRecords} />
      </main>

      <footer className="dashboard-footer">
        <p>
          Shift Operations Analytics Dashboard · Data-driven insights for operational excellence
        </p>
        <p className="footer-note">
          Built with React + TypeScript · Recharts · date-fns · PapaParse
        </p>
      </footer>
    </div>
  );
}
