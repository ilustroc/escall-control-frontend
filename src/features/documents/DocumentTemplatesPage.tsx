import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import { documentService } from '../../services/documentService';
import type {
  DocumentGenStatus,
  DocumentTemplateRecord,
  DocumentTemplateType,
  GeneratedDocumentRecord,
} from '../../types/domain';
import {
  DYNAMIC_TEMPLATE_VARIABLES,
  generateLocalDocxBlob,
  generateLocalPdfBlob,
  inspectDocxTemplateFile,
  triggerBlobDownload,
} from '../../utils/documentEngine';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

interface TemplateClientOption {
  id: string;
  documentNumber: string;
  fullName: string;
  portfolio: string;
  operationCode: string;
  advisorName: string;
  reportedDebt: number | null;
}

const TEMPLATE_TYPES: DocumentTemplateType[] = [
  'Reporte ejecutivo',
  'Ficha integral del cliente',
  'Constancia interna de pago',
  'Reporte de gestiones',
  'Informe de importaciones',
  'Reporte de rendimiento',
  'Informe de promesas de pago',
];

const PROGRESS_MAP: Record<DocumentGenStatus, number> = {
  Pendiente: 10,
  'Procesando plantilla': 35,
  'Generando Word': 65,
  'Convirtiendo a PDF': 85,
  Completado: 100,
  Error: 0,
};

