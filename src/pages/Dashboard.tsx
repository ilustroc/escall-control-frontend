import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { calculateMetrics, formatPEN, formatPercent } from '../services/metrics';
import { isApiEnabled, dashboardApi, DashboardApiResponse } from '../services/api';
import { FilterBar } from '../components/ui/FilterBar';
import { KpiCard } from '../components/ui/KpiCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Users,
  UserCheck,
  UserX,
  Target,
  PhoneCall,
  Activity,
  CalendarClock,
  ArrowRight,
  TrendingUp,
  CreditCard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-slate-200/90 rounded-lg shadow-lg p-2.5 text-xs min-w-[160px] pointer-events-none z-50">
      {label && (
        <div className="font-bold text-slate-800 mb-1.5 pb-1 border-b border-slate-100 flex items-center justify-between">
          <span>{label}</span>
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry: any, index: number) => {
          let name = entry.name;
          if (entry.dataKey === 'gestiones') name = 'Total Gestiones';
          else if (entry.dataKey === 'contactoDirecto') name = 'Contacto Directo (CD)';
          else if (entry.dataKey === 'asignados') name = 'Clientes Asignados';
          else if (entry.dataKey === 'gestionados') name = 'Clientes Gestionados';
          else if (entry.dataKey === 'promesas') name = 'Promesas (PDP)';

          const color = entry.color || entry.fill || entry.stroke || '#0035C8';

          return (
            <div key={`tip-${index}`} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: color }} />
                <span className="text-slate-600 font-medium truncate">{name}:</span>
              </div>
              <span className="font-bold text-slate-900 shrink-0">{entry.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { filters } = useFilters();
  const { role, currentUser } = useAuth();

  const isAsesor = role === 'asesor';

  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();
  const promises = storage.getPromises();
  const payments = storage.getPayments();
  const advisors = storage.getAdvisors();

  // Los asesores pueden consultar las carteras autorizadas libremente
  const effectiveFilters = filters;

  const currentAdvisor = useMemo(() => {
    if (isAsesor && currentUser?.advisorId) {
      return advisors.find(a => a.id === currentUser.advisorId) || null;
    }
    return null;
  }, [isAsesor, currentUser?.advisorId, advisors]);

  const [apiKpis, setApiKpis] = useState<DashboardApiResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isApiEnabled()) {
      setLoading(true);
      dashboardApi.getKpis({
        period: effectiveFilters.period,
        portfolioId: effectiveFilters.portfolioId,
        advisorId: effectiveFilters.advisorId,
        from: effectiveFilters.dateRange.startDate || undefined,
        to: effectiveFilters.dateRange.endDate || undefined,
      })
        .then(res => setApiKpis(res))
        .catch(err => {
          console.warn('API Dashboard fallback a storage local:', err);
          setApiKpis(null);
        })
        .finally(() => setLoading(false));
    } else {
      setApiKpis(null);
    }
  }, [effectiveFilters]);

  const metrics = useMemo(() => {
    if (apiKpis) {
      return {
        totalAssignedCustomers: apiKpis.totalAssignedCustomers,
        totalAssignedAccounts: apiKpis.totalAssignedAccounts,
        totalDebtAssigned: apiKpis.totalDebtAssigned,
        managedCustomers: apiKpis.managedCustomers,
        unmanagedCustomers: apiKpis.unmanagedCustomers,
        totalInteractions: apiKpis.totalInteractions,
        coveragePercent: apiKpis.coveragePercent,
        intensity: apiKpis.intensity,
        contactabilityPercent: apiKpis.contactabilityPercent,
        cdCount: apiKpis.cdCount,
        ciCount: apiKpis.ciCount,
        ncCount: apiKpis.ncCount,
        cdPercent: apiKpis.cdPercent,
        ciPercent: apiKpis.ciPercent,
        ncPercent: apiKpis.ncPercent,
        pdpCount: apiKpis.pdpCount,
        pdpTotalAmount: apiKpis.pdpTotalAmount,
        pdpCompliedCount: apiKpis.pdpCompliedCount,
        pdpComplianceRate: apiKpis.pdpComplianceRate,
        customersWithPayment: apiKpis.customersWithPayment,
        totalPaidAmount: apiKpis.totalPaidAmount,
      };
    }
    return calculateMetrics(customers, interactions, promises, payments, effectiveFilters);
  }, [apiKpis, customers, interactions, promises, payments, effectiveFilters]);

  // Gráfico de Contacto (CD, CI, NC)
  const contactDonutData = useMemo(() => {
    return [
      { name: 'Contacto Directo (CD)', value: metrics.cdCount, color: '#0035C8' },
      { name: 'Contacto Indirecto (CI)', value: metrics.ciCount, color: '#F59E0B' },
      { name: 'No Contacto (NC)', value: metrics.ncCount, color: '#94A3B8' },
    ];
  }, [metrics]);

  // Gráfico de Gestiones por Tramo Horario (8:00 a 18:00)
  const hourlyData = useMemo(() => {
    if (apiKpis?.hourlyEvolution && apiKpis.hourlyEvolution.length > 0) {
      return apiKpis.hourlyEvolution;
    }
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
    const map = new Map<string, { total: number; cd: number }>();
    hours.forEach(h => map.set(h, { total: 0, cd: 0 }));

    interactions.forEach(i => {
      if (effectiveFilters.period !== 'todos' && i.period !== effectiveFilters.period) return;
      if (effectiveFilters.portfolioId !== 'todos' && i.portfolioId !== effectiveFilters.portfolioId) return;
      if (effectiveFilters.advisorId !== 'todos' && i.advisorId !== effectiveFilters.advisorId) return;

      const hourStr = `${i.dateTime.slice(11, 13)}:00`;
      if (map.has(hourStr)) {
        const item = map.get(hourStr)!;
        item.total += 1;
        if (i.contactType === 'CD') item.cd += 1;
      }
    });

    return hours.map(h => ({
      hora: h,
      gestiones: map.get(h)?.total || 0,
      contactoDirecto: map.get(h)?.cd || 0,
    }));
  }, [apiKpis, interactions, effectiveFilters]);

  // Evolución diaria de productividad (específica para el rol asesor)
  const dailyProductivityData = useMemo(() => {
    if (apiKpis?.dailyEvolution && apiKpis.dailyEvolution.length > 0) {
      return apiKpis.dailyEvolution;
    }
    const days = [
      { date: '2026-11-01', label: '01 Nov' },
      { date: '2026-11-02', label: '02 Nov' },
    ];

    return days.map(d => {
      const dayInts = interactions.filter(i => {
        if (effectiveFilters.period !== 'todos' && i.period !== effectiveFilters.period) return false;
        if (effectiveFilters.portfolioId !== 'todos' && i.portfolioId !== effectiveFilters.portfolioId) return false;
        if (effectiveFilters.advisorId !== 'todos' && i.advisorId !== effectiveFilters.advisorId) return false;
        return i.dateTime.startsWith(d.date);
      });

      const dayProms = promises.filter(p => {
        if (effectiveFilters.period !== 'todos' && p.period !== effectiveFilters.period) return false;
        if (effectiveFilters.portfolioId !== 'todos' && p.portfolioId !== effectiveFilters.portfolioId) return false;
        if (effectiveFilters.advisorId !== 'todos' && p.advisorId !== effectiveFilters.advisorId) return false;
        return p.creationDate === d.date;
      });

      const cdCount = dayInts.filter(i => i.contactType === 'CD').length;

      return {
        dia: d.label,
        gestiones: dayInts.length,
        contactoDirecto: cdCount,
        promesas: dayProms.length,
      };
    });
  }, [apiKpis, interactions, promises, effectiveFilters]);

  // Comparativo de Rendimiento por Cartera (para supervisor/analista/admin)
  const portfolioComparisonData = useMemo(() => {
    if (apiKpis?.portfolioComparison && apiKpis.portfolioComparison.length > 0) {
      return apiKpis.portfolioComparison;
    }
    const ports = storage.getPortfolios();
    return ports.map(p => {
      const pCusts = customers.filter(c => c.portfolioId === p.id && (effectiveFilters.period === 'todos' || c.period === effectiveFilters.period));
      const pInts = interactions.filter(i => i.portfolioId === p.id && (effectiveFilters.period === 'todos' || i.period === effectiveFilters.period));
      const pProms = promises.filter(pr => pr.portfolioId === p.id && (effectiveFilters.period === 'todos' || pr.period === effectiveFilters.period));
      
      const managedIds = new Set(pInts.map(i => i.customerId));
      const cov = pCusts.length > 0 ? (managedIds.size / pCusts.length) * 100 : 0;

      return {
        name: p.name,
        asignados: pCusts.length,
        gestionados: managedIds.size,
        promesas: pProms.length,
        cobertura: Number(cov.toFixed(1)),
      };
    });
  }, [apiKpis, customers, interactions, promises, effectiveFilters]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isAsesor ? 'Mi Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? `${currentAdvisor?.name || currentUser?.name} · Cartera personal`
              : 'Control operativo de cobranzas'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAsesor ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/clientes')}
                leftIcon={<UserCheck className="w-3.5 h-3.5" />}
              >
                Mis Clientes
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/gestiones')}
                leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
              >
                Mis Gestiones
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/reportes')}
                leftIcon={<TrendingUp className="w-3.5 h-3.5" />}
              >
                Reportes
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/monitor')}
                leftIcon={<Activity className="w-3.5 h-3.5" />}
              >
                Monitor
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Persistent Filter Bar */}
      <FilterBar />

      {/* Top Priority Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Clientes Asignados */}
        <KpiCard
          title={isAsesor ? "Mis Clientes" : "Clientes Asignados"}
          value={metrics.totalAssignedCustomers.toLocaleString()}
          subtitle={`${metrics.totalAssignedAccounts} cuentas activas`}
          tooltipFormula={isAsesor ? "Clientes únicos asignados a tu cartera en el periodo." : "Conteo de clientes únicos con asignación vigente en el periodo filtrado."}
          icon={<Users className="w-5 h-5" />}
          accentColor="slate"
        />

        {/* KPI 2: Clientes Gestionados */}
        <KpiCard
          title={isAsesor ? "Gestionados" : "Gestionados"}
          value={metrics.managedCustomers.toLocaleString()}
          subtitle={`${metrics.totalInteractions} gestiones totales`}
          tooltipFormula="Clientes únicos asignados que registran al menos 1 gestión en el periodo."
          icon={<UserCheck className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* KPI 3: Clientes Sin Gestión / Pendientes de Gestión */}
        <KpiCard
          title={isAsesor ? "Pendientes" : "Sin gestión"}
          value={metrics.unmanagedCustomers.toLocaleString()}
          subtitle={isAsesor ? "Por contactar en el periodo" : "Cartera pendiente de contacto"}
          tooltipFormula="clientes_unicos_asignados – clientes_unicos_gestionados en el periodo."
          icon={<UserX className="w-5 h-5" />}
          badge={{ text: 'Pendiente', variant: metrics.unmanagedCustomers > 0 ? 'danger' : 'success' }}
          accentColor="rose"
          onClick={() => navigate('/clientes?filter=sin_gestion')}
        />

        {/* KPI 4: Cobertura Operativa */}
        <KpiCard
          title="Cobertura"
          value={formatPercent(metrics.coveragePercent)}
          subtitle={isAsesor ? "Meta: 85.0%" : "Meta operativa: 85.0%"}
          tooltipFormula="(clientes_unicos_gestionados / clientes_unicos_asignados) × 100"
          icon={<Target className="w-5 h-5" />}
          badge={{
            text: metrics.coveragePercent >= 85 ? 'En Meta' : 'Bajo Meta',
            variant: metrics.coveragePercent >= 85 ? 'success' : 'warning',
          }}
          accentColor={metrics.coveragePercent >= 85 ? 'emerald' : 'amber'}
        />
      </div>

      {/* Second Row of KPIs: Eficiencia y Compromisos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Intensidad */}
        <KpiCard
          title="Intensidad"
          value={metrics.intensity.toFixed(2)}
          subtitle="Gestiones por cliente"
          tooltipFormula="total_gestiones / clientes_unicos_gestionados"
          icon={<Activity className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* Contactabilidad Total */}
        <KpiCard
          title="Contactabilidad"
          value={formatPercent(metrics.contactabilityPercent)}
          subtitle={`CD: ${metrics.cdPercent}% · CI: ${metrics.ciPercent}%`}
          tooltipFormula="((registros_CD + registros_CI) / (CD + CI + NC)) × 100"
          icon={<PhoneCall className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* Promesas de Pago (PDP) */}
        <KpiCard
          title={isAsesor ? "Mis Promesas (PDP)" : "Promesas (PDP)"}
          value={metrics.pdpCount.toString()}
          subtitle={`Monto: ${formatPEN(metrics.pdpTotalAmount)}`}
          tooltipFormula="Compromisos de pago pactados (CD+) en el periodo seleccionado."
          icon={<CalendarClock className="w-5 h-5" />}
          accentColor="emerald"
          onClick={() => navigate('/promesas')}
        />

        {/* Pagos de Cartera o Cumplimiento */}
        {isAsesor ? (
          <KpiCard
            title="Pagos en Cartera"
            value={formatPEN(metrics.totalPaidAmount)}
            subtitle={`${metrics.customersWithPayment} clientes con pago`}
            tooltipFormula="Suma total de abonos bancarios en tu cartera."
            icon={<CreditCard className="w-5 h-5" />}
            accentColor="emerald"
          />
        ) : (
          <KpiCard
            title="Cumplimiento PDP"
            value={formatPercent(metrics.pdpComplianceRate)}
            subtitle={`${metrics.pdpCompliedCount} compromisos pagados`}
            tooltipFormula="(PDP_cumplidas / PDP_exigibles) × 100"
            icon={<TrendingUp className="w-5 h-5" />}
            accentColor={metrics.pdpComplianceRate >= 60 ? 'emerald' : 'amber'}
            onClick={() => navigate('/promesas?tab=cumplida')}
          />
        )}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gestiones por Hora (Área) */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>
                  Contactabilidad horaria
                </CardTitle>
                <CardDescription>
                  Gestiones totales vs contactos directos (CD)
                </CardDescription>
              </div>
              {!isAsesor && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/monitor')}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  className="text-xs"
                >
                  Monitor
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorGestiones" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0035C8" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0035C8" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorCD" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10A66A" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#10A66A" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="hora" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area type="monotone" dataKey="gestiones" stroke="#0035C8" strokeWidth={2} fillOpacity={1} fill="url(#colorGestiones)" />
                    <Area type="monotone" dataKey="contactoDirecto" stroke="#10A66A" strokeWidth={2} fillOpacity={1} fill="url(#colorCD)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-3 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#0035C8] inline-block" />
                  <span>Gestiones totales</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                  <span>Contacto directo (CD)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Composición del Contacto (Donut) */}
        <div>
          <Card className="h-full flex flex-col justify-between">
            <CardHeader>
              <div>
                <CardTitle>Tipificación de contacto</CardTitle>
                <CardDescription>
                  Distribución CD / CI / NC
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={contactDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {contactDonutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomChartTooltip />} />
                    <Legend verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="w-full mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Contacto Directo (CD):</span>
                  <span className="font-semibold text-slate-900">{metrics.cdCount} ({metrics.cdPercent}%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Contacto Indirecto (CI):</span>
                  <span className="font-semibold text-slate-900">{metrics.ciCount} ({metrics.ciPercent}%)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">No Contacto (NC):</span>
                  <span className="font-semibold text-slate-900">{metrics.ncCount} ({metrics.ncPercent}%)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Chart: Evolución Diaria de Productividad para Asesor o Comparativa por Cartera para Supervisor/Admin */}
      {isAsesor ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Productividad diaria</CardTitle>
              <CardDescription>
                Gestiones, contactos directos y promesas por fecha
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/gestiones')}
              className="text-xs"
            >
              Mis Gestiones
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyProductivityData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="gestiones" name="Total Gestiones" fill="#0035C8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="contactoDirecto" name="Contactos Directos (CD)" fill="#10A66A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="promesas" name="Promesas de Pago (PDP)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Comparativo por cartera</CardTitle>
              <CardDescription>
                Asignados vs gestionados y promesas por cartera
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/asesores')}
              className="text-xs"
            >
              Detalle asesores
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={portfolioComparisonData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="asignados" name="Clientes Asignados" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gestionados" name="Clientes Gestionados" fill="#0035C8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="promesas" name="Promesas de Pago (PDP)" fill="#10A66A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
