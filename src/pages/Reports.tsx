import React, { useState, useMemo } from 'react';
import { useFilters } from '../context/FilterContext';
import { storage } from '../services/storage';
import { calculateMetrics, formatPEN, formatPercent } from '../services/metrics';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { downloadCSV } from '../services/importer';
import { isApiEnabled, reportsApi } from '../services/api';
import {
  FileText,
  Download,
  Printer,
  Table,
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react';

type ReportType = 'gestiones' | 'productividad' | 'promesas' | 'pagos' | 'resumen';

export const Reports: React.FC = () => {
  const { filters } = useFilters();
  const [reportType, setReportType] = useState<ReportType>('resumen');
  const [isExporting, setIsExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();
  const promises = storage.getPromises();
  const payments = storage.getPayments();
  const advisors = storage.getAdvisors();
  const portfolios = storage.getPortfolios();
  const parameters = storage.getParameters();

  // MÃ©tricas calculadas para el resumen ejecutivo
  const metrics = useMemo(() => {
    return calculateMetrics(customers, interactions, promises, payments, filters);
  }, [customers, interactions, promises, payments, filters]);

  // Datos filtrados para cada reporte
  const filteredData = useMemo(() => {
    if (reportType === 'gestiones') {
      return interactions.filter(i => {
        if (filters.period !== 'todos' && i.period !== filters.period) return false;
        if (filters.portfolioId !== 'todos' && i.portfolioId !== filters.portfolioId) return false;
        if (filters.advisorId !== 'todos' && i.advisorId !== filters.advisorId) return false;
        return true;
      });
    }

    if (reportType === 'promesas') {
      return promises.filter(p => {
        if (filters.period !== 'todos' && p.period !== filters.period) return false;
        if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId) return false;
        if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) return false;
        return true;
      });
    }

    if (reportType === 'pagos') {
      return payments.filter(pay => {
        if (filters.period !== 'todos' && pay.period !== filters.period) return false;
        if (filters.portfolioId !== 'todos' && pay.portfolioId !== filters.portfolioId) return false;
        return true;
      });
    }

    if (reportType === 'productividad') {
      return advisors.filter(a => {
        if (filters.portfolioId !== 'todos' && a.portfolioId !== filters.portfolioId) return false;
        if (filters.advisorId !== 'todos' && a.id !== filters.advisorId) return false;
        return true;
      });
    }

    return [];
  }, [reportType, filters, interactions, promises, payments, advisors]);

  // Exportar a CSV según tipo
  const handleExport = () => {
    setIsExporting(true);

    if (isApiEnabled()) {
      const url = reportsApi.getExportUrl({
        type: reportType,
        period: filters.period,
        portfolioId: filters.portfolioId,
        advisorId: filters.advisorId,
      });
      window.open(url, '_blank');
      setIsExporting(false);
      setFeedback(`Reporte de "${reportType}" exportado desde el servidor.`);
      setTimeout(() => setFeedback(null), 3000);
      return;
    }

    setTimeout(() => {
      let csv = '';
      const timestamp = new Date().toISOString().slice(0, 10);

      if (reportType === 'resumen') {
        csv = 'INDICADOR,VALOR,CRITERIO_FÃ“RMULA\n';
        csv += `"Clientes Asignados",${metrics.totalAssignedCustomers},"Clientes Ãºnicos asignados en periodo"\n`;
        csv += `"Clientes Gestionados",${metrics.managedCustomers},"Clientes con al menos 1 gestiÃ³n"\n`;
        csv += `"Clientes Sin GestiÃ³n",${metrics.unmanagedCustomers},"Asignados - Gestionados"\n`;
        csv += `"Cobertura de Cartera","${metrics.coveragePercent}%","(Gestionados / Asignados) * 100"\n`;
        csv += `"Intensidad Operativa",${metrics.intensity},"Gestiones / Clientes Gestionados"\n`;
        csv += `"Contactabilidad Total","${metrics.contactabilityPercent}%","((CD + CI) / Total) * 100"\n`;
        csv += `"Contactos Directos (CD)",${metrics.cdCount},"${metrics.cdPercent}% del total"\n`;
        csv += `"Contactos Indirectos (CI)",${metrics.ciCount},"${metrics.ciPercent}% del total"\n`;
        csv += `"No Contacto (NC)",${metrics.ncCount},"${metrics.ncPercent}% del total"\n`;
        csv += `"Promesas de Pago (PDP)",${metrics.pdpCount},"Monto: S/ ${metrics.pdpTotalAmount}"\n`;
        csv += `"Tasa de Cumplimiento PDP","${metrics.pdpComplianceRate}%","PDPs Cumplidas / Exigibles"\n`;
        csv += `"Monto Recaudado en Soles","S/ ${metrics.totalPaidAmount.toFixed(2)}","Abonos registrados en periodo"\n`;
        csv += `"Corte de InformaciÃ³n","${parameters.dataCutoffLabel}","Validado"\n`;
      } else if (reportType === 'gestiones') {
        csv = 'ID,DNI,CLIENTE,ASESOR,CARTERA,FECHA_HORA,TIPO_CONTACTO,TIPIFICACION,CANAL,DURACION_SEG\n';
        filteredData.forEach((i: any) => {
          csv += `"${i.id}","${i.customerDoc}","${i.customerName}","${i.advisorName}","${i.portfolioName}","${i.dateTime}","${i.contactType}","${i.typification}","${i.channel}",${i.durationSeconds}\n`;
        });
      } else if (reportType === 'promesas') {
        csv = 'ID_PDP,DNI,CLIENTE,ASESOR,CARTERA,FECHA_COMPROMISO,MONTO,ESTADO,MONTO_PAGADO\n';
        filteredData.forEach((p: any) => {
          csv += `"${p.id}","${p.customerDoc}","${p.customerName}","${p.advisorName}","${p.portfolioName}","${p.promiseDate}",${p.amount},"${p.status}",${p.paidAmount || 0}\n`;
        });
      } else if (reportType === 'pagos') {
        csv = 'ID_PAGO,DNI,CLIENTE,CARTERA,FECHA_PAGO,CANAL,OPERACION,MONTO,CONCILIADO\n';
        filteredData.forEach((pay: any) => {
          csv += `"${pay.id}","${pay.customerDoc}","${pay.customerName}","${pay.portfolioName}","${pay.paymentDate}","${pay.channel}","${pay.operationNumber}",${pay.amount},"${pay.reconciled ? 'SI' : 'NO'}"\n`;
        });
      } else if (reportType === 'productividad') {
        csv = 'CODIGO,ASESOR,CARTERA,ESTADO,META_GESTIONES\n';
        filteredData.forEach((adv: any) => {
          csv += `"${adv.code}","${adv.name}","${adv.portfolioName}","${adv.status}",${adv.targetInteractions}\n`;
        });
      }

      downloadCSV(`reporte_${reportType}_${filters.period}_${timestamp}.csv`, csv);
      setIsExporting(false);
      setFeedback(`Reporte de "${reportType}" exportado exitosamente.`);
      setTimeout(() => setFeedback(null), 3000);
    }, 400);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Reportes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            GeneraciÃ³n y exportaciÃ³n de indicadores y bitÃ¡coras operativas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
          >
            Imprimir / PDF
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleExport}
            isLoading={isExporting}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Exportar CSV
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Filter Bar */}
      <FilterBar />

      {/* Report Type Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { id: 'resumen', label: 'Resumen Ejecutivo', desc: 'KPIs agregados consolidados' },
          { id: 'gestiones', label: 'Gestiones de Cobranza', desc: 'Detalle de llamadas y contactos' },
          { id: 'promesas', label: 'Promesas de Pago', desc: 'Compromisos y recaudaciÃ³n' },
          { id: 'pagos', label: 'Pagos y ConciliaciÃ³n', desc: 'Abonos bancarios' },
          { id: 'productividad', label: 'Productividad Asesores', desc: 'Metas y cobertura individual' },
        ].map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setReportType(item.id as ReportType)}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              reportType === item.id
                ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <span className={`text-xs font-bold block ${reportType === item.id ? 'text-blue-900' : 'text-slate-800'}`}>
              {item.label}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block truncate">
              {item.desc}
            </span>
          </button>
        ))}
      </div>

      {/* Vista Previa del Reporte */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Vista Previa del Reporte Seleccionado</CardTitle>
            <CardDescription>
              Filtro activo: Periodo {filters.period} Â· {parameters.dataCutoffLabel}
            </CardDescription>
          </div>
          <Badge variant="neutral">PrevisualizaciÃ³n Interactiva</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {reportType === 'resumen' && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500 uppercase block">Clientes Asignados</span>
                  <span className="text-2xl font-bold text-slate-900 mt-1 block font-mono">{metrics.totalAssignedCustomers}</span>
                  <span className="text-xs text-slate-500 mt-1 block">{metrics.unmanagedCustomers} sin contactar</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500 uppercase block">Cobertura de Cartera</span>
                  <span className="text-2xl font-bold text-blue-600 mt-1 block font-mono">{formatPercent(metrics.coveragePercent)}</span>
                  <span className="text-xs text-slate-500 mt-1 block">Meta: 85.0%</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500 uppercase block">Monto Recaudado</span>
                  <span className="text-2xl font-bold text-emerald-600 mt-1 block font-mono">{formatPEN(metrics.totalPaidAmount)}</span>
                  <span className="text-xs text-slate-500 mt-1 block">{metrics.pdpCompliedCount} promesas cumplidas</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Indicador Clave</th>
                      <th className="py-2.5 px-4 text-right">Resultado</th>
                      <th className="py-2.5 px-4">FÃ³rmula / Base de CÃ¡lculo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Total Gestiones Registradas</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{metrics.totalInteractions}</td>
                      <td className="py-2.5 px-4 text-slate-500">Volumen acumulado en el periodo</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Intensidad Promedio</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{metrics.intensity.toFixed(2)}</td>
                      <td className="py-2.5 px-4 text-slate-500">Total gestiones / Clientes gestionados</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Tasa de Contactabilidad (CD+CI)</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-blue-600">{formatPercent(metrics.contactabilityPercent)}</td>
                      <td className="py-2.5 px-4 text-slate-500">((CD + CI) / Total) Ã— 100</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Promesas de Pago (PDP)</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">{metrics.pdpCount} ({formatPEN(metrics.pdpTotalAmount)})</td>
                      <td className="py-2.5 px-4 text-slate-500">Compromisos pactados (CD+)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-semibold text-slate-800">Cumplimiento de Promesas</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-600">{formatPercent(metrics.pdpComplianceRate)}</td>
                      <td className="py-2.5 px-4 text-slate-500">PDP cumplidas / Exigibles</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {reportType !== 'resumen' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase text-[11px]">
                    <th className="py-2.5 px-4">#</th>
                    <th className="py-2.5 px-4">Campo Principal</th>
                    <th className="py-2.5 px-4">Cartera / AsignaciÃ³n</th>
                    <th className="py-2.5 px-4 text-right">MÃ©trica</th>
                    <th className="py-2.5 px-4 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredData.slice(0, 10).map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {item.customerName || item.name || item.fileName || item.id}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">
                        {item.portfolioName || item.channel || item.period}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold">
                        {item.amount ? formatPEN(item.amount) : item.durationSeconds ? `${item.durationSeconds}s` : 'â€”'}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <Badge variant="neutral" size="sm">
                          {item.status || item.contactType || 'Conforme'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredData.length > 10 && (
                <div className="p-3 text-center text-xs text-slate-400 italic bg-slate-50 border-t border-slate-100">
                  Mostrando primeras 10 filas de {filteredData.length} en vista previa. El CSV completo contendrÃ¡ todas las filas filtradas.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