export function DocumentTemplatesPage({ session }: { session: Session }) {
  const { templates, addTemplate, updateTemplate, addGeneratedDocument, reloadStore } = useDemoStore();
  const { navigate } = useAppRouter();
  const docxInputRef = useRef<HTMLInputElement>(null);

  const [typeFilter, setTypeFilter] = useState('ALL');
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState<DocumentTemplateType>('Constancia interna de pago');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadedBase64, setUploadedBase64] = useState<string | undefined>(undefined);
  const [detectedVars, setDetectedVars] = useState<string[]>([]);
  const [docxPreviewText, setDocxPreviewText] = useState('');
  const [uploadError, setUploadError] = useState('');

  const [versionModalTpl, setVersionModalTpl] = useState<DocumentTemplateRecord | null>(null);

  const [genTpl, setGenTpl] = useState<DocumentTemplateRecord | null>(null);
  const [clientOptions, setClientOptions] = useState<TemplateClientOption[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [clientSearch, setClientSearch] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState<DocumentGenStatus>('Pendiente');

  useEffect(() => {
    if (!genTpl || !isApiMode() || clientSearch.trim().length < 2) {
      setClientOptions([]);
      return;
    }
    let active = true;
    const timer = setTimeout(() => void apiFetch<{ data: Array<Record<string, unknown>> }>(`/api/clients?per_page=20&search=${encodeURIComponent(clientSearch.trim())}`)
      .then((res) => {
        if (!active) return;
        const mapped: TemplateClientOption[] = (res.data ?? []).map((c) => ({
          id: String(c.id ?? ''),
          documentNumber: String(c.documentNumber ?? '—'),
          fullName: String(c.fullName ?? 'Sin información'),
          portfolio: String(c.portfolioName ?? 'Sin cartera'),
          operationCode: String(c.primaryOperationCode ?? 'Sin información'),
          advisorName: String(c.assignedAdvisorName ?? 'Sin asignar'),
          reportedDebt: c.reportedTotalDebt !== null && c.reportedTotalDebt !== undefined ? Number(c.reportedTotalDebt) : null,
        }));
        setClientOptions(mapped);
      })
      .catch(() => {
        if (active) setClientOptions([]);
      }), 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [genTpl, clientSearch]);
  const [genError, setGenError] = useState('');
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);
  const [lastPdfBlob, setLastPdfBlob] = useState<Blob | null>(null);
  const [lastDocxBlob, setLastDocxBlob] = useState<Blob | null>(null);
  const [lastDocCode, setLastDocCode] = useState('');

  const filteredTemplates = templates.filter(
    (t) => typeFilter === 'ALL' || t.documentType === typeFilter
  );

  const handleCopyVariable = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopiedVar(token);
      setTimeout(() => setCopiedVar(null), 1800);
    } catch {
      setFeedback(`Copie manualmente: ${token}`);
    }
  };

  const openCreateModal = (tpl?: DocumentTemplateRecord) => {
    setUploadError('');
    setUploadedFile(null);
    setDocxPreviewText('');
    if (tpl) {
      setEditingId(tpl.id);
      setFormName(tpl.name);
      setFormCode(tpl.code);
      setFormDesc(tpl.description);
      setFormType(tpl.documentType);
      setUploadedFileName(tpl.fileName);
      setUploadedBase64(tpl.docxBase64);
      setDetectedVars(tpl.detectedVariables);
    } else {
      setEditingId(null);
      setFormName('');
      setFormCode(`TPL-DOC-${String(templates.length + 1).padStart(2, '0')}`);
      setFormDesc('');
      setFormType('Constancia interna de pago');
      setUploadedFileName('');
      setUploadedBase64(undefined);
      setDetectedVars(['${cliente_nombre}', '${cliente_dni}', '${fecha_generacion}']);
    }
    setShowCreateModal(true);
  };

  const handleDocxFileSelect = async (file: File) => {
    setUploadError('');
    if (!file.name.toLowerCase().endsWith('.docx')) {
      setUploadError('Seleccione un archivo Word (.docx).');
      return;
    }
    try {
      const inspected = await inspectDocxTemplateFile(file);
      setUploadedFile(file);
      setUploadedFileName(file.name);
      setUploadedBase64(inspected.base64);
      setDetectedVars(
        inspected.variables.length > 0
          ? inspected.variables
          : ['${cliente_nombre}', '${cliente_dni}', '${fecha_generacion}']
      );
      setDocxPreviewText(inspected.previewText);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'No se pudo procesar el archivo .docx.'
      );
    }
  };

  const handleSaveTemplate = async (event: FormEvent) => {
    event.preventDefault();
    if (!formName.trim() || !formCode.trim()) {
      setUploadError('Complete el nombre y código de la plantilla.');
      return;
    }

    if (isApiMode()) {
      if (!editingId && !uploadedFile) {
        setUploadError('Seleccione el archivo DOCX original antes de guardar.');
        return;
      }
      if (editingId && templates.find((item) => item.id === editingId)?.fileExists === false && !uploadedFile) {
        setUploadError('Esta plantilla no tiene archivo físico. Seleccione el DOCX original para repararla.');
        return;
      }
      setSaving(true);
      setUploadError('');
      try {
        const saved = await documentService.saveTemplate({
          id: editingId ?? undefined,
          code: formCode.trim(),
          name: formName.trim(),
          description: formDesc.trim(),
          documentType: formType,
          file: uploadedFile ?? undefined,
        });
        reloadStore();
        setShowCreateModal(false);
        setFeedback(`Plantilla ${saved.code} guardada (v${saved.version}).`);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'No se pudo guardar el archivo Word.');
      } finally {
        setSaving(false);
      }
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const fileName = uploadedFileName || `${formCode.toLowerCase()}_v1.0.docx`;

    if (editingId) {
      const existing = templates.find((t) => t.id === editingId);
      if (!existing) return;
      const nextNum = (parseFloat(existing.version) + 0.1).toFixed(1);
      updateTemplate(editingId, {
        name: formName.trim(),
        code: formCode.trim(),
        description: formDesc.trim() || existing.description,
        documentType: formType,
        fileName,
        version: nextNum,
        updatedAt: today,
        responsibleUser: session.name,
        detectedVariables: detectedVars,
        docxBase64: uploadedBase64,
        versions: [
          {
            version: nextNum,
            updatedAt: today,
            author: session.name,
            notes: 'Actualización de plantilla.',
            fileName,
          },
          ...existing.versions,
        ],
      });
      setFeedback(`Plantilla ${formCode} actualizada a v${nextNum}.`);
    } else {
      const created: DocumentTemplateRecord = {
        id: `TPL-${String(Date.now()).slice(-4)}`,
        code: formCode.trim(),
        name: formName.trim(),
        description: formDesc.trim() || 'Plantilla corporativa Word.',
        documentType: formType,
        fileName,
        version: '1.0',
        createdAt: today,
        updatedAt: today,
        responsibleUser: session.name,
        status: 'Activa',
        detectedVariables: detectedVars,
        docxBase64: uploadedBase64,
        versions: [
          {
            version: '1.0',
            updatedAt: today,
            author: session.name,
            notes: 'Carga inicial.',
            fileName,
          },
        ],
        isDemo: true,
      };
      addTemplate(created);
      setFeedback(`Plantilla "${created.name}" creada.`);
    }

    setShowCreateModal(false);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleDownloadTemplateDocx = async (tpl: DocumentTemplateRecord) => {
    if (isApiMode()) {
      try {
        triggerBlobDownload(await documentService.downloadTemplate(tpl.id), tpl.fileName);
      } catch (err) {
        setFeedback(err instanceof Error ? err.message : 'Archivo original no disponible.');
      }
      return;
    }
    const sampleVars: Record<string, string> = {};
    tpl.detectedVariables.forEach((v) => {
      sampleVars[v] = v;
    });
    const blob = await generateLocalDocxBlob({
      title: tpl.name,
      code: tpl.code,
      documentType: tpl.documentType,
      templateName: `${tpl.name} (v${tpl.version})`,
      variables: sampleVars,
      docxBase64: tpl.docxBase64,
    });
    triggerBlobDownload(blob, tpl.fileName);
  };

  const openGenerator = (tpl: DocumentTemplateRecord) => {
    if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
    setPreviewPdfUrl(null);
    setLastPdfBlob(null);
    setLastDocxBlob(null);
    setGenError('');
    setGenStatus('Pendiente');
    setLastDocCode('');
    setSelectedClientId('');
    setClientSearch('');
    setGenTpl(tpl);
  };

  const buildVariablesForClient = (clientId: string): Record<string, string> => {
    const client = clientOptions.find((c) => c.id === clientId) ?? clientOptions[0];
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    return {
      '${cliente_nombre}': client?.fullName ?? 'Sin información',
      '${cliente_dni}': client?.documentNumber ?? 'Sin información',
      '${operacion}': client?.operationCode ?? 'Sin información',
      '${cartera}': client?.portfolio ?? 'Sin información',
      '${asesor}': client?.advisorName ?? 'Sin información',
      '${saldo_pendiente}': formatMoneyOrEmpty(client?.reportedDebt ?? null, 'PEN'),
      '${monto_pagado}': 'Sin información',
      '${fecha_pago}': 'Sin información',
      '${fecha_generacion}': formatDatePE(nowStr),
      '${usuario_generador}': session.name,
    };
  };

  const handleRunLocalGeneration = async (format: 'DOCX' | 'PDF' = 'PDF', synthetic = false) => {
    if (!genTpl) return;
    setGenError('');
    if (isApiMode()) {
      if (!synthetic && !selectedClientId) {
        setGenStatus('Error');
        setGenError('Busque y seleccione un cliente, o use Probar plantilla con datos sintéticos.');
        return;
      }
      setGenerating(true);
      setLastDocxBlob(null);
      setLastPdfBlob(null);
      setLastDocCode('');
      if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
      setPreviewPdfUrl(null);
      setGenStatus(format === 'PDF' ? 'Convirtiendo a PDF' : 'Generando Word');
      try {
        const record = await documentService.generate(genTpl.id, format, selectedClientId, synthetic);
        const docx = await documentService.download(record.id, 'DOCX');
        setLastDocxBlob(docx);
        setLastDocCode(record.code);
        if (format === 'PDF') {
          const pdf = await documentService.download(record.id, 'PDF');
          setLastPdfBlob(pdf);
          if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
          setPreviewPdfUrl(URL.createObjectURL(pdf));
        } else {
          setLastPdfBlob(null);
          if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
          setPreviewPdfUrl(null);
        }
        setGenStatus('Completado');
        reloadStore();
      } catch (err) {
        setGenStatus('Error');
        setGenError(err instanceof Error ? err.message : 'No se pudo generar el documento. Reintente.');
      } finally {
        setGenerating(false);
      }
      return;
    }
    const client = clientOptions.find((c) => c.id === selectedClientId) ?? clientOptions[0];
    if (!client) {
      setGenError('Seleccione un cliente válido para generar el documento.');
      return;
    }
    const vars = buildVariablesForClient(client.id);
    const code = `DOC-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    setLastDocCode(code);

    try {
      setGenStatus('Procesando plantilla');
      await new Promise((r) => setTimeout(r, 240));

      setGenStatus('Generando Word');
      const docxBlob = await generateLocalDocxBlob({
        title: genTpl.name,
        code,
        documentType: genTpl.documentType,
        templateName: `${genTpl.name} (v${genTpl.version})`,
        variables: vars,
        docxBase64: genTpl.docxBase64,
      });
      setLastDocxBlob(docxBlob);
      await new Promise((r) => setTimeout(r, 240));

      setGenStatus('Convirtiendo a PDF');
      const pdfBlob = generateLocalPdfBlob({
        title: genTpl.name,
        code,
        documentType: genTpl.documentType,
        templateName: `${genTpl.name} (v${genTpl.version})`,
        variables: vars,
      });
      setLastPdfBlob(pdfBlob);

      if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
      setPreviewPdfUrl(URL.createObjectURL(pdfBlob));

      await new Promise((r) => setTimeout(r, 180));
      setGenStatus('Completado');

      const record: GeneratedDocumentRecord = {
        id: `DOC-${String(Date.now()).slice(-4)}`,
        code,
        documentType: genTpl.documentType,
        templateId: genTpl.id,
        templateName: genTpl.name,
        templateVersion: genTpl.version,
        generatedBy: session.name,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        format: 'PDF',
        engine: 'Motor local (jsPDF - Demostración)',
        status: 'Completado',
        clientId: client.id,
        clientName: client.fullName,
        operationCode: client.operationCode,
        errorMessage: null,
        variablesPayload: vars,
        isDemo: !isApiMode(),
      };
      addGeneratedDocument(record);
    } catch (err) {
      setGenStatus('Error');
      setGenError(
        err instanceof Error ? err.message : 'No se pudo generar el documento.'
      );
    }
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Plantillas documentales</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => navigate('/historial-documental')}
          >
            <Icon name="folderClock" width={16} height={16} />
            <span>Historial documental</span>
          </button>
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => openCreateModal()}
          >
            <Icon name="plus" width={16} height={16} />
            <span>Nueva plantilla</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="module-card" aria-labelledby="templates-list-title">
        <div className="module-card-header">
          <h2 id="templates-list-title" className="module-card-title">
            Plantillas ({filteredTemplates.length})
          </h2>

          <label className="filter-field">
            <span>Tipo</span>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="ALL">Todos</option>
              {TEMPLATE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plantilla</th>
                <th>Tipo de documento</th>
                <th>Versión</th>
                <th>Actualización</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredTemplates.map((tpl) => (
                <tr key={tpl.id}>
                  <td>
                    <strong>{tpl.name}</strong>
                    <div className="cell-subtext mono-cell">{tpl.code}</div>
                    {isApiMode() && tpl.fileExists === false && <div className="cell-subtext">Archivo Word pendiente de carga</div>}
                  </td>
                  <td>{tpl.documentType}</td>
                  <td>
                    <button
                      type="button"
                      className="table-action-link"
                      onClick={() => setVersionModalTpl(tpl)}
                    >
                      v{tpl.version}
                    </button>
                  </td>
                  <td className="mono-cell">{formatDatePE(tpl.updatedAt)}</td>
                  <td>{tpl.responsibleUser}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        tpl.status === 'Activa'
                          ? 'status-pill--success'
                          : 'status-pill--neutral'
                      }`}
                    >
                      {tpl.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => openGenerator(tpl)}
                      >
                        Generar
                      </button>
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => openCreateModal(tpl)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => handleDownloadTemplateDocx(tpl)}
                      >
                        Descargar
                      </button>
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() =>
                          updateTemplate(tpl.id, {
                            status: tpl.status === 'Activa' ? 'Inactiva' : 'Activa',
                          })
                        }
                      >
                        {tpl.status === 'Activa' ? 'Desactivar' : 'Activar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="module-card" aria-labelledby="variables-catalog-title">
        <div className="module-card-header">
          <h2 id="variables-catalog-title" className="module-card-title">
            Variables dinámicas
          </h2>
        </div>

        <div className="variables-grid">
          {DYNAMIC_TEMPLATE_VARIABLES.map((v) => (
            <div key={v.token} className="variable-chip-card">
              <div className="variable-chip-top">
                <code className="variable-code">{v.token}</code>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => handleCopyVariable(v.token)}
                >
                  <Icon
                    name={copiedVar === v.token ? 'check' : 'copy'}
                    width={13}
                    height={13}
                  />
                  <span>{copiedVar === v.token ? 'Copiada' : 'Copiar'}</span>
                </button>
              </div>
              <strong>{v.label}</strong>
            </div>
          ))}
        </div>
      </section>

      {showCreateModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowCreateModal(false)}
        >
          <section
            className="modal-panel modal-panel--lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tpl-form-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <h2 id="tpl-form-title">
                {editingId ? 'Editar plantilla' : 'Nueva plantilla Word (.docx)'}
              </h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar formulario de plantilla"
                onClick={() => setShowCreateModal(false)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <form className="modal-form" onSubmit={handleSaveTemplate}>
              <div className="detail-grid-2">
                <label className="filter-field">
                  <span>Nombre *</span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Carta de Recordatorio"
                  />
                </label>

                <label className="filter-field">
                  <span>Código *</span>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="TPL-REC-01"
                  />
                </label>

                <label className="filter-field">
                  <span>Tipo de documento</span>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as DocumentTemplateType)}
                  >
                    {TEMPLATE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="filter-field">
                  <span>Archivo Word (.docx)</span>
                  <input
                    ref={docxInputRef}
                    type="file"
                    accept=".docx"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleDocxFileSelect(f);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    onClick={() => docxInputRef.current?.click()}
                  >
                    <Icon name="upload" width={15} height={15} />
                    <span>{uploadedFileName || 'Seleccionar .docx'}</span>
                  </button>
                </div>
              </div>

              <label className="filter-field">
                <span>Descripción</span>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </label>

              {detectedVars.length > 0 && (
                <div className="detail-box-full">
                  <span className="detail-label">
                    Variables detectadas ({detectedVars.length})
                  </span>
                  <div className="chip-wrap">
                    {detectedVars.map((v) => (
                      <code key={v} className="variable-code">
                        {v}
                      </code>
                    ))}
                  </div>
                </div>
              )}

              {docxPreviewText && (
                <div className="detail-box-full">
                  <span className="detail-label">Extracto del documento</span>
                  <p className="cell-subtext">{docxPreviewText}</p>
                </div>
              )}

              {uploadError && (
                <div className="inline-feedback inline-feedback--error" role="alert">
                  <span>{uploadError}</span>
                </div>
              )}

              <footer className="modal-footer">
                <button type="submit" className="btn-primary-action" disabled={saving}>
                  <Icon name="check" width={16} height={16} />
                  <span>{saving ? 'Guardando archivo…' : 'Guardar'}</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary-outline"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancelar
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {versionModalTpl && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setVersionModalTpl(null)}
        >
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="versions-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <h2 id="versions-modal-title">Versiones · {versionModalTpl.name}</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar versiones"
                onClick={() => setVersionModalTpl(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Versión</th>
                    <th>Fecha</th>
                    <th>Autor</th>
                    <th>Archivo</th>
                    <th>Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {versionModalTpl.versions.map((ver) => (
                    <tr key={ver.version}>
                      <td>
                        <strong>v{ver.version}</strong>
                      </td>
                      <td className="mono-cell">{formatDatePE(ver.updatedAt)}</td>
                      <td>{ver.author}</td>
                      <td className="mono-cell">{ver.fileName}</td>
                      <td>{ver.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setVersionModalTpl(null)}
              >
                Cerrar
              </button>
            </footer>
          </section>
        </div>
      )}

      {genTpl && (
        <div className="modal-backdrop" role="presentation" onClick={() => setGenTpl(null)}>
          <section
            className="modal-panel modal-panel--xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gen-doc-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="gen-doc-title">Generar documento · {genTpl.name}</h2>
                <p className="cell-subtext">
                  {genTpl.code} · v{genTpl.version}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar generador documental"
                onClick={() => setGenTpl(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="toolbar-filters-row" style={{ marginBottom: 14 }}>
              {isApiMode() && <label className="filter-field filter-field--grow">
                <span>Buscar cliente por nombre o DNI</span>
                <input value={clientSearch} onChange={(e) => { setClientSearch(e.target.value); setSelectedClientId(''); }} placeholder="Escriba al menos 2 caracteres" />
              </label>}
              <label className="filter-field filter-field--grow">
                <span>Cliente</span>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                >
                  {clientOptions.length === 0 && (
                    <option value="">{isApiMode() ? 'Busque un cliente' : 'Sin clientes'}</option>
                  )}
                  {clientOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.documentNumber} — {c.fullName} ({c.portfolio})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="btn-primary-action"
                onClick={() => void handleRunLocalGeneration('DOCX')}
                disabled={generating}
              >
                <Icon name="play" width={15} height={15} />
                <span>Generar Word</span>
              </button>

              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => void handleRunLocalGeneration('PDF')}
                disabled={generating}
              >
                <span>Generar PDF</span>
              </button>
              {isApiMode() && <button type="button" className="btn-secondary-outline" onClick={() => void handleRunLocalGeneration('PDF', true)} disabled={generating}>
                Probar plantilla
              </button>}
            </div>

            <div className="doc-progress-block" aria-live="polite">
              <div className="doc-progress-header">
                <span>
                  Estado: <strong>{genStatus}</strong>
                </span>
                <span>{PROGRESS_MAP[genStatus]}%</span>
              </div>
              <div className="bar-chart-track">
                <div
                  className="bar-chart-fill"
                  style={{
                    width: `${PROGRESS_MAP[genStatus]}%`,
                    background:
                      genStatus === 'Error'
                        ? 'var(--color-error)'
                        : genStatus === 'Completado'
                        ? 'var(--color-success)'
                        : 'var(--btn-primary-gradient)',
                  }}
                />
              </div>
            </div>

            {genError && (
              <div className="inline-feedback inline-feedback--error" role="alert">
                <Icon name="alertTriangle" width={16} height={16} />
                <span>{genError}</span>
              </div>
            )}

            {lastDocxBlob && !previewPdfUrl && (
              <div className="modal-footer">
                <button type="button" className="btn-primary-action" onClick={() => triggerBlobDownload(lastDocxBlob, `${lastDocCode}.docx`)}>
                  Descargar Word
                </button>
              </div>
            )}

            {previewPdfUrl && (
              <div className="pdf-preview-container">
                <div className="pdf-preview-bar">
                   <strong>Vista previa · {lastDocCode}</strong>
                  <div className="table-actions-inline">
                    {lastDocxBlob && (
                      <button
                        type="button"
                        className="btn-secondary-outline"
                        onClick={() =>
                          triggerBlobDownload(lastDocxBlob, `${lastDocCode}.docx`)
                        }
                      >
                        <Icon name="download" width={14} height={14} />
                        <span>Descargar Word</span>
                      </button>
                    )}
                    {lastPdfBlob && (
                      <button
                        type="button"
                        className="btn-primary-action"
                        onClick={() =>
                          triggerBlobDownload(lastPdfBlob, `${lastDocCode}.pdf`)
                        }
                      >
                        <Icon name="download" width={14} height={14} />
                        <span>Descargar PDF</span>
                      </button>
                    )}
                  </div>
                </div>
                <iframe
                  title={`Vista previa del PDF ${lastDocCode}`}
                  src={previewPdfUrl}
                  className="pdf-preview-iframe"
                />
              </div>
            )}

            <footer className="modal-footer">
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setGenTpl(null)}
              >
                Cerrar
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
