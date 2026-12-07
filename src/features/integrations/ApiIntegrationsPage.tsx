import { useState } from 'react';
import { useAccessibility } from '../../components/AccessibilityContext';
import { Icon } from '../../components/Icon';
import { documentService } from '../../services/documentService';
import { evaluateIntegrationsStatus } from '../../services/integrationsService';
import type { ApiIntegrationCardItem, IntegrationStatus } from '../../services/integrationsService';
import {
  requestBrowserNotificationPermission,
  sendBrowserNotification,
} from '../../services/notificationsService';

const STATUS_BADGE: Record<IntegrationStatus, string> = {
  Conectado: 'status-pill--success',
  Disponible: 'status-pill--info',
  'Sin configurar': 'status-pill--warning',
  'Sin conexión': 'status-pill--warning',
  'No compatible': 'status-pill--neutral',
  Error: 'status-pill--error',
};

export function ApiIntegrationsPage() {
  const [cards, setCards] = useState(evaluateIntegrationsStatus);
  const [testResult, setTestResult] = useState<{ text: string; ok: boolean } | null>(null);
  const [configModal, setConfigModal] = useState<ApiIntegrationCardItem | null>(null);
  const { speakText } = useAccessibility();

  const refreshAll = () => {
    setCards(evaluateIntegrationsStatus());
  };

  const handleTest = async (id: string) => {
    if (id === 'escall-rest') {
      setTestResult({
        ok: false,
        text: 'ESCALL API: sin conexión al servidor backend (entorno operando con almacenamiento local).',
      });
    } else if (id === 'alerts-api') {
      setTestResult({
        ok: true,
        text: 'Alertas API: adaptador local operativo. Pendiente enlace con servidor REST productivo.',
      });
    } else if (id === 'web-notifications') {
      const perm = await requestBrowserNotificationPermission();
      refreshAll();
      if (perm === 'granted') {
        sendBrowserNotification(
          'ESCALL Control',
          'Comprobación exitosa de Web Notifications API.'
        );
        setTestResult({
          ok: true,
          text: 'Web Notifications API: permiso concedido y notificación enviada.',
        });
      } else {
        setTestResult({
          ok: false,
          text: `Web Notifications API: estado actual "${perm}".`,
        });
      }
    } else if (id === 'ilovepdf-api') {
      const res = await documentService.requestILovePdfConversion('CHECK');
      setTestResult({
        ok: res.ok,
        text: res.ok
          ? 'iLovePDF API conectada.'
          : 'iLovePDF API: sin configurar en el servidor backend. Las claves privadas nunca se almacenan en el navegador.',
      });
    } else if (id === 'web-speech') {
      speakText('Comprobación de síntesis de voz en ESCALL Control.');
      setTestResult({
        ok: true,
        text: 'Web Speech API: lectura en voz alta ejecutada.',
      });
    } else if (id === 'clipboard-api') {
      try {
        await navigator.clipboard.writeText('ESCALL-CONTROL');
        setTestResult({
          ok: true,
          text: 'Clipboard API: acceso al portapapeles verificado.',
        });
      } catch {
        setTestResult({
          ok: false,
          text: 'Clipboard API: acceso restringido en este contexto.',
        });
      }
    }
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Integraciones API</h1>

        <div className="module-header-actions">
          <button type="button" className="btn-secondary-outline" onClick={refreshAll}>
            <Icon name="refresh" width={16} height={16} />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {testResult && (
        <div
          className={`inline-feedback ${
            testResult.ok ? 'inline-feedback--success' : 'inline-feedback--error'
          }`}
          role="status"
        >
          <Icon name={testResult.ok ? 'checkCircle' : 'alertTriangle'} width={16} height={16} />
          <span>{testResult.text}</span>
        </div>
      )}

      <div className="integrations-grid">
        {cards.map((card) => (
          <article key={card.id} className="integration-card">
            <div className="integration-card-header">
              <h2 className="integration-card-title">{card.name}</h2>
              <span className={`status-pill ${STATUS_BADGE[card.status]}`}>
                {card.status}
              </span>
            </div>

            <div className="cell-subtext">
              Última comprobación: <strong>{card.lastChecked}</strong>
            </div>

            <footer className="integration-card-footer">
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => setConfigModal(card)}
              >
                Configurar
              </button>
              {card.canTest ? (
                <button
                  type="button"
                  className="btn-secondary-outline"
                  onClick={() => handleTest(card.id)}
                >
                  Comprobar conexión
                </button>
              ) : (
                <span className="cell-subtext">Sin enlace</span>
              )}
            </footer>
          </article>
        ))}
      </div>

      {configModal && (
        <div className="modal-backdrop" role="presentation" onClick={() => setConfigModal(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="int-config-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="int-config-title">{configModal.name}</h2>
                <p className="cell-subtext">Estado actual: {configModal.status}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar configuración"
                onClick={() => setConfigModal(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-box-full" style={{ marginTop: 0 }}>
              <span className="detail-label">Configuración</span>
              <p>{configModal.configSummary}</p>
            </div>

            <div className="detail-box-full">
              <span className="detail-label">Detalle técnico</span>
              <p>{configModal.technicalDetails}</p>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setConfigModal(null)}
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
