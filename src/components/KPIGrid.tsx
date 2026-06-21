import {
  Clock,
  Zap,
  Gauge,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { KPISummary } from '../types/shift';

interface KPIGridProps {
  kpis: KPISummary;
}

export default function KPIGrid({ kpis }: KPIGridProps) {
  const cards = [
    {
      id: 'total-hours',
      label: 'Total Shift Hours',
      value: `${kpis.totalHours}h`,
      subtitle: `${kpis.validRecords} valid records`,
      icon: Clock,
      color: 'var(--kpi-blue)',
      bg: 'var(--kpi-blue-bg)',
    },
    {
      id: 'productive-hours',
      label: 'Productive Hours',
      value: `${kpis.productiveHours}h`,
      subtitle: 'Excl. Breakdown & Unknown Failure',
      icon: TrendingUp,
      color: 'var(--kpi-green)',
      bg: 'var(--kpi-green-bg)',
    },
    {
      id: 'efficiency',
      label: 'Operational Efficiency',
      value: `${kpis.efficiencyScore}%`,
      subtitle: kpis.efficiencyScore >= 80 ? 'Above target' : 'Below 80% target',
      icon: Gauge,
      color: kpis.efficiencyScore >= 80 ? 'var(--kpi-green)' : 'var(--kpi-red)',
      bg: kpis.efficiencyScore >= 80 ? 'var(--kpi-green-bg)' : 'var(--kpi-red-bg)',
    },
    {
      id: 'breakdown-hours',
      label: 'Breakdown Hours',
      value: `${kpis.breakdownHours}h`,
      subtitle: `${kpis.unknownFailureHours}h unknown failures`,
      icon: Zap,
      color: 'var(--kpi-red)',
      bg: 'var(--kpi-red-bg)',
    },
    {
      id: 'invalid-records',
      label: 'Data Quality Issues',
      value: `${kpis.invalidRecords}`,
      subtitle: `of ${kpis.totalRecords} total records`,
      icon: ShieldAlert,
      color: kpis.invalidRecords > 0 ? 'var(--kpi-amber)' : 'var(--kpi-green)',
      bg: kpis.invalidRecords > 0 ? 'var(--kpi-amber-bg)' : 'var(--kpi-green-bg)',
    },
    {
      id: 'breakdown-streak',
      label: 'Longest Breakdown Streak',
      value: `${kpis.longestBreakdownStreak} days`,
      subtitle: kpis.longestBreakdownStreak >= 2
        ? 'Recurring pattern detected'
        : 'No significant streaks',
      icon: AlertTriangle,
      color: kpis.longestBreakdownStreak >= 2 ? 'var(--kpi-red)' : 'var(--kpi-green)',
      bg: kpis.longestBreakdownStreak >= 2 ? 'var(--kpi-red-bg)' : 'var(--kpi-green-bg)',
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((card) => (
        <div key={card.id} className="kpi-card" id={card.id}>
          <div className="kpi-card-header">
            <span className="kpi-label">{card.label}</span>
            <div
              className="kpi-icon"
              style={{ color: card.color, backgroundColor: card.bg }}
            >
              <card.icon size={18} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: card.color }}>
            {card.value}
          </div>
          <div className="kpi-subtitle">{card.subtitle}</div>
        </div>
      ))}
    </div>
  );
}
