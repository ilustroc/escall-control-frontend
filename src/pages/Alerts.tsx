import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { useFilters } from '../context/FilterContext';
import { OperationalAlert, AlertSeverity, AlertCategory } from '../types';
import { isApiEnabled, alertsApi } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPEN } from '../services/metrics';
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
  const { role, currentUser } = useAuth();
  const { filters } = useFilters();
  const isAsesor = role === 'asesor';

  const [acknowledgedMap, setAcknowledgedMap] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('escall_acknowledged_alerts');
    return saved ? JSON.parse(saved) : {};
  });

  const [alerts, setAlerts] = useState(() => storage.getAlerts());
  const [severityFilter, setSeverityFilter] = useState<'todas' | AlertSeverity>('todas');

  useEffect(() => {
    if (isApiEnabled()) {
      alertsApi.getAlerts().then(res => {
        if (res && res.length > 0) {
          const mapped: OperationalAlert[] = res.map((a: any) => ({
            id: a.id,
            title: a.title,
            description: a.description,
            severity: a.severity === 'danger' ? 'critica' : (a.severity === 'warning' ? 'advertencia' : 'informativa'),
            category: a.category || 'general',
            count: a.count,
            details: 'Supervisión en tiempo real',
            criteria: a.description,
            createdAt: a.createdAt?.slice(0, 16).replace('T', ' ') || '2026-11-02 09:00',
            targetRoute: a.targetRoute || '/dashboard',
            isAcknowledged: a.isAcknowledged,
          }));
          setAlerts(mapped);
        }
      }).catch(console.warn);
    }
  }, []);

  const myAdvisorId = currentUser?.advisorId || 'adv-01';

  // GeneraciÃ³n dinÃ¡mica de alertas personales para el rol Asesor
  const asesorAlerts = useMemo<OperationalAlert[]>(() => {
    if (!isAsesor) return [];

    const customers = storage.getCustomers().filter(c => {
      if (filters.period !== 'todos' && c.period !== filters.period) return false;
      return c.assignedAdvisorId === myAdvisorId;
    });

    const interactions = storage.getInteractions().filter(i => {
      if (filters.period !== 'todos' && i.period !== filters.period) return false;
      return i.advisorId === myAdvisorId;
    });

    const promises = storage.getPromises().filter(p => {
      if (filters.period !== 'todos' && p.period !== filters.period) return false;
      return p.advisorId === myAdvisorId;
    });

    const managedIds = new Set(interactions.map(i => i.customerId));
    const unmanagedCustomers = customers.filter(c => !managedIds.has(c.id));
    const dueSoonPromises = promises.filter(p => p.status === 'vence_hoy');
    const overduePromises = promises.filter(p => p.status === 'vencida' || p.status === 'incumplida');

    const result: OperationalAlert[] = [];

    // 1. Clientes pendientes de gestiÃ³n
    if (unmanagedCustomers.length > 0) {
      result.push({
        id: 'alt-asesor-sin-gestion',
        title: `${unmanagedCustomers.length} Clientes Pendientes de GestiÃ³n en tu Cartera`,
        description: `Tienes ${unmanagedCustomers.length} clientes asignados sin ningÃºn intento de contacto registrado en el periodo actual. Prioriza su gestiÃ³n telefÃ³nica.`,
        category: 'sin_gestion',
        severity: 'critica',
        count: unmanagedCustomers.length,
        details: 'Cartera asignada individual',
        criteria: 'Clientes asignados al asesor sin gestiones registradas en el periodo actual.',
        createdAt: '2026-11-02 08:30',
        targetRoute: '/clientes',
        targetParams: { filter: 'sin_gestion' },
        isAcknowledged: !!acknowledgedMap['alt-asesor-sin-gestion'],
      });
    }

    // 2. Promesas prÃ³ximas a vencer
    if (dueSoonPromises.length > 0) {
      const amountDueSoon = dueSoonPromises.reduce((acc, p) => acc + p.amount, 0);
      result.push({
        id: 'alt-asesor-pdp-vence-hoy',
        title: `${dueSoonPromises.length} Promesas de Pago PrÃ³ximas a Vencer`,
        description: `Tienes ${dueSoonPromises.length} compromisos de pago con vencimiento pactado para el dÃ­a de hoy. Verifica la confirmaciÃ³n del abono o realiza llamada de seguimiento.`,
        category: 'pdp_por_vencer',
        severity: 'advertencia',
        count: dueSoonPromises.length,
        details: `Monto en compromiso: ${formatPEN(amountDueSoon)}`,
        criteria: 'Fecha pactada igual a la fecha actual y estado pendiente de conciliaciÃ³n.',
        createdAt: '2026-11-02 08:30',
        targetRoute: '/promesas',
        targetParams: { tab: 'vence_hoy' },
        isAcknowledged: !!acknowledgedMap['alt-asesor-pdp-vence-hoy'],
      });
    }

    // 3. Promesas vencidas sin pago asociado
    if (overduePromises.length > 0) {
      const amountOverdue = overduePromises.reduce((acc, p) => acc + p.amount, 0);
      result.push({
        id: 'alt-asesor-pdp-vencida',
        title: `${overduePromises.length} Promesas Vencidas Sin ConfirmaciÃ³n de Abono`,
        description: `Tienes ${overduePromises.length} compromisos cuya fecha lÃ­mite venciÃ³ sin registro de pago conciliado. Requiere retomar contacto con el cliente para renegociaciÃ³n.`,
        category: 'pdp_vencida',
        severity: 'advertencia',
        count: overduePromises.length,
        details: `Monto vencido en riesgo: ${formatPEN(amountOverdue)}`,
        criteria: 'Fecha pactada superada y estatus no cumplido.',
        createdAt: '2026-11-02 08:30',
        targetRoute: '/promesas',
        targetParams: { tab: 'vencida' },
        isAcknowledged: !!acknowledgedMap['alt-asesor-pdp-vencida'],
      });
    }

    return result;
  }, [isAsesor, myAdvisorId, filters.period, acknowledgedMap]);

  // Lista efectiva segÃºn rol
  const effectiveAlerts = isAsesor ? asesorAlerts : alerts;

  const filteredAlerts = effectiveAlerts.filter(a => {
    if (severityFilter !== 'todas' && a.severity !== severityFilter) return false;
    return true;
  });

  const handleAcknowledge = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isApiEnabled()) {
      alertsApi.acknowledgeAlert(id).catch(console.warn);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, isAcknowledged: true } : a));
    } else if (isAsesor) {
      const nextMap = { ...acknowledgedMap, [id]: true };
      setAcknowledgedMap(nextMap);
      localStorage.setItem('escall_acknowledged_alerts', JSON.stringify(nextMap));
    } else {
      storage.acknowledgeAlert(id);
      setAlerts(storage.getAlerts());
    }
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
        return <Badge variant="danger">CrÃ­tica</Badge>;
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
              {isAsesor ? 'Mis alertas' : 'Alertas'}
            </h1>
            <Badge variant="warning">
              {effectiveAlerts.filter(a => !a.isAcknowledged).length} activas
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? 'Seguimiento de clientes pendientes y promesas por vencer'
              : 'DetecciÃ³n de desviaciones operativas y compromisos por vencer'}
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
                  ? 'bg-[#0035C8] text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sev === 'todas' ? 'Todas' : sev.charAt(0).toUpperCase() + sev.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Notice */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2.5 text-xs text-slate-600">
        <Info className="w-4 h-4 text-[#0035C8] shrink-0" />
        <span>
          {isAsesor
            ? 'Alertas generadas automÃ¡ticamente sobre tu cartera asignada.'
            : 'Alertas calculadas automÃ¡ticamente sobre el corte operativo actual.'}
        </span>
      </div>

      {/* Alerts Grid */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <EmptyState
            title="Sin alertas activas"
            description={
              isAsesor
                ? 'No tienes alertas pendientes en tu cartera para la severidad seleccionada. Â¡Excelente gestiÃ³n!'
                : 'No se detectaron desviaciones para la severidad seleccionada.'
            }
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
                        <span className="font-semibold text-slate-700">Criterio de activaciÃ³n:</span>{' '}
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
                        <span>Marcar como leÃ­da</span>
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
