import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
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

  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();
  const promises = storage.getPromises();
  const payments = storage.getPayments();
  const advisors = storage.getAdvisors();

  const metrics = useMemo(() => {
    return calculateMetrics(customers, interactions, promises, payments, filters);
  }, [customers, interactions, promises, payments, filters]);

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
      if (filters.period !== 'todos' && i.period !== filters.period) return;
      if (filters.portfolioId !== 'todos' && i.portfolioId !== filters.portfolioId) return;
      if (filters.advisorId !== 'todos' && i.advisorId !== filters.advisorId) return;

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
  }, [interactions, filters]);

  // Comparativo de Rendimiento por Cartera
  const portfolioComparisonData = useMemo(() => {
    const ports = storage.getPortfolios();
    return ports.map(p => {
      const pCusts = customers.filter(c => c.portfolioId === p.id && (filters.period === 'todos' || c.period === filters.period));
      const pInts = interactions.filter(i => i.portfolioId === p.id && (filters.period === 'todos' || i.period === filters.period));
      const pProms = promises.filter(pr => pr.portfolioId === p.id && (filters.period === 'todos' || pr.period === filters.period));
      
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
  }, [customers, interactions, promises, filters]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard General de Cobranzas
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Monitoreo en tiempo real de cobertura, contactabilidad y compromisos de pago
          </p>
        </div>

        <div className="flex items-center gap-2">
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
        </div>
      </div>

      {/* Persistent Filter Bar */}
      <FilterBar />

      {/* Top Priority Operational KPIs (Flujo A) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Clientes Asignados */}
        <KpiCard
          title="Clientes Asignados"
          value={metrics.totalAssignedCustomers.toLocaleString()}
          subtitle={`${metrics.totalAssignedAccounts} cuentas activas en cartera`}
          tooltipFormula="Conteo de clientes únicos con asignación vigente en el periodo filtrado."
          icon={<Users className="w-5 h-5" />}
          accentColor="slate"
        />

        {/* KPI 2: Clientes Gestionados */}
        <KpiCard
          title="Clientes Gestionados"
          value={metrics.managedCustomers.toLocaleString()}
          subtitle={`${metrics.totalInteractions} gestiones acumuladas`}
          tooltipFormula="Clientes únicos asignados que registran al menos 1 gestión en el periodo."
          icon={<UserCheck className="w-5 h-5" />}
          accentColor="blue"
        />

        {/* KPI 3: Clientes Sin Gestión (CRÍTICO PARA FLUJO A) */}
        <KpiCard
          title="Clientes Sin Gestión"
          value={metrics.unmanagedCustomers.toLocaleString()}
          subtitle="Clic para auditar clientes desatendidos"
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
          subtitle="Meta operacional: 85.0%"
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
          title="Promesas de Pago (PDP)"
          value={metrics.pdpCount.toString()}
          subtitle={`Monto: ${formatPEN(metrics.pdpTotalAmount)}`}
          tooltipFormula="Compromisos de pago pactados (CD+) en el periodo seleccionado."
          icon={<CalendarClock className="w-5 h-5" />}
          accentColor="emerald"
          onClick={() => navigate('/promesas')}
        />

        {/* Cumplimiento PDP */}
        <KpiCard
          title="Cumplimiento de Promesas"
          value={formatPercent(metrics.pdpComplianceRate)}
          subtitle={`${metrics.pdpCompliedCount} compromisos honrados con pago`}
          tooltipFormula="(PDP_cumplidas / PDP_evaluables) × 100"
          icon={<TrendingUp className="w-5 h-5" />}
          accentColor={metrics.pdpComplianceRate >= 60 ? 'emerald' : 'amber'}
          onClick={() => navigate('/promesas?tab=cumplida')}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gestiones por Hora (Área) */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Evolución de Gestiones por Rango Horario</CardTitle>
                <CardDescription>
                  Volumen total de intentos frente a contactos efectivos directos (CD)
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/monitor')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="text-xs"
              >
                Ver Monitor Completo
              </Button>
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
                <CardDescription>Clasificación tipificada CD / CI / NC</CardDescription>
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

      {/* Comparativa por Cartera */}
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
    </div>
  );
};
