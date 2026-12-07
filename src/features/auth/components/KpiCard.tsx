import { Icon } from '../../../components/Icon';
import type { IconName } from '../../../components/Icon';

export interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  trend: string;
  trendTone: 'positive' | 'neutral';
  icon: IconName;
  accent: 'blue' | 'sky' | 'violet';
}

export function KpiCard({
  label,
  value,
  unit,
  trend,
  trendTone,
  icon,
  accent,
}: KpiCardProps) {
  return (
    <article className={`kpi-card kpi-card--${accent}`}>
      <div className="kpi-card-top">
        <span className={`kpi-icon kpi-icon--${accent}`} aria-hidden="true">
          <Icon name={icon} width={16} height={16} />
        </span>
        <span className="kpi-label">{label}</span>
      </div>

      <div className="kpi-value-row">
        <strong className="kpi-value">
          {value}
          {unit && <span className="kpi-unit">{unit}</span>}
        </strong>
      </div>

      <div className={`kpi-trend kpi-trend--${trendTone}`}>
        {trendTone === 'positive' && (
          <Icon name="trendingUp" width={13} height={13} />
        )}
        <span>{trend}</span>
      </div>
    </article>
  );
}
