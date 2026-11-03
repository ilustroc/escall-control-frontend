import React, { useState, useMemo, useEffect } from 'react';
import { useFilters } from '../context/FilterContext';
import { storage } from '../services/storage';
import { Interaction } from '../types';
import { isApiEnabled, interactionsApi } from '../services/api';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  Activity,
  Clock,
  PhoneCall,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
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
          if (entry.dataKey === 'cd') name = 'Contacto Directo (CD)';
          else if (entry.dataKey === 'ci') name = 'Contacto Indirecto (CI)';
          else if (entry.dataKey === 'nc') name = 'No Contacto (NC)';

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

export const Monitor: React.FC = () => {
  const { filters } = useFilters();
  const [selectedDay, setSelectedDay] = useState<string>('2026-11-02');
  const [apiInteractions, setApiInteractions] = useState<Interaction[] | null>(null);

  useEffect(() => {
    if (isApiEnabled()) {
      interactionsApi.getInteractions({
        from: selectedDay,
        to: selectedDay,
        portfolioId: filters.portfolioId,
        advisorId: filters.advisorId,
      })
        .then(res => setApiInteractions(res.data))
        .catch(err => {
          console.warn('API Monitor fallback a storage:', err);
          setApiInteractions(null);
        });
    } else {
      setApiInteractions(null);
    }
  }, [selectedDay, filters]);

  const interactions = storage.getInteractions();

  // Filtramos gestiones por fecha y filtros globales
  const dayInteractions = useMemo(() => {
    if (apiInteractions) {
      return apiInteractions;
    }
    return interactions.filter(i => {
      if (filters.period !== 'todos' && i.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && i.portfolioId !== filters.portfolioId) return false;
      if (filters.advisorId !== 'todos' && i.advisorId !== filters.advisorId) return false;
      return i.dateTime.startsWith(selectedDay);
    });
  }, [apiInteractions, interactions, selectedDay, filters]);

  // Agrupación horaria (08:00 a 18:00)
  const hourlyStats = useMemo(() => {
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
    return hours.map(hour => {
      const ints = dayInteractions.filter(i => `${i.dateTime.slice(11, 13)}:00` === hour);
      const uniqueCustomers = new Set(ints.map(i => i.customerId)).size;
      const cd = ints.filter(i => i.contactType === 'CD').length;
      const ci = ints.filter(i => i.contactType === 'CI').length;
      const nc = ints.filter(i => i.contactType === 'NC').length;

      return {
        hora: hour,
        totalGestiones: ints.length,
        clientesUnicos: uniqueCustomers,
        cd,
        ci,
        nc,
        contactabilidad: ints.length > 0 ? Number((((cd + ci) / ints.length) * 100).toFixed(1)) : 0,
      };
    });
  }, [dayInteractions]);

  // Totales de la jornada seleccionada
  const totals = useMemo(() => {
    const total = dayInteractions.length;
    const cd = dayInteractions.filter(i => i.contactType === 'CD').length;
    const ci = dayInteractions.filter(i => i.contactType === 'CI').length;
    const nc = dayInteractions.filter(i => i.contactType === 'NC').length;
    const uniqueClients = new Set(dayInteractions.map(i => i.customerId)).size;
    const contactRate = total > 0 ? ((cd + ci) / total) * 100 : 0;

    return { total, cd, ci, nc, uniqueClients, contactRate };
  }, [dayInteractions]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Monitor
            </h1>
            <Badge variant="info">Operativo</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Distribución horaria y efectividad de contacto
          </p>
        </div>

        {/* Selector de fecha de jornada */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200">
          <Calendar className="w-4 h-4 text-slate-400 ml-2" />
          <button
            onClick={() => setSelectedDay('2026-11-02')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDay === '2026-11-02' ? 'bg-[#0035C8] text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Hoy: 02/11/2026
          </button>
          <button
            onClick={() => setSelectedDay('2026-11-01')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDay === '2026-11-01' ? 'bg-[#0035C8] text-white font-semibold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Ayer: 01/11/2026
          </button>
        </div>
      </div>

      {/* Operational cutoff banner */}
      <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200/60 flex items-center gap-2.5 text-xs text-blue-900">
        <Clock className="w-4 h-4 text-[#0035C8] shrink-0" />
        <span>Corte operativo: 02/11/2026 01:00 hrs · Lotes consolidados</span>
      </div>

      {/* Filter Bar */}
      <FilterBar />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Gestiones del Día
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block">
            {totals.total}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            {totals.uniqueClients} clientes únicos atendidos
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Contactos Directos (CD)
          </span>
          <span className="text-2xl font-bold text-blue-600 mt-1 block">
            {totals.cd}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            {totals.total > 0 ? ((totals.cd / totals.total) * 100).toFixed(1) : 0}% del volumen diario
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Contactos Indirectos (CI)
          </span>
          <span className="text-2xl font-bold text-amber-600 mt-1 block">
            {totals.ci}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Terceros y referencias recadadas
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Tasa de Contacto (CD+CI)
          </span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">
            {totals.contactRate.toFixed(1)}%
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            {totals.nc} no contactos (buzón/timbre)
          </span>
        </div>
      </div>

      {/* Hourly Chart */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Comportamiento Horario de Contactabilidad</CardTitle>
            <CardDescription>
              Comparativo de Contactos Directos (CD), Contactos Indirectos (CI) y No Contactos (NC) por hora
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="hora" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="cd" name="Contacto Directo (CD)" fill="#0035C8" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="ci" name="Contacto Indirecto (CI)" fill="#F59E0B" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="nc" name="No Contacto (NC)" fill="#94A3B8" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Hourly Table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Actividad horaria</CardTitle>
            <CardDescription>
              Detalle de gestiones y efectividad por hora
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Tramo Horario</th>
                  <th className="py-3 px-4 text-right">Total Gestiones</th>
                  <th className="py-3 px-4 text-right">Clientes Únicos</th>
                  <th className="py-3 px-4 text-right">Contacto Directo (CD)</th>
                  <th className="py-3 px-4 text-right">Contacto Indirecto (CI)</th>
                  <th className="py-3 px-4 text-right">No Contacto (NC)</th>
                  <th className="py-3 px-4 text-right">% Contactabilidad</th>
                  <th className="py-3 px-4 text-center">Estado del Tramo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hourlyStats.map(stat => (
                  <tr key={stat.hora} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{stat.hora} - {stat.hora.slice(0, 2)}:59</span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-900">{stat.totalGestiones}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{stat.clientesUnicos}</td>
                    <td className="py-3 px-4 text-right font-medium text-blue-600">{stat.cd}</td>
                    <td className="py-3 px-4 text-right text-amber-600">{stat.ci}</td>
                    <td className="py-3 px-4 text-right text-slate-500">{stat.nc}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-800">
                      {stat.totalGestiones > 0 ? `${stat.contactabilidad}%` : '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {stat.totalGestiones === 0 ? (
                        <span className="text-slate-400 text-[10px]">Sin actividad</span>
                      ) : stat.contactabilidad >= 40 ? (
                        <Badge variant="success" size="sm">Alto Contacto</Badge>
                      ) : stat.contactabilidad >= 20 ? (
                        <Badge variant="info" size="sm">Normal</Badge>
                      ) : (
                        <Badge variant="warning" size="sm">Bajo Contacto</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
