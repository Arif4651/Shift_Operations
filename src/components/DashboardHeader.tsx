import { Activity } from 'lucide-react';

export default function DashboardHeader() {
  return (
    <header className="dashboard-header">
      <div className="header-content">
        <div className="header-brand">
          <div className="header-icon-container">
            <Activity size={28} />
          </div>
          <div>
            <h1>Shift Operations Analytics</h1>
            <p className="header-subtitle">
              Real-time operational insights &amp; data quality monitoring
            </p>
          </div>
        </div>
        <div className="header-badge">
          <span className="badge-dot" />
          Live Dashboard
        </div>
      </div>
    </header>
  );
}
