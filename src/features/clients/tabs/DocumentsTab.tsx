import { Icon } from '../../../components/Icon';
import { useDemoStore } from '../../../context/DemoStoreContext';
import { useAppRouter } from '../../../router/RouterContext';
import {
  generateLocalDocxBlob,
  generateLocalPdfBlob,
  triggerBlobDownload,
} from '../../../utils/documentEngine';
import type { ClientDocument } from '../types/client.types';

export interface DocumentsTabProps {
  documents: ClientDocument[];
  clientName: string;
}

export function DocumentsTab({ documents, clientName }: DocumentsTabProps) {
  const { generatedDocuments } = useDemoStore();
  const { navigate } = useAppRouter();

  const clientDocs = generatedDocuments.filter(
    (d) =>
      d.clientName?.toUpperCase() === clientName.toUpperCase()
  );

  const totalCount = clientDocs.length + documents.length;

  const handleDownload = async (doc: (typeof clientDocs)[number]) => {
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
  };

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar">
        <h2>Documentos ({totalCount})</h2>
        <button
          type="button"
          className="btn-secondary-outline"
          onClick={() => navigate('/plantillas-documentales')}
        >
          <Icon name="fileText" width={15} height={15} />
          <span>Plantillas documentales</span>
        </button>
      </div>

      {clientDocs.length > 0 ? (
        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Plantilla / Tipo</th>
                <th>Operación</th>
                <th>Fecha</th>
                <th>Formato</th>
                <th>Motor</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {clientDocs.map((doc) => (
                <tr key={doc.id}>
                  <td className="mono-cell">{doc.code}</td>
                  <td>
                    <strong>{doc.templateName}</strong>
                    <div className="cell-subtext">{doc.documentType}</div>
                  </td>
                  <td className="mono-cell">{doc.operationCode ?? 'Sin información'}</td>
                  <td className="mono-cell">{doc.createdAt}</td>
                  <td>{doc.format}</td>
                  <td>{doc.engine}</td>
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
                    {doc.status === 'Completado' ? (
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => handleDownload(doc)}
                      >
                        Descargar {doc.format}
                      </button>
                    ) : (
                      <span className="cell-subtext">Error</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="documents-planned-card">
          <div className="documents-planned-header">
            <span className="documents-planned-icon" aria-hidden="true">
              <Icon name="fileText" width={24} height={24} />
            </span>
            <div>
              <h3>Sin documentos generados para este cliente</h3>
              <p>
                Puedes generar una Ficha Integral o Constancia Interna de Pago desde{' '}
                <strong>Plantillas documentales</strong> o el módulo <strong>Pagos</strong>, y
                aparecerán automáticamente aquí.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
