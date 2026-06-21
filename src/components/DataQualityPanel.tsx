import { useMemo } from 'react';
import { ShieldCheck, AlertCircle, Info } from 'lucide-react';
import type { ShiftRecord } from '../types/shift';
import { QUALITY_STATUS_COLORS } from '../utils/categoryConfig';
import { getQualitySummary } from '../utils/dataValidator';

interface DataQualityPanelProps {
  records: ShiftRecord[];
}

export default function DataQualityPanel({ records }: DataQualityPanelProps) {
  const summary = useMemo(() => getQualitySummary(records), [records]);
  const invalidRecords = useMemo(
    () => records.filter((r) => !r.isValid || r.qualityStatus !== 'Valid'),
    [records]
  );

  const totalIssues = records.length - (summary['Valid'] || 0);
  const qualityScore = records.length > 0
    ? Math.round(((summary['Valid'] || 0) / records.length) * 100)
    : 100;

  return (
    <div className="chart-card quality-card">
      <h3 className="chart-title">
        <ShieldCheck size={20} style={{ color: qualityScore >= 80 ? 'var(--kpi-green)' : 'var(--kpi-amber)' }} />
        Data Quality Report
      </h3>

      {/* Quality score ring */}
      <div className="quality-overview">
        <div className="quality-ring-container">
          <svg viewBox="0 0 120 120" className="quality-ring">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke={qualityScore >= 80 ? 'var(--kpi-green)' : 'var(--kpi-amber)'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(qualityScore / 100) * 314} 314`}
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          </svg>
          <div className="quality-ring-label">
            <span className="quality-score">{qualityScore}%</span>
            <span className="quality-score-label">Data Quality</span>
          </div>
        </div>

        <div className="quality-summary">
          {Object.entries(summary)
            .filter(([, count]) => count > 0)
            .sort(([a], [b]) => {
              if (a === 'Valid') return -1;
              if (b === 'Valid') return 1;
              return 0;
            })
            .map(([status, count]) => (
              <div key={status} className="quality-status-row">
                <span
                  className="quality-dot"
                  style={{
                    backgroundColor: QUALITY_STATUS_COLORS[status] || '#94a3b8',
                  }}
                />
                <span className="quality-status-name">{status}</span>
                <span className="quality-status-count">{count}</span>
                <div className="quality-bar-container">
                  <div
                    className="quality-bar"
                    style={{
                      width: `${(count / records.length) * 100}%`,
                      backgroundColor: QUALITY_STATUS_COLORS[status] || '#94a3b8',
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Issue detail table */}
      {invalidRecords.length > 0 && (
        <div className="quality-details">
          <h4 className="quality-details-title">
            <AlertCircle size={16} />
            Flagged Records ({totalIssues})
          </h4>
          <div className="quality-table-wrapper">
            <table className="quality-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>Reported</th>
                  <th>Calculated</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invalidRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="quality-cell-id">{record.id}</td>
                    <td>{record.dayDate || '—'}</td>
                    <td>{record.reason}</td>
                    <td>{record.reportedHours}h</td>
                    <td>
                      {record.calculatedHours !== null
                        ? `${Math.round(record.calculatedHours * 10) / 10}h`
                        : '—'}
                    </td>
                    <td>
                      <span
                        className="quality-badge"
                        style={{
                          backgroundColor:
                            QUALITY_STATUS_COLORS[record.qualityStatus] + '22',
                          color: QUALITY_STATUS_COLORS[record.qualityStatus],
                          borderColor:
                            QUALITY_STATUS_COLORS[record.qualityStatus] + '44',
                        }}
                      >
                        {record.qualityStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="quality-footer">
        <Info size={14} />
        <span>
          Records with missing or invalid timestamps are excluded from time-based calculations.
          Duration mismatches use the calculated (timestamp-derived) duration instead of reported HOURS.
        </span>
      </div>
    </div>
  );
}
