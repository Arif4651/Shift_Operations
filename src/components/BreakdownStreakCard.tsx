import { AlertTriangle, Calendar, Clock, Flame } from 'lucide-react';
import type { BreakdownStreak } from '../types/shift';
import { formatUTCMonthDay, formatUTCMonthDayYear, parseUTCDate } from '../utils/dateUtils';

interface BreakdownStreakCardProps {
  streaks: BreakdownStreak[];
}

export default function BreakdownStreakCard({ streaks }: BreakdownStreakCardProps) {
  if (streaks.length === 0) {
    return (
      <div className="chart-card streak-card">
        <h3 className="chart-title">
          <Flame size={20} style={{ color: 'var(--kpi-green)' }} />
          Breakdown Streak Analysis
        </h3>
        <div className="streak-status streak-status-ok">
          <AlertTriangle size={24} />
          <p>No meaningful breakdown streaks detected.</p>
          <span className="streak-note">
            A streak requires breakdowns on 2+ consecutive calendar days.
          </span>
        </div>
      </div>
    );
  }

  const longest = streaks[0];

  return (
    <div className="chart-card streak-card">
      <h3 className="chart-title">
        <Flame size={20} style={{ color: 'var(--kpi-red)' }} />
        Breakdown Streak Analysis
      </h3>

      {/* Alert banner for longest streak */}
      <div className="streak-alert">
        <div className="streak-alert-header">
          <AlertTriangle size={20} />
          <span>Breakdown Streak Alert</span>
        </div>
        <div className="streak-stats">
          <div className="streak-stat">
            <Calendar size={16} />
            <div>
              <span className="streak-stat-value">{longest.days} consecutive days</span>
              <span className="streak-stat-label">
                {formatUTCMonthDay(parseUTCDate(longest.startDate))} –{' '}
                {formatUTCMonthDayYear(parseUTCDate(longest.endDate))}
              </span>
            </div>
          </div>
          <div className="streak-stat">
            <Clock size={16} />
            <div>
              <span className="streak-stat-value">{longest.totalBreakdownHours}h</span>
              <span className="streak-stat-label">Total breakdown hours</span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline visualization */}
      <div className="streak-timeline">
        <p className="streak-timeline-label">Streak Timeline</p>
        <div className="streak-days">
          {longest.dates.map((date, i) => (
            <div key={date} className="streak-day">
              <div className="streak-day-dot" />
              {i < longest.dates.length - 1 && <div className="streak-day-line" />}
              <span className="streak-day-date">{formatUTCMonthDay(parseUTCDate(date))}</span>
            </div>
          ))}
        </div>
      </div>

      {/* All streaks */}
      {streaks.length > 1 && (
        <div className="streak-all">
          <p className="streak-all-title">All Detected Streaks ({streaks.length})</p>
          {streaks.map((streak, i) => (
            <div key={i} className="streak-item">
              <span className="streak-item-dates">
                {formatUTCMonthDay(parseUTCDate(streak.startDate))} –{' '}
                {formatUTCMonthDay(parseUTCDate(streak.endDate))}
              </span>
              <span className="streak-item-days">{streak.days} days</span>
              <span className="streak-item-hours">{streak.totalBreakdownHours}h</span>
            </div>
          ))}
        </div>
      )}

      <p className="streak-definition">
        <strong>Definition:</strong> A breakdown streak is identified when Breakdown activity
        occurs on 2 or more consecutive calendar days, indicating a recurring operational issue
        that warrants root-cause investigation.
      </p>
    </div>
  );
}
