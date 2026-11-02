import React from 'react';
import clsx from 'clsx';
import { Info, ArrowUpRight } from 'lucide-react';

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  tooltipFormula?: string;
  icon?: React.ReactNode;
  badge?: {
    text: string;
    variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  };
  onClick?: () => void;
  accentColor?: 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  tooltipFormula,
  icon,
  badge,
  onClick,
  accentColor = 'blue',
  className,
}) => {
  const isClickable = !!onClick;

  const accentBorders = {
    blue: 'hover:border-blue-300 focus-within:border-blue-400',
    emerald: 'hover:border-emerald-300 focus-within:border-emerald-400',
    amber: 'hover:border-amber-300 focus-within:border-amber-400',
    rose: 'hover:border-rose-300 focus-within:border-rose-400',
    slate: 'hover:border-slate-300 focus-within:border-slate-400',
  };

  const iconBackgrounds = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-100 text-slate-600',
  };

  return (
    <div
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={clsx(
        'group relative bg-white rounded-xl p-5 border border-slate-200/90 shadow-xs transition-all duration-200',
        isClickable && 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0',
        accentBorders[accentColor],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
            {title}
          </span>
          {tooltipFormula && (
            <div className="relative group/tooltip inline-block">
              <Info className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help" />
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 hidden group-hover/tooltip:block z-30 w-60 p-2 text-xs text-white bg-slate-900 rounded-md shadow-lg pointer-events-none text-center">
                <span className="font-semibold block mb-0.5 text-blue-300">Fórmula / Criterio:</span>
                {tooltipFormula}
              </div>
            </div>
          )}
        </div>

        {icon && (
          <div className={clsx('p-2 rounded-lg shrink-0', iconBackgrounds[accentColor])}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2 mt-1">
        <div className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
          {value}
        </div>
        {isClickable && (
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        )}
      </div>

      {(subtitle || badge) && (
        <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100">
          {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
          {badge && (
            <span
              className={clsx(
                'text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider',
                badge.variant === 'success' && 'bg-emerald-100 text-emerald-800',
                badge.variant === 'warning' && 'bg-amber-100 text-amber-800',
                badge.variant === 'danger' && 'bg-rose-100 text-rose-800',
                badge.variant === 'info' && 'bg-blue-100 text-blue-800',
                badge.variant === 'neutral' && 'bg-slate-100 text-slate-700'
              )}
            >
              {badge.text}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
