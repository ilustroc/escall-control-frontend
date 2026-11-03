import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { PaymentPromise, PromiseStatus, Payment } from '../types';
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
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  ExternalLink,
  Download,
  AlertCircle,
  X,
  CheckCircle,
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const [localVersion, setLocalVersion] = useState(0);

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
  }, [filters, activeTab, searchTerm, isAsesor, currentUser?.advisorId, advisorParam, localVersion]);

  const promises = useMemo(() => storage.getPromises(), [localVersion]);

  // Filtrado con aislamiento
  const filteredPromises = useMemo(() => {
    if (apiPromises) {
      return apiPromises;
    }
    return promises.filter(p => {
      // Si se filtra por asesor
      if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) return false;
      if (advisorParam && p.advisorId !== advisorParam) return false;

      // Filtros globales
      if (filters.period !== 'todos' && p.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId && p.portfolioName !== filters.portfolioId) return false;

      // Pestaña de estado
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
  }, [apiPromises, promises, filters, advisorParam, activeTab, searchTerm]);

  // Contadores por estado para las pestañas
  const counts = useMemo(() => {
    if (apiCounts) {
      return apiCounts;
    }
    const base = promises.filter(p => {
      if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) return false;
      if (filters.period !== 'todos' && p.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId && p.portfolioName !== filters.portfolioId) return false;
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
  }, [apiCounts, promises, filters]);

  const handleMarkComplied = (promise: PaymentPromise) => {
    const payId = `pay-pdp-${Date.now()}`;
    const newPayment: Payment = {
      id: payId,
      customerId: promise.customerId,
      customerName: promise.customerName,
      customerDoc: promise.customerDoc,
      accountId: promise.accountId,
      portfolioId: promise.portfolioId,
      portfolioName: promise.portfolioName,
      amount: promise.amount,
      paymentDate: new Date().toISOString().slice(0, 10),
      channel: 'BCP',
      operationNumber: `OP-${Math.floor(800000 + Math.random() * 199999)}`,
      promiseId: promise.id,
      reconciled: true,
      period: promise.period || '202611',
      advisorId: promise.advisorId,
    };
    storage.addPayments([newPayment]);

    const updatedPromise: PaymentPromise = {
      ...promise,
      status: 'cumplida',
      paidAmount: promise.amount,
      paymentId: payId,
    };
    storage.savePromise(updatedPromise);
    setLocalVersion(v => v + 1);
    setFeedback(`Promesa de S/ ${promise.amount.toFixed(2)} para ${promise.customerName} marcada como CUMPLIDA. Pago registrado en ${promise.portfolioName}.`);
    setTimeout(() => setFeedback(null), 4000);
  };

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
            Promesas de pago (PDP)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Seguimiento de compromisos asumidos por los titulares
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

      {/* Feedback banner */}
      {feedback && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 font-medium">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* KPI Cards Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-[#0035C8] rounded-xl">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Total Compromisos</span>
            <span className="text-lg font-bold text-slate-900">{counts.todas} promesas</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Vencen Hoy</span>
            <span className="text-lg font-bold text-amber-600">{counts.vence_hoy} promesas</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Cumplidas con Abono</span>
            <span className="text-lg font-bold text-emerald-600">{counts.cumplida} promesas</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Vencidas Sin Pago</span>
            <span className="text-lg font-bold text-rose-600">{counts.vencida} promesas</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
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
          Todas ({counts.todas})
        </button>

        <button
          onClick={() => {
            setActiveTab('vence_hoy');
            setSearchParams({ tab: 'vence_hoy' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'vence_hoy'
              ? 'border-amber-600 text-amber-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Vence Hoy ({counts.vence_hoy})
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
          Vigentes ({counts.vigente})
        </button>

        <button
          onClick={() => {
            setActiveTab('vencida');
            setSearchParams({ tab: 'vencida' });
          }}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'vencida'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Vencidas ({counts.vencida})
        </button>
      </div>

      {/* Main Table Card */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Listado de Promesas</CardTitle>
              <CardDescription>
                Mostrando {filteredPromises.length} compromisos
              </CardDescription>
            </div>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Buscar por DNI, titular o asesor..."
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
              title="No hay promesas en este estado"
              description="No se encontraron registros con los filtros activos."
              actionLabel="Ver Todas las Promesas"
              onAction={() => {
                setActiveTab('todas');
                setSearchParams({});
                setSearchTerm('');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">DNI / Documento</th>
                    <th className="py-3 px-4">Titular</th>
                    <th className="py-3 px-4">Cartera</th>
                    <th className="py-3 px-4">Asesor</th>
                    <th className="py-3 px-4">Fecha Promesa</th>
                    <th className="py-3 px-4 text-right">Monto Acordado</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-right">Monto Pagado</th>
                    <th className="py-3 px-4">Observaciones</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPromises.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {item.customerDoc}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {item.customerName}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {item.portfolioName}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {item.advisorName}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-800">
                        {item.promiseDate}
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
                        {item.paidAmount ? formatPEN(item.paidAmount) : '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate" title={item.notes}>
                        {item.notes}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {item.status !== 'cumplida' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-[11px] py-1 px-2 text-emerald-700 hover:bg-emerald-50 border-emerald-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkComplied(item);
                              }}
                              title="Registrar abono y marcar promesa como cumplida"
                            >
                              Registrar Abono
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-blue-600 hover:text-blue-800 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/clientes/${item.customerId}`);
                            }}
                            title="Ver Ficha 360°"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </div>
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
