import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { storage } from '../services/storage';
import { Advisor, Customer, Interaction, PaymentPromise, Payment } from '../types';
import { isApiEnabled, advisorsApi } from '../services/api';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { formatPEN, formatPercent } from '../services/metrics';
import {
  Users,
  Search,
  ArrowUpDown,
  Download,
  Eye,
  PhoneCall,
  UserCheck,
  CalendarClock,
  Activity,
  CheckCircle,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

interface AdvisorRow {
  advisor: Advisor;
  assignedCustomers: number;
  managedCustomers: number;
  unmanagedCustomers: number;
  totalInteractions: number;
  intensity: number;
  cd: number;
  ci: number;
  nc: number;
  contactability: number;
  pdpCount: number;
  pdpAmount: number;
  paymentAmount: number;
}

export const Advisors: React.FC = () => {
  const navigate = useNavigate();
  const { filters } = useFilters();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof AdvisorRow>('assignedCustomers');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedAdvisor, setSelectedAdvisor] = useState<AdvisorRow | null>(null);
  const [apiRows, setApiRows] = useState<AdvisorRow[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isApiEnabled()) {
      setLoading(true);
      advisorsApi.getPerformance({
        period: filters.period,
        portfolioId: filters.portfolioId,
        advisorId: filters.advisorId,
        search: searchTerm,
      })
        .then(res => setApiRows(res))
        .catch(err => {
          console.warn('API Advisors fallback a storage:', err);
          setApiRows(null);
        })
        .finally(() => setLoading(false));
    } else {
      setApiRows(null);
    }
  }, [filters, searchTerm]);

  const allAdvisors = storage.getAdvisors();
  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();
  const promises = storage.getPromises();
  const payments = storage.getPayments();

  // Cálculo individual por asesor con filtros activos (o proveniente de API real)
  const rows: AdvisorRow[] = useMemo(() => {
    if (apiRows) {
      return apiRows;
    }
    return allAdvisors.map(adv => {
      // Filtrar clientes asignados a este asesor
      const advCusts = customers.filter(c => {
        if (c.assignedAdvisorId !== adv.id) return false;
        if (filters.period !== 'todos' && c.period !== filters.period) return false;
        if (filters.portfolioId !== 'todos' && c.portfolioId !== filters.portfolioId) return false;
        return true;
      });

      // Filtrar gestiones de este asesor
      const advInts = interactions.filter(i => {
        if (i.advisorId !== adv.id) return false;
        if (filters.period !== 'todos' && i.period !== filters.period) return false;
        if (filters.portfolioId !== 'todos' && i.portfolioId !== filters.portfolioId) return false;
        return true;
      });

      // Clientes gestionados Ãºnicos
      const managedIds = new Set(advInts.map(i => i.customerId));
      const managedCustomers = managedIds.size;
      const unmanagedCustomers = Math.max(0, advCusts.length - managedCustomers);

      // Intensidad
      const intensity = managedCustomers > 0 ? Number((advInts.length / managedCustomers).toFixed(2)) : 0;

      // Contactos
      const cd = advInts.filter(i => i.contactType === 'CD').length;
      const ci = advInts.filter(i => i.contactType === 'CI').length;
      const nc = advInts.filter(i => i.contactType === 'NC').length;
      const classified = cd + ci + nc;
      const contactability = classified > 0 ? Number((((cd + ci) / classified) * 100).toFixed(1)) : 0;

      // Promesas (PDP)
      const advPromises = promises.filter(p => {
        if (p.advisorId !== adv.id) return false;
        if (filters.period !== 'todos' && p.period !== filters.period) return false;
        return true;
      });
      const pdpAmount = advPromises.reduce((acc, p) => acc + p.amount, 0);

      // Pagos de clientes de este asesor
      const assignedCustIds = new Set(advCusts.map(c => c.id));
      const advPayments = payments.filter(p => assignedCustIds.has(p.customerId));
      const paymentAmount = advPayments.reduce((acc, p) => acc + p.amount, 0);

      return {
        advisor: adv,
        assignedCustomers: advCusts.length,
        managedCustomers,
        unmanagedCustomers,
        totalInteractions: advInts.length,
        intensity,
        cd,
        ci,
        nc,
        contactability,
        pdpCount: advPromises.length,
        pdpAmount,
        paymentAmount,
      };
    });
  }, [apiRows, allAdvisors, customers, interactions, promises, payments, filters]);

  // Filtrado por buscador y cartera
  const filteredRows = useMemo(() => {
    return rows.filter(row => {
      if (filters.portfolioId !== 'todos' && row.advisor.portfolioId !== filters.portfolioId) {
        return false;
      }
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          row.advisor.name.toLowerCase().includes(term) ||
          row.advisor.code.toLowerCase().includes(term) ||
          row.advisor.email.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [rows, filters.portfolioId, searchTerm]);

  // Ordenamiento
  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'advisor') {
        valA = a.advisor.name;
        valB = b.advisor.name;
      }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filteredRows, sortField, sortAsc]);

  const toggleSort = (field: keyof AdvisorRow) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // Default descendente para mÃ©tricas numÃ©ricas
    }
  };

  const handleExportCSV = () => {
    let csv = 'codigo,nombre,cartera,asignados,gestionados,sin_gestion,gestiones,intensidad,cd,ci,nc,contactabilidad_pct,pdp_conteo,pdp_monto,recaudacion_pen\n';
    sortedRows.forEach(r => {
      csv += `"${r.advisor.code}","${r.advisor.name}","${r.advisor.portfolioName}",${r.assignedCustomers},${r.managedCustomers},${r.unmanagedCustomers},${r.totalInteractions},${r.intensity},${r.cd},${r.ci},${r.nc},${r.contactability},${r.pdpCount},${r.pdpAmount},${r.paymentAmount}\n`;
    });
    downloadCSV(`rendimiento_asesores_${filters.period}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Asesores
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Productividad operativa, cobertura y compromisos por asesor
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          leftIcon={<Download className="w-4 h-4" />}
        >
          Exportar CSV
        </Button>
      </div>

      {/* Filter Bar */}
      <FilterBar />

      {/* Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
            <div>
              <CardTitle>Equipo de Asesores de Cobranza ({sortedRows.length})</CardTitle>
              <CardDescription>
                Haz clic en cualquier asesor para inspeccionar su cartera y evoluciÃ³n
              </CardDescription>
            </div>

            <div className="w-full sm:w-72">
              <Input
                placeholder="Buscar por nombre o cÃ³digo ASE-..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="py-1.5 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('advisor')}>
                    <div className="flex items-center gap-1">
                      <span>Asesor / CÃ³digo</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4">Cartera</th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('assignedCustomers')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>Asignados</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('managedCustomers')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>Gestionados</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('unmanagedCustomers')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>Sin GestiÃ³n</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('totalInteractions')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>Gestiones</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('intensity')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>Intensidad</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right">CD / CI / NC</th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('contactability')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>% Contacto</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('pdpCount')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>PDPs</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-3 px-4 text-center">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRows.map(row => (
                  <tr
                    key={row.advisor.id}
                    onClick={() => setSelectedAdvisor(row)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900 block">{row.advisor.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">{row.advisor.code}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-600 block text-[11px] truncate max-w-[140px]">
                        {row.advisor.portfolioName.split('â€”')[0]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-800">{row.assignedCustomers}</td>
                    <td className="py-3 px-4 text-right text-emerald-600 font-semibold">{row.managedCustomers}</td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {row.unmanagedCustomers > 0 ? (
                        <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[11px]">
                          {row.unmanagedCustomers}
                        </span>
                      ) : (
                        <span className="text-emerald-600">0</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 font-medium">{row.totalInteractions}</td>
                    <td className="py-3 px-4 text-right font-mono font-medium text-slate-800">
                      {row.intensity.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-[11px] text-slate-500 font-mono">
                      <span className="text-blue-600 font-semibold">{row.cd}</span> /{' '}
                      <span className="text-amber-600">{row.ci}</span> /{' '}
                      <span className="text-slate-400">{row.nc}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-800">
                      {row.contactability.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="font-semibold text-emerald-700 block">{row.pdpCount}</span>
                      <span className="text-[10px] text-slate-400">{formatPEN(row.pdpAmount)}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1.5 text-slate-500 hover:text-blue-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAdvisor(row);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Detalle de Asesor */}
      {selectedAdvisor && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAdvisor(null)}
          title={`Ficha Operativa: ${selectedAdvisor.advisor.name}`}
          description={`CÃ³digo: ${selectedAdvisor.advisor.code} Â· ${selectedAdvisor.advisor.portfolioName}`}
          maxWidth="2xl"
          footer={
            <Button variant="outline" size="sm" onClick={() => setSelectedAdvisor(null)}>
              Cerrar Detalle
            </Button>
          }
        >
          <div className="space-y-6">
            {/* KPI Cards inside modal */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Clientes Asignados</span>
                <span className="text-lg font-bold text-slate-900 mt-0.5 block">{selectedAdvisor.assignedCustomers}</span>
                <span className="text-[10px] text-slate-400">{selectedAdvisor.unmanagedCustomers} sin contactar</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Total Gestiones</span>
                <span className="text-lg font-bold text-blue-600 mt-0.5 block">{selectedAdvisor.totalInteractions}</span>
                <span className="text-[10px] text-slate-400">Intensidad: {selectedAdvisor.intensity}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">Contactabilidad</span>
                <span className="text-lg font-bold text-emerald-600 mt-0.5 block">{selectedAdvisor.contactability}%</span>
                <span className="text-[10px] text-slate-400">{selectedAdvisor.cd} contactos directos</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block">PDPs Pactadas</span>
                <span className="text-lg font-bold text-purple-600 mt-0.5 block">{selectedAdvisor.pdpCount}</span>
                <span className="text-[10px] text-slate-400">{formatPEN(selectedAdvisor.pdpAmount)}</span>
              </div>
            </div>

            {/* Quick drill-down buttons */}
            <div className="flex flex-wrap gap-2 text-xs">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedAdvisor(null);
                  navigate(`/clientes?advisorId=${selectedAdvisor.advisor.id}`);
                }}
                leftIcon={<UserCheck className="w-3.5 h-3.5" />}
              >
                Ver {selectedAdvisor.assignedCustomers} Clientes Asignados
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedAdvisor(null);
                  navigate(`/gestiones?advisorId=${selectedAdvisor.advisor.id}`);
                }}
                leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
              >
                Ver {selectedAdvisor.totalInteractions} Gestiones del Asesor
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedAdvisor(null);
                  navigate(`/promesas?advisorId=${selectedAdvisor.advisor.id}`);
                }}
                leftIcon={<CalendarClock className="w-3.5 h-3.5" />}
              >
                Ver Promesas de Pago
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
