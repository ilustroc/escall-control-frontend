import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import type { DocumentTemplateType, GeneratedDocumentRecord } from '../../types/domain';
import { generateLocalPdfBlob, triggerBlobDownload } from '../../utils/documentEngine';
import { downloadCsvFile } from '../../utils/fileParsers';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

type ReportKind =
  | 'Reporte operativo'
  | 'Rendimiento de asesores'
  | 'Gestiones'
  | 'Promesas de pago'
  | 'Pagos'
  | 'Clientes'
  | 'Importaciones'
  | 'Alertas';

const REPORT_TYPES: ReportKind[] = [
  'Reporte operativo',
  'Rendimiento de asesores',
  'Gestiones',
  'Promesas de pago',
  'Pagos',
  'Clientes',
  'Importaciones',
  'Alertas',
];

export function ReportsPage({ session }: { session: Session }) {
  const {
    portfolios,
    advisors,
    interactions,
    promises,
    payments,
    imports,
    alerts,
    templates,
    addGeneratedDocument,
  } = useDemoStore();

  const [reportType, setReportType] = useState<ReportKind>('Reporte operativo');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [advisorFilter, setAdvisorFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState(new Date().toISOString().slice(0, 10));
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    templates[2]?.id ?? templates[0]?.id ?? ''
  );
  const [feedback, setFeedback] = useState('');
  const [apiClients, setApiClients] = useState<
    Array<{
      documentNumber: string;
      fullName: string;
      portfolio: string;
      entity: string;
      advisor: string;
      operationsCount: number;
      debt: number | null;
    }>
  >([]);

  useEffect(() => {
    if (!isApiMode() || reportType !== 'Clientes') return;
    let active = true;
    void apiFetch<{ data: Array<Record<string, unknown>> }>('/api/clients?per_page=100')
      .then((res) => {
        if (!active) return;
        setApiClients(
          (res.data ?? []).map((c) => ({
            documentNumber: String(c.documentNumber ?? '—'),
            fullName: String(c.fullName ?? 'Sin información'),
            portfolio: String(c.portfolio ?? 'Sin cartera'),
            entity: String(c.entity ?? 'Sin información'),
            advisor: String(c.assignedAdvisorName ?? 'Sin asignar'),
            operationsCount: Number(c.operationsCount ?? 0),
            debt: c.reportedTotalDebt !== null && c.reportedTotalDebt !== undefined ? Number(c.reportedTotalDebt) : null,
          }))
        );
      })
      .catch(() => {
        if (active) setApiClients([]);
      });
    return () => {
      active = false;
    };
  }, [reportType]);

  const { headers, rows } = useMemo(() => {
    const matchPort = (p?: string | null) =>
      portfolioFilter === 'ALL' || (p ?? '').includes(portfolioFilter);
    const matchAdv = (id?: string) =>
      advisorFilter === 'ALL' || id === advisorFilter;

    switch (reportType) {
      case 'Rendimiento de asesores':
        return {
          headers: ['Asesor', 'Cartera', 'Asignados', 'Gestionados', 'Gestiones', 'Promesas', 'Pagos'],
          rows: advisors
            .filter((a) => matchPort(a.portfolio) && matchAdv(a.advisorId))
            .map((a) => [
              a.advisorName,
              a.portfolio,
              String(a.assignedClients),
              String(a.managedClients),
              String(a.interactionsCount),
              String(a.promisesCount),
              String(a.paymentsCount),
            ]),
        };
      case 'Gestiones':
        return {
          headers: ['Fecha', 'DNI', 'Cliente', 'Operación', 'Asesor', 'Tipificación', 'Resultado'],
          rows: interactions
            .filter(
              (i) =>
                matchPort(i.portfolio) &&
                matchAdv(i.advisorId) &&
                i.date >= dateFrom &&
                i.date <= dateTo
            )
            .map((i) => [
              formatDatePE(`${i.date} ${i.time}`),
              i.clientDni,
              i.clientName,
              i.operationCode,
              i.advisorName,
              i.classification,
              i.result,
            ]),
        };
      case 'Promesas de pago':
        return {
          headers: ['Cliente', 'DNI', 'Operación', 'Comprometida', 'Monto', 'Asesor', 'Estado'],
          rows: promises
            .filter((p) => matchPort(p.portfolio) && matchAdv(p.advisorId))
            .map((p) => [
              p.clientName,
              p.clientDni,
              p.operationCode,
              formatDatePE(p.committedDate),
              formatMoneyOrEmpty(p.amount, p.currency),
              p.advisorName,
              p.status,
            ]),
        };
      case 'Pagos':
        return {
          headers: ['Fecha', 'Cliente', 'DNI', 'Operación', 'Monto', 'Transacción', 'Estado'],
          rows: payments
            .filter((p) => matchPort(p.portfolio) && matchAdv(p.advisorId))
            .map((p) => [
              formatDatePE(p.paymentDate),
              p.clientName,
              p.clientDni,
              p.operationCode,
              formatMoneyOrEmpty(p.amount, p.currency),
              p.transactionCode,
              p.status,
            ]),
        };
      case 'Clientes':
        return {
          headers: ['DNI', 'Cliente', 'Cartera', 'Entidad', 'Asesor', 'Operaciones', 'Deuda reportada'],
          rows: apiClients
            .filter((c) => matchPort(c.portfolio))
            .map((c) => [
              c.documentNumber,
              c.fullName,
              c.portfolio,
              c.entity,
              c.advisor,
              String(c.operationsCount),
              formatMoneyOrEmpty(c.debt, 'PEN'),
            ]),
        };
      case 'Importaciones':
        return {
          headers: ['Fecha', 'Archivo', 'Tipo', 'Cartera', 'Válidos/Total', 'Estado'],
          rows: imports
            .filter((i) => matchPort(i.portfolio))
            .map((i) => [
              i.date,
              i.fileName,
              i.importType,
              i.portfolio,
              `${i.validRows}/${i.totalRows}`,
              i.status,
            ]),
        };
      case 'Alertas':
        return {
          headers: ['Fecha', 'Tipo', 'Prioridad', 'Título', 'Módulo', 'Estado'],
          rows: alerts.map((a) => [
            a.createdAt,
            a.type,
            a.priority,
            a.title,
            a.relatedModule,
            a.status,
          ]),
        };
      default:
        return {
          headers: ['Cartera', 'Gestiones (muestra)', 'Promesas', 'Pagos', 'Alertas activas'],
          rows: portfolios
            .filter((p) => matchPort(p.name))
            .map((p) => [
              p.name,
              String(interactions.filter((i) => i.portfolio === p.name).length),
              String(promises.filter((pr) => pr.portfolio === p.name).length),
              String(payments.filter((pa) => pa.portfolio === p.name).length),
              String(alerts.filter((al) => al.status === 'Activa').length),
            ]),
        };
    }
  }, [
    reportType,
    portfolioFilter,
    advisorFilter,
    dateFrom,
    dateTo,
    portfolios,
    advisors,
    interactions,
    promises,
    payments,
    imports,
    alerts,
    apiClients,
  ]);

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    const slug = reportType.toLowerCase().replace(/\s+/g, '_');
    downloadCsvFile(`escall_${slug}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    setFeedback(`CSV "${reportType}" descargado con ${rows.length} fila(s) filtradas.`);
    setTimeout(() => setFeedback(''), 4000);
  };

  const handleGeneratePdf = () => {
    if (rows.length === 0) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId) ?? templates[0];
    const docCode = `DOC-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const variables: Record<string, string> = {
      '${tipo_reporte}': reportType,
      '${cartera}': portfolioFilter === 'ALL' ? 'Todas las carteras' : portfolioFilter,
      '${asesor}': advisorFilter === 'ALL' ? 'Todos los asesores' : advisorFilter,
      '${rango_fechas}': `${dateFrom} a ${dateTo}`,
      '${registros_incluidos}': String(rows.length),
      '${fecha_generacion}': nowStr,
      '${usuario_generador}': session.name,
    };

    const blob = generateLocalPdfBlob({
      title: `ESCALL Control — ${reportType}`,
      code: docCode,
      documentType: tpl?.documentType ?? 'Reporte ejecutivo',
      templateName: tpl ? `${tpl.name} (v${tpl.version})` : 'Reporte estándar',
      variables,
      tableHeaders: headers,
      tableRows: rows,
    });
    triggerBlobDownload(blob, `${docCode}_${reportType.replace(/\s+/g, '_')}.pdf`);

    const docRecord: GeneratedDocumentRecord = {
      id: `doc-${Date.now()}`,
      code: docCode,
      documentType: (tpl?.documentType ?? 'Reporte ejecutivo') as DocumentTemplateType,
      templateId: tpl?.id ?? 'tpl-demo-03',
      templateName: tpl?.name ?? 'Reporte Ejecutivo de Cobranzas',
      templateVersion: tpl?.version ?? '2.0',
      generatedBy: session.name,
      createdAt: nowStr,
      format: 'PDF',
      engine: 'Motor local (jsPDF - Demostración)',
      status: 'Completado',
      errorMessage: null,
      variablesPayload: variables,
      isDemo: true,
    };
    addGeneratedDocument(docRecord);
    setFeedback(`Reporte ${docCode} descargado en PDF y registrado en Historial documental.`);
    setTimeout(() => setFeedback(''), 4000);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Reportes</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            disabled={rows.length === 0}
            onClick={handleExportCsv}
          >
            <Icon name="download" width={16} height={16} />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            className="btn-primary-action"
            disabled={rows.length === 0}
            onClick={handleGeneratePdf}
          >
            <Icon name="fileText" width={16} height={16} />
            <span>Descargar PDF</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="module-toolbar-card" aria-label="Configuración de reporte">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Tipo de reporte</span>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportKind)}
            >
              {REPORT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Desde</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Hasta</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas</option>
              {portfolios.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Asesor</span>
            <select
              value={advisorFilter}
              onChange={(e) => setAdvisorFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              {advisors.map((a) => (
                <option key={a.advisorId} value={a.advisorId}>
                  {a.advisorName}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Plantilla documental</span>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
            >
              {templates
                .filter((t) => t.status === 'Activa')
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (v{t.version})
                  </option>
                ))}
            </select>
          </label>
        </div>
      </section>

      <section className="module-card" aria-labelledby="report-preview-title">
        <div className="module-card-header">
          <h2 id="report-preview-title" className="module-card-title">
            Vista previa · {reportType} ({rows.length})
          </h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={idx}>
                  {r.map((cell, ci) => (
                    <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={headers.length} className="table-empty-cell">
                    No hay registros para exportar con los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
