import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { OperationalAlert, AlertSeverity, AlertCategory } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Bell,
  AlertCircle,
  AlertTriangle,
  Info,
  ArrowRight,
  CheckCircle2,
  Filter,
  Check,
} from 'lucide-react';

export const Alerts: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState(() => storage.getAlerts());
  const [severityFilter, setSeverityFilter] = useState<'todas' | AlertSeverity>('todas');

  const filteredAlerts = alerts.filter(a => {
    if (severityFilter !== 'todas' && a.severity !== severityFilter) return false;
    return true;
  });

  const handleAcknowledge = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    storage.acknowledgeAlert(id);
    setAlerts(storage.getAlerts());
  };

  const handleNavigateToTarget = (alert: OperationalAlert) => {
    let url = alert.targetRoute;
    if (alert.targetParams) {
      const params = new URLSearchParams(alert.targetParams).toString();
      url = `${url}?${params}`;
    }
    navigate(url);
  };

  const severityBadge = (sev: AlertSeverity) => {
    switch (sev) {
      case 'critica':
        return <Badge variant="danger">Crítica</Badge>;
      case 'advertencia':
        return <Badge variant="warning">Advertencia</Badge>;
      case 'informativa':
        return <Badge variant="info">Informativa</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Centro de Alertas Operativas
            </h1>
            <Badge variant="warning">
              {alerts.filter(a => !a.isAcknowledged).length} activas
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Detección automática de desviaciones, clientes desatendidos, promesas vencidas y calidad de carga
          </p>
        </div>

        {/* Severity Filter buttons */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
          {(['todas', 'critica', 'advertencia', 'informativa'] as const).map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                severityFilter === sev
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sev === 'todas' ? 'Todas' : sev.charAt(0).toUpperCase() + sev.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Explanatory note */}
      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">Criterio de Notificación:</span> Las alertas se generan al cruzar las asignaciones activas frente al registro de gestiones e ingesta de pagos. Haz clic en <strong>«Atender Alerta»</strong> para abrir directamente la vista con los filtros aplicados.
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <EmptyState
            title="Sin alertas en esta categoría"
            description="No se detectaron desviaciones para la severidad seleccionada."
            actionLabel="Ver Todas las Alertas"
            onAction={() => setSeverityFilter('todas')}
          />
        ) : (
          filteredAlerts.map(alert => (
            <Card
              key={alert.id}
              className={`transition-all hover:shadow-md cursor-pointer ${
                alert.severity === 'critica'
                  ? 'border-l-4 border-l-rose-500'
                  : alert.severity === 'advertencia'
                  ? 'border-l-4 border-l-amber-500'
                  : 'border-l-4 border-l-blue-500'
              } ${alert.isAcknowledged ? 'opacity-70 bg-slate-50/50' : 'bg-white'}`}
              onClick={() => handleNavigateToTarget(alert)}
            >
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {severityBadge(alert.severity)}
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        {alert.title}
                      </h3>
                      {alert.isAcknowledged && (
                        <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                          Reconocida
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {alert.description}
                    </p>

                    {/* Explanatory details box */}
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-slate-700">Criterio de activación:</span>{' '}
                        <span>{alert.criteria}</span>
                      </div>
                      <div className="text-slate-400 whitespace-nowrap">
                        Detectado: {alert.createdAt}
                      </div>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigateToTarget(alert);
                      }}
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                      className="text-xs whitespace-nowrap"
                    >
                      Atender Alerta
                    </Button>

                    {!alert.isAcknowledged ? (
                      <button
                        onClick={(e) => handleAcknowledge(alert.id, e)}
                        className="text-[11px] text-slate-500 hover:text-slate-800 underline font-medium flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Marcar como leída</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Atendida</span>
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
