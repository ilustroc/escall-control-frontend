import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import type { GeneratedDocumentRecord } from '../../types/domain';
import {
  generateLocalDocxBlob,
  generateLocalPdfBlob,
  triggerBlobDownload,
} from '../../utils/documentEngine';
import { formatDatePE } from '../../utils/formatters';
import { isApiMode } from '../../services/apiConfig';
import { documentService } from '../../services/documentService';

function formatEngineLabel(engine: string): string {
  if (engine.includes('iLovePDF')) return 'iLovePDF API';
  if (engine === 'PHPWord') return 'PHPWord';
  if (engine.includes('DOCX')) return 'Generador Word local';
  return 'Generador PDF local';
}

export function DocumentHistoryPage() {
  const { generatedDocuments, updateGeneratedDocument } = useDemoStore();
  const { navigate } = useAppRouter();
  const [engineFilter, setEngineFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<GeneratedDocumentRecord | null>(null);
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(
    () =>
      generatedDocuments.filter((d) => {
        if (engineFilter === 'LOCAL' && !d.engine.includes('Motor local')) return false;
        if (engineFilter === 'ILOVEPDF' && !d.engine.includes('iLovePDF')) return false;
        if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
        return true;
      }),
    [generatedDocuments, engineFilter, statusFilter]
  );

  const handleDownload = async (doc: GeneratedDocumentRecord) => {
    if (isApiMode()) {
      try {
        triggerBlobDownload(await documentService.download(doc.id), `${doc.code}.${doc.format.toLowerCase()}`);
        setFeedback(`${doc.code}.${doc.format.toLowerCase()} descargado.`);
      } catch (err) {
        setFeedback(err instanceof Error ? err.message : 'No se pudo descargar el documento.');
      }
      return;
    }
    if (doc.format === 'PDF') {
      const blob = generateLocalPdfBlob({
        title: doc.templateName,
        code: doc.code,
        documentType: doc.documentType,
        templateName: `${doc.templateName} (v${doc.templateVersion})`,
        variables: doc.variablesPayload,
      });
      triggerBlobDownload(blob, `${doc.code}.pdf`);
    } else {
      const blob = await generateLocalDocxBlob({
        title: doc.templateName,
        code: doc.code,
        documentType: doc.documentType,
        templateName: `${doc.templateName} (v${doc.templateVersion})`,
        variables: doc.variablesPayload,
      });
      triggerBlobDownload(blob, `${doc.code}.docx`);
    }
    setFeedback(`${doc.code}.${doc.format.toLowerCase()} descargado.`);
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleRetryWithLocal = (doc: GeneratedDocumentRecord) => {
    if (isApiMode()) {
      setFeedback('Abra la plantilla y vuelva a generar el documento. El detalle del error se muestra aquí.');
      return;
    }
    const blob = generateLocalPdfBlob({
      title: doc.templateName,
      code: doc.code,
      documentType: doc.documentType,
      templateName: `${doc.templateName} (v${doc.templateVersion})`,
      variables: doc.variablesPayload,
    });
    triggerBlobDownload(blob, `${doc.code}.pdf`);

    updateGeneratedDocument(doc.id, {
      engine: 'Motor local (jsPDF - Demostración)',
      status: 'Completado',
      errorMessage: null,
    });
    setFeedback(`Documento ${doc.code} generado con el motor PDF local.`);
    setSelected(null);
    setTimeout(() => setFeedback(''), 3500);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Historial documental</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => navigate('/plantillas-documentales')}
          >
            <Icon name="fileText" width={16} height={16} />
            <span>Plantillas</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="module-toolbar-card">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Motor</span>
            <select
              value={engineFilter}
              onChange={(e) => setEngineFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="LOCAL">Generador local</option>
              <option value="ILOVEPDF">iLovePDF</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="Completado">Completado</option>
              <option value="Error">Error</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card">
        <div className="module-card-header">
          <h2 className="module-card-title">Documentos ({filtered.length})</h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Plantilla</th>
                <th>Versión</th>
                <th>Usuario</th>
                <th>Fecha</th>
                <th>Formato</th>
                <th>Motor</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.id}>
                  <td className="mono-cell">
                    <strong>{doc.code}</strong>
                  </td>
                  <td>{doc.documentType}</td>
                  <td>
                    {doc.templateName}
                    {doc.clientName && (
                      <div className="cell-subtext">{doc.clientName}</div>
                    )}
                  </td>
                  <td>v{doc.templateVersion}</td>
                  <td>{doc.generatedBy}</td>
                  <td className="mono-cell">{formatDatePE(doc.createdAt)}</td>
                  <td>{doc.format}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        doc.engine.includes('iLovePDF')
                          ? 'status-pill--warning'
                          : 'status-pill--info'
                      }`}
                    >
                      {formatEngineLabel(doc.engine)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        doc.status === 'Completado'
                          ? 'status-pill--success'
                          : 'status-pill--error'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => setSelected(doc)}
                      >
                        Detalle
                      </button>
                      {doc.status === 'Completado' ? (
                        <button
                          type="button"
                          className="table-action-link"
                          onClick={() => handleDownload(doc)}
                        >
                          Descargar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="table-action-link table-action-link--success"
                          onClick={() => handleRetryWithLocal(doc)}
                        >
                          {isApiMode() ? 'Ver error' : 'Reintentar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="doc-hist-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="doc-hist-detail-title">{selected.code}</h2>
                <p className="cell-subtext">
                  {selected.templateName} · v{selected.templateVersion}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle documental"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-grid-2">
              <div>
                <span className="detail-label">Motor</span>
                <p>{formatEngineLabel(selected.engine)}</p>
              </div>
              <div>
                <span className="detail-label">Estado</span>
                <p>{selected.status}</p>
              </div>
              <div>
                <span className="detail-label">Usuario</span>
                <p>{selected.generatedBy}</p>
              </div>
              <div>
                <span className="detail-label">Fecha</span>
                <p className="mono-cell">{formatDatePE(selected.createdAt)}</p>
              </div>
            </div>

            {selected.errorMessage && (
              <div className="inline-feedback inline-feedback--error" role="alert">
                <span>{selected.errorMessage}</span>
              </div>
            )}

            <div className="detail-box-full">
              <span className="detail-label">Variables aplicadas</span>
              <ul className="compact-error-list">
                {Object.entries(selected.variablesPayload).map(([k, v]) => (
                  <li key={k}>
                    <code>{k}</code>: {v}
                  </li>
                ))}
              </ul>
            </div>

            <footer className="modal-footer">
              {selected.status === 'Completado' ? (
                <button
                  type="button"
                  className="btn-primary-action"
                  onClick={() => handleDownload(selected)}
                >
                  <Icon name="download" width={16} height={16} />
                  <span>Descargar {selected.format}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary-action"
                  onClick={() => handleRetryWithLocal(selected)}
                >
                  <Icon name="refresh" width={16} height={16} />
                  <span>{isApiMode() ? 'Ver indicación' : 'Reintentar con motor local'}</span>
                </button>
              )}
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setSelected(null)}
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
