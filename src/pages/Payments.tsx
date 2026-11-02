import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { storage } from '../services/storage';
import { Payment } from '../types';
import { isApiEnabled, paymentsApi, PaymentSummary } from '../services/api';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPEN } from '../services/metrics';
import {
  CreditCard,
  Search,
  Download,
  ExternalLink,
  CheckCircle,
  Clock,
  Landmark,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

export const Payments: React.FC = () => {
  const navigate = useNavigate();
  const { filters } = useFilters();

  const [searchTerm, setSearchTerm] = useState('');
  const [channelFilter, setChannelFilter] = useState('todos');
  const [reconciledFilter, setReconciledFilter] = useState('todos');

  const [apiPayments, setApiPayments] = useState<Payment[] | null>(null);
  const [apiSummary, setApiSummary] = useState<PaymentSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const fetchApiPayments = () => {
    if (isApiEnabled()) {
      setLoading(true);
      setApiError(null);
      paymentsApi.getPayments({
        portfolioId: filters.portfolioId,
        advisorId: filters.advisorId,
        channel: channelFilter,
        status: reconciledFilter,
        search: searchTerm,
      })
        .then(res => {
          setApiPayments(res.data);
          if (res.summary) setApiSummary(res.summary);
        })
        .catch(err => {
          setApiError(err.message || 'Error al conectar con el servidor de pagos');
          setApiPayments(null);
        })
        .finally(() => setLoading(false));
    } else {
      setApiPayments(null);
      setApiSummary(null);
    }
  };

  useEffect(() => {
    fetchApiPayments();
  }, [filters, channelFilter, reconciledFilter, searchTerm]);

  const payments = storage.getPayments();

  // Filtrado
  const filteredPayments = useMemo(() => {
    if (apiPayments) {
      return apiPayments;
    }
    return payments.filter(pay => {
      // Filtros globales
      if (filters.period !== 'todos' && pay.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && pay.portfolioId !== filters.portfolioId) return false;

      // Filtros locales
      if (channelFilter !== 'todos' && pay.channel !== channelFilter) return false;
      if (reconciledFilter === 'si' && !pay.reconciled) return false;
      if (reconciledFilter === 'no' && pay.reconciled) return false;

      // Buscador
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          pay.customerName.toLowerCase().includes(term) ||
          pay.customerDoc.includes(term) ||
          pay.operationNumber.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [apiPayments, payments, filters, channelFilter, reconciledFilter, searchTerm]);

  // Sumatorias
  const totalAmount = useMemo(() => {
    if (apiSummary) return apiSummary.totalAmount;
    return filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  }, [apiSummary, filteredPayments]);

  const reconciledCount = useMemo(() => {
    if (apiSummary) return apiSummary.reconciledCount;
    return filteredPayments.filter(p => p.reconciled).length;
  }, [apiSummary, filteredPayments]);

  const unconciledCount = useMemo(() => {
    if (apiSummary) return apiSummary.unmatchedCount;
    return filteredPayments.filter(p => !p.reconciled).length;
  }, [apiSummary, filteredPayments]);

  const handleExportCSV = () => {
    let csv = 'id_pago,dni_cliente,cliente,cartera,fecha_pago,canal,nro_operacion,monto_pen,vinculado_pdp,conciliado\n';
    filteredPayments.forEach(p => {
      csv += `"${p.id}","${p.customerDoc}","${p.customerName}","${p.portfolioName}","${p.paymentDate}","${p.channel}","${p.operationNumber}",${p.amount},"${p.promiseId ? 'SI' : 'NO'}","${p.reconciled ? 'CONCILIADO' : 'PENDIENTE'}"\n`;
    });
    downloadCSV(`pagos_recaudacion_${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Pagos
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            RecaudaciÃ³n bancaria y conciliaciÃ³n de abonos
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

      {apiError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-800 rounded-xl flex items-center justify-between">
          <span>{apiError}</span>
          <Button size="sm" variant="outline" onClick={fetchApiPayments}>
            Reintentar
          </Button>
        </div>
      )}

      {/* Summation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Total Recaudado en Vista
          </span>
          <span className="text-2xl font-bold text-slate-900 mt-1 block font-mono">
            {formatPEN(totalAmount)}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            {filteredPayments.length} abonos bancarios
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Pagos Vinculados a Promesas
          </span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">
            {filteredPayments.filter(p => !!p.promiseId).length}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Abonos con PDP formalizada
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Abonos Directos Sin PDP
          </span>
          <span className="text-2xl font-bold text-amber-600 mt-1 block">
            {filteredPayments.filter(p => !p.promiseId).length}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Imputados directo por cuenta bancaria
          </span>
        </div>
      </div>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
            <div>
              <CardTitle>Transacciones Registradas ({filteredPayments.length})</CardTitle>
              <CardDescription>
                AuditorÃ­a de nÃºmero de operaciÃ³n bancaria y conciliaciÃ³n
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <div className="w-full sm:w-44">
                <Select
                  value={channelFilter}
                  onChange={(e) => setChannelFilter(e.target.value)}
                  className="py-1.5 text-xs"
                >
                  <option value="todos">Todos los Bancos</option>
                  <option value="BCP">BCP</option>
                  <option value="BBVA">BBVA</option>
                  <option value="Interbank">Interbank</option>
                  <option value="Banco de la NaciÃ³n">Banco de la NaciÃ³n</option>
                </Select>
              </div>

              <div className="w-full sm:w-64">
                <Input
                  placeholder="Buscar por cliente, DNI u operaciÃ³n..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                  className="py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredPayments.length === 0 ? (
            <EmptyState
              title="No se encontraron pagos"
              description="No hay abonos bancarios que coincidan con los filtros y tÃ©rmino de bÃºsqueda."
              actionLabel="Limpiar Filtros"
              onAction={() => {
                setSearchTerm('');
                setChannelFilter('todos');
                setReconciledFilter('todos');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Fecha de Pago</th>
                    <th className="py-3 px-4">Cliente / DNI</th>
                    <th className="py-3 px-4">Canal Bancario</th>
                    <th className="py-3 px-4 font-mono">NÂ° OperaciÃ³n</th>
                    <th className="py-3 px-4 text-right">Monto (PEN)</th>
                    <th className="py-3 px-4 text-center">AsociaciÃ³n PDP</th>
                    <th className="py-3 px-4 text-center">Estado ConciliaciÃ³n</th>
                    <th className="py-3 px-4 text-center">Ficha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map(pay => (
                    <tr
                      key={pay.id}
                      onClick={() => navigate(`/clientes/${pay.customerId}`)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                        {pay.paymentDate}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block">{pay.customerName}</span>
                        <span className="text-[10px] font-mono text-slate-500">DNI: {pay.customerDoc}</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5 text-slate-400" />
                        <span>{pay.channel}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 font-medium">
                        {pay.operationNumber}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                        {formatPEN(pay.amount)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {pay.promiseId ? (
                          <Badge variant="success" size="sm">PDP Vinculada</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">Abono Directo</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {pay.reconciled ? (
                          <Badge variant="success" size="sm">Conciliado</Badge>
                        ) : (
                          <Badge variant="warning" size="sm">Pendiente AuditorÃ­a</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-blue-600 hover:text-blue-800 p-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/clientes/${pay.customerId}`);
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
