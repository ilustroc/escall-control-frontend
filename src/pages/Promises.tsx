import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { PaymentPromise, PromiseStatus } from '../types';
import { isApiEnabled, promisesApi, PromiseCounts } from '../services/api';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPEN } from '../services/metrics';
import {
  CalendarClock,
  Search,
  ExternalLink,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

export const Promises: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters } = useFilters();
  const { role, currentUser } = useAuth();
  const isAsesor = role === 'asesor';

  const tabParam = searchParams.get('tab') as PromiseStatus | 'todas' | null;
  const advisorParam = searchParams.get('advisorId');

  const [activeTab, setActiveTab] = useState<PromiseStatus | 'todas'>(tabParam || 'todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [apiPromises, setApiPromises] = useState<PaymentPromise[] | null>(null);
  const [apiCounts, setApiCounts] = useState<PromiseCounts | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    if (isApiEnabled()) {
      setLoading(true);
      promisesApi.getPromises({
        status: activeTab,
        portfolioId: filters.portfolioId,
        advisorId: isAsesor ? currentUser?.advisorId : (advisorParam || filters.advisorId),
        search: searchTerm,
      })
        .then(res => {
          setApiPromises(res.data);
          if (res.counts) setApiCounts(res.counts);
        })
        .catch(err => {
          console.warn('API Promises fallback a storage:', err);
          setApiPromises(null);
          setApiCounts(null);
        })
        .finally(() => setLoading(false));
    } else {
      setApiPromises(null);
      setApiCounts(null);
    }
  }, [filters, activeTab, searchTerm, isAsesor, currentUser?.advisorId, advisorParam]);

  const promises = storage.getPromises();

  // Filtrado con aislamiento estricto
  const filteredPromises = useMemo(() => {
    if (apiPromises) {
      return apiPromises;
    }
    return promises.filter(p => {
      // Regla de aislamiento para Asesor: Ãºnicamente promesas asociadas a sus gestiones
      if (isAsesor) {
        const myAdvisorId = currentUser?.advisorId || 'adv-01';
        if (p.advisorId !== myAdvisorId) return false;
      } else {
        if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) return false;
        if (advisorParam && p.advisorId !== advisorParam) return false;
      }

      // Filtros globales
      if (filters.period !== 'todos' && p.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId) return false;

      // PestaÃ±a de estado
      if (activeTab !== 'todas' && p.status !== activeTab) return false;

      // Buscador
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          p.customerName.toLowerCase().includes(term) ||
          p.customerDoc.includes(term) ||
          p.advisorName.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [apiPromises, promises, filters, isAsesor, currentUser?.advisorId, advisorParam, activeTab, searchTerm]);

  // Contadores por estado para las pestañas
  const counts = useMemo(() => {
    if (apiCounts) {
      return apiCounts;
    }
    const base = promises.filter(p => {
      if (isAsesor) {
        const myAdvisorId = currentUser?.advisorId || 'adv-01';
        if (p.advisorId !== myAdvisorId) return false;
      } else {
        if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) return false;
      }
      if (filters.period !== 'todos' && p.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId) return false;
      return true;
    });

    return {
      todas: base.length,
      vigente: base.filter(p => p.status === 'vigente').length,
      vence_hoy: base.filter(p => p.status === 'vence_hoy').length,
      vencida: base.filter(p => p.status === 'vencida').length,
      cumplida: base.filter(p => p.status === 'cumplida').length,
      incumplida: base.filter(p => p.status === 'incumplida').length,
      montoTotal: base.reduce((acc, p) => acc + p.amount, 0),
    };
  }, [apiCounts, promises, filters, isAsesor, currentUser?.advisorId]);

  const handleExportCSV = () => {
    let csv = 'id_pdp,dni,cliente,cartera,asesor,fecha_compromiso,monto_pdp,estado,monto_pagado,id_pago\n';
    filteredPromises.forEach(p => {
      csv += `"${p.id}","${p.customerDoc}","${p.customerName}","${p.portfolioName}","${p.advisorName}","${p.promiseDate}",${p.amount},"${p.status}",${p.paidAmount || 0},"${p.paymentId || ''}"\n`;
    });
    downloadCSV(`promesas_pago_${activeTab}_${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isAsesor ? 'Mis promesas de pago' : 'Promesas de pago'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? 'Compromisos de pago y seguimiento de vencimientos'
              : 'Control de compromisos y conciliaciÃ³n con recaudaciÃ³n'}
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

      {/* Summary KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider block">
              Monto Comprometido Total
            </span>
            <span className="text-lg font-bold text-slate-900">
              {formatPEN(counts.montoTotal)}
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider block">
              Compromisos PrÃ³ximos a Vencer
            </span>
            <span className="text-lg font-bold text-amber-600">
              {counts.vence_hoy} promesas
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider block">
              Cumplidas con Abono
            </span>
            <span className="text-lg font-bold text-emerald-600">
              {counts.cumplida} promesas
            </span>
          </div>
        </div>
      </div>

      {/* Tabs by Status */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto scrollbar-none">
        <button
          onClick={() => {
            setActiveTab('todas');
            setSearchParams({});
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'todas'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Todas las PDPs ({counts.todas})
        </button>

        <button
          onClick={() => {
            setActiveTab('vence_hoy');
            setSearchParams({ tab: 'vence_hoy' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'vence_hoy'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Vencen Hoy ({counts.vence_hoy})</span>
          {counts.vence_hoy > 0 && <span className="w-2 h-2 rounded-full bg-amber-500" />}
        </button>

        <button
          onClick={() => {
            setActiveTab('vencida');
            setSearchParams({ tab: 'vencida' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'vencida'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Vencidas Sin Pago ({counts.vencida})</span>
          {counts.vencida > 0 && <span className="w-2 h-2 rounded-full bg-rose-500" />}
        </button>

        <button
          onClick={() => {
            setActiveTab('cumplida');
            setSearchParams({ tab: 'cumplida' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'cumplida'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Cumplidas ({counts.cumplida})
        </button>

        <button
          onClick={() => {
            setActiveTab('vigente');
            setSearchParams({ tab: 'vigente' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'vigente'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Vigentes a Futuro ({counts.vigente})
        </button>
      </div>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
            <div>
              <CardTitle>Listado de Compromisos ({filteredPromises.length})</CardTitle>
              <CardDescription>
                Monto total en la vista: {formatPEN(filteredPromises.reduce((acc, p) => acc + p.amount, 0))}
              </CardDescription>
            </div>

            <div className="w-full sm:w-72">
              <Input
                placeholder="Buscar por cliente, DNI o tipificaciÃ³n..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="py-1.5 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredPromises.length === 0 ? (
            <EmptyState
              title="No se encontraron promesas de pago"
              description="No hay compromisos que coincidan con la pestaÃ±a seleccionada o bÃºsqueda."
              actionLabel="Ver Todas las Promesas"
              onAction={() => {
                setActiveTab('todas');
                setSearchTerm('');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Fecha LÃ­mite</th>
                    <th className="py-3 px-4">Cliente / DNI</th>
                    <th className="py-3 px-4">{isAsesor ? 'Cartera' : 'Asesor'}</th>
                    <th className="py-3 px-4 text-right">Monto Pactado</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-right">Abono Vinculado</th>
                    <th className="py-3 px-4">Observaciones</th>
                    <th className="py-3 px-4 text-center">Ficha Cliente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPromises.map(item => (
                    <tr
                      key={item.id}
                      onClick={() => navigate(`/clientes/${item.customerId}`)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CalendarClock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.promiseDate}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block">{item.customerName}</span>
                        <span className="text-[10px] font-mono text-slate-500">DNI: {item.customerDoc}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {isAsesor ? (
                          <span className="block font-medium">{item.portfolioName.split('â€”')[0]}</span>
                        ) : (
                          <>
                            <span className="font-medium block">{item.advisorName}</span>
                            <span className="text-[10px] text-slate-400">{item.portfolioName.split('â€”')[0]}</span>
                          </>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {formatPEN(item.amount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.status === 'cumplida' ? (
                          <Badge variant="success" size="sm">Cumplida</Badge>
                        ) : item.status === 'vencida' ? (
                          <Badge variant="danger" size="sm">Vencida</Badge>
                        ) : item.status === 'vence_hoy' ? (
                          <Badge variant="warning" size="sm">Vence Hoy</Badge>
                        ) : (
                          <Badge variant="info" size="sm">Vigente</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                        {item.paidAmount ? formatPEN(item.paidAmount) : 'â€”'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate" title={item.notes}>
                        {item.notes}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-blue-600 hover:text-blue-800 p-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/clientes/${item.customerId}`);
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
