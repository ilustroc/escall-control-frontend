import { useId } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

export interface BarChartDatum {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
}

const fmtInt = (val: number) =>
  Number.isFinite(val) ? val.toLocaleString('es-PE') : '0';

export function SimpleBarChart({
  title,
  data,
  unit = '',
  ariaDescription,
  emptyMessage = 'Sin registros para los filtros seleccionados.',
}: {
  title: string;
  data: BarChartDatum[];
  unit?: string;
  ariaDescription: string;
  emptyMessage?: string;
}) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const totalSum = data.reduce((acc, d) => acc + d.value, 0);

  return (
    <figure className="chart-card" aria-label={title}>
      <figcaption className="chart-card-header">
        <strong>{title}</strong>
        {data.length > 0 && (
          <span className="chart-total-pill">
            {fmtInt(totalSum)}
            {unit}
          </span>
        )}
      </figcaption>

      {data.length === 0 ? (
        <div className="chart-empty-state" role="status">
          <Icon name="barChart" width={20} height={20} />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <div className="bar-chart-rows" role="img" aria-label={ariaDescription}>
          {data.map((item) => {
            const pct = Math.max(3, Math.min(100, Math.round((item.value / maxVal) * 100)));
            return (
              <div key={item.label} className="bar-chart-row">
                <div className="bar-chart-label-row">
                  <span className="bar-chart-label" title={item.label}>
                    {item.label}
                  </span>
                  <strong className="bar-chart-val">
                    {fmtInt(item.value)}
                    {unit}
                  </strong>
                </div>
                <div className="bar-chart-track">
                  <div
                    className="bar-chart-fill"
                    style={{
                      width: `${pct}%`,
                      background: item.color || 'linear-gradient(90deg, #0035C8 0%, #2563EB 100%)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="sr-only">{ariaDescription}</p>
    </figure>
  );
}

export function SimpleLineChart({
  title,
  labels,
  values,
  ariaDescription,
  emptyMessage = 'Sin serie temporal disponible para el periodo seleccionado.',
}: {
  title: string;
  labels: string[];
  values: number[];
  ariaDescription: string;
  emptyMessage?: string;
}) {
  const gradientId = useId().replace(/:/g, '');
  const width = 460;
  const height = 175;
  const padX = 36;
  const padY = 22;
  const maxVal = Math.max(1, ...values);
  const totalSum = values.reduce((acc, v) => acc + v, 0);

  const labelStep = values.length > 7 ? Math.ceil(values.length / 6) : 1;

  const points = values.map((val, idx) => {
    const x =
      padX +
      (values.length <= 1
        ? (width - padX * 2) / 2
        : (idx / (values.length - 1)) * (width - padX * 2));
    const y = height - padY - (val / maxVal) * (height - padY * 2);
    return {
      x,
      y,
      val,
      label: labels[idx] ?? '',
      showLabel: idx % labelStep === 0 || idx === values.length - 1,
    };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${padX},${height - padY} ${polylinePoints} ${
    points[points.length - 1]?.x ?? padX
  },${height - padY}`;

  return (
    <figure className="chart-card" aria-label={title}>
      <figcaption className="chart-card-header">
        <strong>{title}</strong>
        {values.length > 0 && (
          <span className="chart-total-pill">{fmtInt(totalSum)}</span>
        )}
      </figcaption>

      {values.length === 0 ? (
        <div className="chart-empty-state" role="status">
          <Icon name="activity" width={20} height={20} />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <div className="svg-chart-wrap">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="line-chart-svg"
            role="img"
            aria-label={ariaDescription}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0035C8" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0035C8" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = height - padY - ratio * (height - padY * 2);
              return (
                <line
                  key={ratio}
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
              );
            })}

            <polygon points={areaPoints} fill={`url(#${gradientId})`} />
            <polyline
              fill="none"
              stroke="#0035C8"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />

            {points.map((p, idx) => (
              <g key={`${p.label}-${idx}`}>
                <circle cx={p.x} cy={p.y} r="4.2" fill="#FFFFFF" stroke="#0035C8" strokeWidth="2.2">
                  <title>{`${p.label}: ${fmtInt(p.val)}`}</title>
                </circle>
                {p.showLabel && (
                  <text
                    x={p.x}
                    y={height - 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="#475569"
                  >
                    {p.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      )}
      <p className="sr-only">{ariaDescription}</p>
    </figure>
  );
}

export function SimpleDistributionChart({
  title,
  items,
  ariaDescription,
  emptyMessage = 'Sin registros para calcular distribución.',
}: {
  title: string;
  items: { label: string; value: number; color: string }[];
  ariaDescription: string;
  emptyMessage?: string;
}) {
  const sum = items.reduce((acc, i) => acc + i.value, 0);
  const total = sum || 1;
  return (
    <figure className="chart-card" aria-label={title}>
      <figcaption className="chart-card-header">
        <strong>{title}</strong>
        {sum > 0 && <span className="chart-total-pill">{fmtInt(sum)}</span>}
      </figcaption>

      {items.length === 0 || sum === 0 ? (
        <div className="chart-empty-state" role="status">
          <Icon name="layers" width={20} height={20} />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <>
          <div className="stacked-bar" role="img" aria-label={ariaDescription}>
            {items.map((item) => {
              const pct = (item.value / total) * 100;
              return (
                <div
                  key={item.label}
                  className="stacked-bar-segment"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                  title={`${item.label}: ${fmtInt(item.value)} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          <ul className="distribution-legend">
            {items.map((item) => (
              <li key={item.label} className="distribution-legend-item">
                <span className="legend-dot" style={{ backgroundColor: item.color }} />
                <span className="legend-label">{item.label}</span>
                <strong className="legend-value">
                  {fmtInt(item.value)} ({Math.round((item.value / total) * 100)}%)
                </strong>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="sr-only">{ariaDescription}</p>
    </figure>
  );
}

export function MetricKpiCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'blue',
  badgeText,
}: {
  label: string;
  value: string | number;
  sublabel: string;
  icon: ReactNode;
  tone?: 'blue' | 'violet' | 'teal' | 'green' | 'amber' | 'red';
  badgeText?: string;
}) {
  return (
    <article className={`module-kpi-card module-kpi-card--${tone}`}>
      <div className="module-kpi-top">
        <span className="module-kpi-icon" aria-hidden="true">
          {icon}
        </span>
        {badgeText && <span className="module-kpi-badge">{badgeText}</span>}
      </div>
      <span className="module-kpi-label">{label}</span>
      <strong className="module-kpi-value">{value}</strong>
      <span className="module-kpi-sub">{sublabel}</span>
    </article>
  );
}
