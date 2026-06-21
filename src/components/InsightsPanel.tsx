import {
  Lightbulb,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Wrench,
  Calendar,
  BarChart3,
  Info,
} from 'lucide-react';
import type { Insight } from '../types/shift';

interface InsightsPanelProps {
  insights: Insight[];
}

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Wrench,
  Calendar,
  BarChart3,
  Info,
  Lightbulb,
};

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  if (insights.length === 0) {
    return (
      <div className="chart-card">
        <h3 className="chart-title">
          <Lightbulb size={20} />
          Operational Insights
        </h3>
        <div className="chart-empty">No insights generated from current data</div>
      </div>
    );
  }

  return (
    <div className="chart-card insights-card">
      <h3 className="chart-title">
        <Lightbulb size={20} style={{ color: '#f59e0b' }} />
        Actionable Operational Insights
      </h3>
      <p className="chart-description">
        Dynamically generated from the dataset — insights update when filters change.
      </p>

      <div className="insights-grid">
        {insights.map((insight) => {
          const IconComponent = ICON_MAP[insight.icon] || Info;
          return (
            <div
              key={insight.id}
              className={`insight-card insight-${insight.type}`}
              id={`insight-${insight.id}`}
            >
              <div className="insight-header">
                <div className="insight-icon-container">
                  <IconComponent size={20} />
                </div>
                <div className="insight-meta">
                  <h4 className="insight-title">{insight.title}</h4>
                  {insight.metric && (
                    <span className="insight-metric">{insight.metric}</span>
                  )}
                </div>
              </div>
              <p className="insight-message">{insight.message}</p>
            </div>
          );
        })}
      </div>

      <div className="insights-footer">
        <Info size={14} />
        <span>
          The Operational Efficiency Score follows the assignment formula: only Breakdown and
          Unknown Failure are classified as non-productive. In a real production environment,
          additional categories such as Power Failure, Machine Jam, and Material Shortage may
          also be considered non-productive.
        </span>
      </div>
    </div>
  );
}
