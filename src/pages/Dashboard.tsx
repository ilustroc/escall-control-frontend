import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { calculateMetrics, formatPEN, formatPercent } from '../services/metrics';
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

  // En forzamiento de seguridad: si es asesor, solo consulta su propio advisorId
  const effectiveFilters = useMemo(() => {
    if (isAsesor && currentUser?.advisorId) {
      return { ...filters, advisorId: currentUser.advisorId };
    }
    return filters;
  }, [filters, isAsesor, currentUser?.advisorId]);

  const currentAdvisor = useMemo(() => {
    if (isAsesor && currentUser?.advisorId) {
      return advisors.find(a => a.id === currentUser.advisorId) || null;
    }
    return null;
  }, [isAsesor, currentUser?.advisorId, advisors]);

  const metrics = useMemo(() => {
    return calculateMetrics(customers, interactions, promises, payments, effectiveFilters);
  }, [customers, interactions, promises, payments, effectiveFilters]);

  // Gráfico de Contacto (CD, CI, NC)
  const contactDonutData = useMemo(() => {
    return [
      { name: 'Contacto Directo (CD)', value: metrics.cdCount, color: '#2563EB' },
      { name: 'Contacto Indirecto (CI)', value: metrics.ciCount, color: '#F59E0B' },
      { name: 'No Contacto (NC)', value: metrics.ncCount, color: '#94A3B8' },
    ];
  }, [metrics]);

  // Gráfico de Gestiones por Tramo Horario (8:00 a 18:00)
  const hourlyData = useMemo(() => {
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
  }, [interactions, effectiveFilters]);

  // Evolución diaria de productividad (específica para el rol asesor)
  const dailyProductivityData = useMemo(() => {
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
  }, [interactions, promises, effectiveFilters]);

  // Comparativo de Rendimiento por Cartera (para supervisor/analista/admin)
  const portfolioComparisonData = useMemo(() => {
    const ports = storage.getPortfolios();
    return ports.map(p => {
      const pCusts = customers.filter(c => c.portfolioId === p.id && (effectiveFilters.period === 'todos' || c.period === effectiveFilters.period));
      const pInts = interactions.filter(i => i.portfolioId === p.id && (effectiveFilters.period === 'todos' || i.period === effectiveFilters.period));
      const pProms = promises.filter(pr => pr.portfolioId === p.id && (effectiveFilters.period === 'todos' || pr.period === effectiveFilters.period));
      
      const managedIds = new Set(pInts.map(i => i.customerId));
      const cov = pCusts.length > 0 ? (managedIds.size / pCusts.length) * 100 : 0;

      return {
        name: p.code.replace('CART-', ''),
        asignados: pCusts.length,
        gestionados: managedIds.size,
        promesas: pProms.length,
        cobertura: Number(cov.toFixed(1)),
      };
    });
  }, [customers, interactions, promises, effectiveFilters]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isAsesor ? 'Mi Dashboard de Cobranzas' : 'Dashboard General de Cobranzas'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? `Productividad individual, contactabilidad y compromisos de pago · ${currentAdvisor?.name || currentUser?.name} (${currentAdvisor?.code || 'ASE-001'})`
              : 'Monitoreo en tiempo real de cobertura, contactabilidad y compromisos de pago'}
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
                Exportar Indicadores
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/monitor')}
                leftIcon={<Activity className="w-3.5 h-3.5" />}
              >
                Monitor en Vivo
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
          title={isAsesor ? "Mis Clientes Asignados" : "Clientes Asignados"}
          value={metrics.totalAssignedCustomers.toLocaleString()}
          subtitle={`${metrics.totalAssignedAccounts} cuentas activas en cartera`}
          tooltipFormula={isAsesor ? "Clientes únicos asignados a tu cartera en el periodo." : "Conteo de clientes únicos con asignación vigente en el periodo filtrado."}
          icon={<Users className="w-5 h-5" />}
          accentColor="slate"
        />

        {/* KPI 2: Clientes Gestionados */}
        <KpiCard
          title={isAsesor ? "Clientes Gestionados" : "Clientes Gestionados"}
          value={metrics.managedCustomers.toLocaleString()}
          subtitle={`${metrics.totalInteractions} gestiones acumuladas`}
          tooltipFormula="Clientes únicos asignados que registran al menos 1 gestión en el periodo."
          icon={<UserCheck className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* KPI 3: Clientes Sin Gestión / Pendientes de Gestión */}
        <KpiCard
          title={isAsesor ? "Clientes Pendientes de Gestión" : "Clientes Sin Gestión"}
          value={metrics.unmanagedCustomers.toLocaleString()}
          subtitle={isAsesor ? "Por contactar en el periodo" : "Clic para auditar clientes desatendidos"}
          tooltipFormula="clientes_unicos_asignados – clientes_unicos_gestionados en el periodo."
          icon={<UserX className="w-5 h-5" />}
          badge={{ text: 'Atención Requerida', variant: metrics.unmanagedCustomers > 0 ? 'danger' : 'success' }}
          accentColor="rose"
          onClick={() => navigate('/clientes?filter=sin_gestion')}
        />

        {/* KPI 4: Cobertura Operativa */}
        <KpiCard
          title="Cobertura de Cartera"
          value={formatPercent(metrics.coveragePercent)}
          subtitle={isAsesor ? "Meta individual: 85.0%" : "Meta operacional: 85.0%"}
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
          title="Intensidad Promedio"
          value={metrics.intensity.toFixed(2)}
          subtitle="Gestiones por cliente gestionado"
          tooltipFormula="total_gestiones / clientes_unicos_gestionados (según Anexo B del informe)"
          icon={<Activity className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* Contactabilidad Total */}
        <KpiCard
          title="Contactabilidad (CD+CI)"
          value={formatPercent(metrics.contactabilityPercent)}
          subtitle={`CD: ${metrics.cdPercent}% · CI: ${metrics.ciPercent}%`}
          tooltipFormula="((registros_CD + registros_CI) / (CD + CI + NC)) × 100"
          icon={<PhoneCall className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* Promesas de Pago (PDP) */}
        <KpiCard
          title={isAsesor ? "Mis Promesas de Pago (PDP)" : "Promesas de Pago (PDP)"}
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
            title="Pagos en Mi Cartera"
            value={formatPEN(metrics.totalPaidAmount)}
            subtitle={`${metrics.customersWithPayment} clientes con pago registrado`}
            tooltipFormula="Suma total de abonos bancarios conciliados en tu cartera de clientes."
            icon={<CreditCard className="w-5 h-5" />}
            accentColor="emerald"
          />
        ) : (
          <KpiCard
            title="Cumplimiento de Promesas"
            value={formatPercent(metrics.pdpComplianceRate)}
            subtitle={`${metrics.pdpCompliedCount} compromisos honrados con pago`}
            tooltipFormula="(PDP_cumplidas / PDP_evaluables) × 100"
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
                  {isAsesor ? 'Mi Evolución de Gestiones por Rango Horario' : 'Evolución de Gestiones por Rango Horario'}
                </CardTitle>
                <CardDescription>
                  {isAsesor
                    ? 'Volumen de intentos frente a contactos directos efectivos (CD) en tu jornada'
                    : 'Volumen total de intentos frente a contactos efectivos directos (CD)'}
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
                  Ver Monitor Completo
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorGestiones" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorCD" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10A66A" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#10A66A" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="hora" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      formatter={(val: any, name: any) => [val, name === 'gestiones' ? 'Total Gestiones' : 'Contacto Directo (CD)']}
                    />
                    <Area type="monotone" dataKey="gestiones" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorGestiones)" />
                    <Area type="monotone" dataKey="contactoDirecto" stroke="#10A66A" strokeWidth={2} fillOpacity={1} fill="url(#colorCD)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-3 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />
                  <span>Total Gestiones Realizadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                  <span>Contactos Directos (CD)</span>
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
                <CardTitle>Composición del Contacto</CardTitle>
                <CardDescription>
                  {isAsesor ? 'Efectividad en mi gestión CD / CI / NC' : 'Clasificación tipificada CD / CI / NC'}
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
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    />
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
              <CardTitle>Evolución Diaria de Productividad</CardTitle>
              <CardDescription>
                Desempeño diario en gestiones realizadas, contactos directos (CD) y promesas generadas
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/gestiones')}
              className="text-xs"
            >
              Ver Mis Gestiones
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyProductivityData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="gestiones" name="Total Gestiones" fill="#2563EB" radius={[4, 4, 0, 0]} />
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
              <CardTitle>Comparativo Operacional por Cartera Asignada</CardTitle>
              <CardDescription>
                Balance entre clientes asignados, clientes gestionados y compromisos pactados
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/asesores')}
              className="text-xs"
            >
              Ver Detalle por Asesor
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={portfolioComparisonData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="asignados" name="Clientes Asignados" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gestionados" name="Clientes Gestionados" fill="#2563EB" radius={[4, 4, 0, 0]} />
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
