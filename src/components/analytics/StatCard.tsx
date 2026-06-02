import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  accent?: 'default' | 'success' | 'warning' | 'danger';
}

export function StatCard({ label, value, hint, icon, accent = 'default' }: Props) {
  return (
    <div className={`stat-card stat-${accent}`}>
      {icon && <div className="stat-icon">{icon}</div>}
      <div>
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}
