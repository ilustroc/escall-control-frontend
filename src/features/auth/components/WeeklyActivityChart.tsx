import { useState } from 'react';

export interface DailyActivityPoint {
  dayShort: string;
  dayFull: string;
  value: number;
  highlight?: boolean;
}

const WEEKLY_DATA: DailyActivityPoint[] = [
  { dayShort: 'Lun', dayFull: 'Lunes', value: 520 },
  { dayShort: 'Mar', dayFull: 'Martes', value: 610 },
  { dayShort: 'Mié', dayFull: 'Miércoles', value: 570 },
  { dayShort: 'Jue', dayFull: 'Jueves', value: 710, highlight: true },
  { dayShort: 'Vie', dayFull: 'Viernes', value: 640 },
  { dayShort: 'Sáb', dayFull: 'Sábado', value: 400 },
];

const MAX_SCALE = 800;
const Y_TICKS = [800, 600, 400, 200, 0];

export function WeeklyActivityChart() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="weekly-chart" role="region" aria-labelledby="weekly-chart-title">
      <div className="weekly-chart-header">
        <div>
          <h3 id="weekly-chart-title" className="weekly-chart-title">
            Actividad semanal
          </h3>
          <p className="weekly-chart-subtitle">Gestiones registradas por día</p>
        </div>
        <div className="weekly-chart-legend" aria-hidden="true">
          <span className="legend-swatch" />
          <span>Gestiones</span>
        </div>
      </div>

      <div className="weekly-chart-canvas">
        <div className="chart-y-axis" aria-hidden="true">
          {Y_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="chart-plot-wrapper">
          <div className="chart-gridlines" aria-hidden="true">
            {Y_TICKS.map((tick) => (
              <span key={tick} className="chart-gridline" />
            ))}
          </div>

          <div className="chart-bars-row" role="list" aria-label="Valores diarios de actividad semanal">
            {WEEKLY_DATA.map((item, index) => {
              const heightPercent = Math.round((item.value / MAX_SCALE) * 100);
              const isActive = activeIndex === index;

              return (
                <div key={item.dayShort} className="chart-bar-col" role="listitem">
                  <button
                    type="button"
                    className={`chart-bar-trigger ${item.highlight ? 'chart-bar-trigger--peak' : ''} ${isActive ? 'is-active' : ''}`}
                    style={
                      {
                        '--bar-height': `${heightPercent}%`,
                        '--bar-delay': `${index * 75}ms`,
                      } as React.CSSProperties
                    }
                    aria-label={`${item.dayFull}: ${item.value} gestiones`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onFocus={() => setActiveIndex(index)}
                    onBlur={() => setActiveIndex(null)}
                  >
                    <span className="chart-tooltip" aria-hidden="true">
                      {item.value}
                    </span>
                    <span className="chart-bar-fill" aria-hidden="true" />
                  </button>
                  <span className="chart-day-label" aria-hidden="true">
                    {item.dayShort}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="sr-only">
        Resumen semanal ilustrativo: Lunes 520, Martes 610, Miércoles 570, Jueves 710,
        Viernes 640 y Sábado 400 gestiones.
      </p>
    </div>
  );
}
