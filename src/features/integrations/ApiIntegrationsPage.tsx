import { useCallback, useEffect, useState } from 'react';
import { useAccessibility } from '../../components/AccessibilityContext';
import { Icon } from '../../components/Icon';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import {
  convertTestDocumentILovePdf,
  deleteIntegrationCredentials,
  evaluateIntegrationsStatus,
  fetchAdminIntegrations,
  fetchIntegrationAudit,
  sendTestEmailBrevo,
  testAdminIntegration,
  updateAdminIntegration,
} from '../../services/integrationsService';
import type {
  AdminIntegrationSummary,
  ApiIntegrationCardItem,
  IntegrationAuditItem,
  IntegrationStatus,
  ManagedProvider,
} from '../../services/integrationsService';
import {
  requestBrowserNotificationPermission,
  sendBrowserNotification,
} from '../../services/notificationsService';

const STATUS_BADGE: Record<IntegrationStatus, string> = {
  Conectado: 'status-pill--success',
  Disponible: 'status-pill--info',
  Desactivado: 'status-pill--neutral',
  'Sin configurar': 'status-pill--warning',
  'Sin conexión': 'status-pill--warning',
  'No compatible': 'status-pill--neutral',
  Error: 'status-pill--error',
};

const ALERT_CATEGORIES = [
  { id: 'promesas', label: 'Promesas de pago' },
  { id: 'sincronizacion', label: 'Sincronización SP' },
  { id: 'importaciones', label: 'Importaciones' },
  { id: 'pagos', label: 'Pagos y conciliación' },
  { id: 'documentos', label: 'Documentos' },
];

const ALERT_PRIORITIES = ['Crítica', 'Alta', 'Media', 'Informativa'];
const ALERT_CHANNELS = [
  { id: 'interno', label: 'Centro interno' },
  { id: 'navegador', label: 'Web Notifications' },
  { id: 'correo', label: 'Correo (Brevo)' },
];

interface HealthResponse {
  status: string;
  database: string;
  databaseGuard: boolean;
  phpwordAvailable: boolean;
  ilovepdfConfigured: boolean;
  brevoConfigured?: boolean;
  timestamp: string;
}

export function ApiIntegrationsPage() {
  const [cards, setCards] = useState<ApiIntegrationCardItem[]>(evaluateIntegrationsStatus);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<{ text: string; ok: boolean } | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<'config' | 'audit'>('config');
  const [modalFeedback, setModalFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Estados del formulario de configuración (nunca precargan secretos)
  const [enabledFlag, setEnabledFlag] = useState(false);
  const [publicKeyInput, setPublicKeyInput] = useState('');
  const [secretKeyInput, setSecretKeyInput] = useState('');
  const [brevoApiKeyInput, setBrevoApiKeyInput] = useState('');
  const [senderNameInput, setSenderNameInput] = useState('ESCALL Control');
  const [senderEmailInput, setSenderEmailInput] = useState('');
  const [testRecipientEmail, setTestRecipientEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmConvert, setConfirmConvert] = useState(false);

  // Configuración de Alertas API
  const [alertCategories, setAlertCategories] = useState<string[]>([]);
  const [alertPriorities, setAlertPriorities] = useState<string[]>([]);
  const [alertChannels, setAlertChannels] = useState<string[]>([]);

  // Historial de auditoría del proveedor activo
  const [auditLogs, setAuditLogs] = useState<IntegrationAuditItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const { speakText } = useAccessibility();

  const selectedCard = cards.find((c) => c.id === selectedCardId) ?? null;

  const hydrateModalFromCard = useCallback((card: ApiIntegrationCardItem) => {
    setModalTab('config');
    setModalFeedback(null);
    setPublicKeyInput('');
    setSecretKeyInput('');
    setBrevoApiKeyInput('');
    setCurrentPassword('');
    setConfirmDelete(false);
    setConfirmConvert(false);
    setAuditLogs([]);

    if (card.managed) {
      setEnabledFlag(card.managed.enabled);
      const settings = card.managed.settings ?? {};
      if (card.provider === 'brevo') {
        setSenderNameInput(String(settings.sender_name ?? 'ESCALL Control'));
        setSenderEmailInput(String(settings.sender_email ?? ''));
      }
      if (card.provider === 'alerts') {
        setAlertCategories(
          Array.isArray(settings.enabled_categories)
            ? (settings.enabled_categories as string[])
            : ['promesas', 'sincronizacion', 'importaciones', 'pagos', 'documentos']
        );
        setAlertPriorities(
          Array.isArray(settings.enabled_priorities)
            ? (settings.enabled_priorities as string[])
            : ['Crítica', 'Alta', 'Media', 'Informativa']
        );
        setAlertChannels(
          Array.isArray(settings.channels) ? (settings.channels as string[]) : ['interno', 'navegador']
        );
      }
    }
  }, []);

  const refreshIntegrations = useCallback(async () => {
    const baseCards = evaluateIntegrationsStatus();
    if (!isApiMode()) {
      setCards(baseCards);
      setLatencyMs(null);
      return;
    }

    const t0 = performance.now();
    try {
      const [health, managedList] = await Promise.all([
        apiFetch<HealthResponse>('/api/health', { timeoutMs: 6000 }),
        fetchAdminIntegrations().catch(() => [] as AdminIntegrationSummary[]),
      ]);
      const elapsed = Math.round(performance.now() - t0);
      setLatencyMs(elapsed);
      const now = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });

      const managedByProvider = new Map<ManagedProvider, AdminIntegrationSummary>();
      managedList.forEach((item) => managedByProvider.set(item.provider, item));

      setCards(
        baseCards.map((c) => {
          if (c.id === 'escall-rest') {
            return {
              ...c,
              status: health.status === 'ok' ? 'Conectado' : 'Error',
              lastChecked: `${now} (${elapsed} ms)`,
              configSummary: `Base de datos: ${health.database} · DatabaseGuard: ${
                health.databaseGuard ? 'Activo' : 'Alerta'
              } · PHPWord: ${health.phpwordAvailable ? 'Disponible' : 'No instalado'}`,
            };
          }

          if (c.provider && managedByProvider.has(c.provider)) {
            const m = managedByProvider.get(c.provider)!;
            return {
              ...c,
              status: m.status,
              lastChecked: m.lastCheckedAt ?? (m.updatedAt ?? '—'),
              configurationSourceLabel: m.configurationSourceLabel,
              lockedByServer: m.lockedByServer,
              managed: m,
            };
          }

          if (c.id === 'ilovepdf-api') {
            return {
              ...c,
              status: health.ilovepdfConfigured ? 'Disponible' : 'Sin configurar',
              lastChecked: now,
            };
          }
          if (c.id === 'brevo-api') {
            return {
              ...c,
              status: health.brevoConfigured ? 'Disponible' : 'Sin configurar',
              lastChecked: now,
            };
          }
          return c;
        })
      );
    } catch {
      setLatencyMs(null);
      setCards(
        baseCards.map((c) =>
          c.id === 'escall-rest' || c.id === 'alerts-api'
            ? { ...c, status: 'Sin conexión' }
            : c
        )
      );
    }
  }, []);

  useEffect(() => {
    void refreshIntegrations();
  }, [refreshIntegrations]);

  const loadAudit = useCallback(async (provider: ManagedProvider) => {
    setAuditLoading(true);
    try {
      const items = await fetchIntegrationAudit(provider);
      setAuditLogs(items);
    } catch {
      setAuditLogs([]);
    } finally {
      setAuditLoading(false);
    }
  }, []);

  const handleOpenModal = (card: ApiIntegrationCardItem) => {
    setSelectedCardId(card.id);
    hydrateModalFromCard(card);
  };

  const handleCloseModal = () => {
    setSelectedCardId(null);
    setCurrentPassword('');
    setPublicKeyInput('');
    setSecretKeyInput('');
    setBrevoApiKeyInput('');
    setConfirmDelete(false);
    setConfirmConvert(false);
  };

  const handleTestCard = async (card: ApiIntegrationCardItem) => {
    setBusyAction(`test-${card.id}`);
    try {
      if (card.id === 'escall-rest') {
        if (!isApiMode()) {
          setTestResult({ ok: false, text: 'Entorno local sin servidor backend enlazado.' });
          return;
        }
        const t0 = performance.now();
        const health = await apiFetch<HealthResponse>('/api/health', { timeoutMs: 6000 });
        const ms = Math.round(performance.now() - t0);
        await refreshIntegrations();
        setTestResult({
          ok: health.status === 'ok',
          text: `ESCALL API operativa (${ms} ms) · Base de datos: ${health.database}.`,
        });
      } else if (card.provider && isApiMode()) {
        const res = await testAdminIntegration(card.provider);
        await refreshIntegrations();
        setTestResult({
          ok: res.ok,
          text: `${card.name}: ${res.message}${res.durationMs ? ` (${res.durationMs} ms)` : ''}`,
        });
        if (selectedCardId === card.id) {
          setModalFeedback({ ok: res.ok, text: res.message });
        }
      } else if (card.id === 'web-notifications') {
        const perm = await requestBrowserNotificationPermission();
        await refreshIntegrations();
        if (perm === 'granted') {
          sendBrowserNotification('ESCALL Control', 'Comprobación exitosa de Web Notifications API.');
          setTestResult({ ok: true, text: 'Web Notifications API: permiso concedido y notificación enviada.' });
        } else {
          setTestResult({ ok: false, text: `Web Notifications API: estado actual "${perm}".` });
        }
      } else if (card.id === 'web-speech') {
        speakText('Comprobación de síntesis de voz en ESCALL Control.');
        setTestResult({ ok: true, text: 'Web Speech API: lectura en voz alta ejecutada.' });
      } else if (card.id === 'clipboard-api') {
        await navigator.clipboard.writeText('ESCALL-CONTROL');
        setTestResult({ ok: true, text: 'Clipboard API: acceso al portapapeles verificado.' });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo completar la comprobación.';
      setTestResult({ ok: false, text: `${card.name}: ${msg}` });
      if (selectedCardId === card.id) {
        setModalFeedback({ ok: false, text: msg });
      }
      await refreshIntegrations();
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveConfig = async (provider: ManagedProvider) => {
    setBusyAction('save');
    setModalFeedback(null);
    try {
      const payload: Record<string, unknown> = { enabled: enabledFlag };

      if (provider === 'ilovepdf') {
        payload.current_password = currentPassword;
        if (publicKeyInput.trim() !== '') payload.public_key = publicKeyInput.trim();
        if (secretKeyInput.trim() !== '') payload.secret_key = secretKeyInput.trim();
      } else if (provider === 'brevo') {
        payload.current_password = currentPassword;
        if (brevoApiKeyInput.trim() !== '') payload.api_key = brevoApiKeyInput.trim();
        payload.sender_name = senderNameInput.trim();
        if (senderEmailInput.trim() !== '') payload.sender_email = senderEmailInput.trim();
      } else if (provider === 'alerts') {
        payload.enabled_categories = alertCategories;
        payload.enabled_priorities = alertPriorities;
        payload.channels = alertChannels;
      }

      const res = await updateAdminIntegration(provider, payload);
      setPublicKeyInput('');
      setSecretKeyInput('');
      setBrevoApiKeyInput('');
      setCurrentPassword('');
      setModalFeedback({ ok: true, text: res.message });
      await refreshIntegrations();
    } catch (err) {
      setModalFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudo guardar la configuración.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteCredentials = async (provider: ManagedProvider) => {
    setBusyAction('delete');
    setModalFeedback(null);
    try {
      const res = await deleteIntegrationCredentials(provider, currentPassword);
      setCurrentPassword('');
      setConfirmDelete(false);
      setEnabledFlag(false);
      setModalFeedback({ ok: true, text: res.message });
      await refreshIntegrations();
    } catch (err) {
      setModalFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudieron eliminar las credenciales.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleConvertTestPdf = async () => {
    setBusyAction('convert');
    setModalFeedback(null);
    try {
      const res = await convertTestDocumentILovePdf();
      setConfirmConvert(false);
      setModalFeedback({
        ok: res.ok,
        text: `${res.message}${res.sizeBytes ? ` (${Math.round(res.sizeBytes / 1024)} KB)` : ''}`,
      });
      await refreshIntegrations();
    } catch (err) {
      setModalFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudo completar la conversión de prueba.',
      });
      await refreshIntegrations();
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testRecipientEmail.trim()) {
      setModalFeedback({ ok: false, text: 'Ingrese un correo destinatario autorizado.' });
      return;
    }
    setBusyAction('send-email');
    setModalFeedback(null);
    try {
      const res = await sendTestEmailBrevo(testRecipientEmail.trim());
      setModalFeedback({ ok: res.ok, text: res.message });
      await refreshIntegrations();
    } catch (err) {
      setModalFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'No se pudo enviar el correo de comprobación.',
      });
      await refreshIntegrations();
    } finally {
      setBusyAction(null);
    }
  };

  const toggleSelection = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const hasFieldConfigured = (card: ApiIntegrationCardItem, field: string) =>
    Boolean(card.managed?.configuredFields?.includes(field));

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Integraciones API</h1>

        <div className="module-header-actions">
          {latencyMs !== null && (
            <span className="status-pill status-pill--success">
              Latencia backend: {latencyMs} ms
            </span>
          )}
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => void refreshIntegrations()}
          >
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

            {card.configurationSourceLabel && (
              <div className="cell-subtext">{card.configurationSourceLabel}</div>
            )}

            <div className="cell-subtext">
              Última comprobación: <strong>{card.lastChecked}</strong>
            </div>

            <footer className="integration-card-footer">
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => handleOpenModal(card)}
              >
                Configurar
              </button>
              {card.canTest ? (
                <button
                  type="button"
                  className="btn-secondary-outline"
                  disabled={busyAction === `test-${card.id}`}
                  onClick={() => void handleTestCard(card)}
                >
                  {busyAction === `test-${card.id}` ? 'Comprobando…' : 'Comprobar conexión'}
                </button>
              ) : (
                <span className="cell-subtext">Sin enlace</span>
              )}
            </footer>
          </article>
        ))}
      </div>

      {selectedCard && (
        <div className="modal-backdrop" role="presentation" onClick={handleCloseModal}>
          <section
            className="modal-panel modal-panel--wide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="int-config-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="int-config-title">{selectedCard.name}</h2>
                <p className="cell-subtext">
                  Estado: <strong>{selectedCard.status}</strong>
                  {selectedCard.configurationSourceLabel
                    ? ` · ${selectedCard.configurationSourceLabel}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar configuración"
                onClick={handleCloseModal}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            {selectedCard.provider && isApiMode() && (
              <div className="tabs-bar" style={{ marginBottom: 14 }}>
                <button
                  type="button"
                  className={`tab-btn ${modalTab === 'config' ? 'is-active' : ''}`}
                  onClick={() => setModalTab('config')}
                >
                  Configuración
                </button>
                <button
                  type="button"
                  className={`tab-btn ${modalTab === 'audit' ? 'is-active' : ''}`}
                  onClick={() => {
                    setModalTab('audit');
                    void loadAudit(selectedCard.provider!);
                  }}
                >
                  Historial de auditoría
                </button>
              </div>
            )}

            {modalFeedback && (
              <div
                className={`inline-feedback ${
                  modalFeedback.ok ? 'inline-feedback--success' : 'inline-feedback--error'
                }`}
                role="status"
                style={{ marginBottom: 12 }}
              >
                <Icon
                  name={modalFeedback.ok ? 'checkCircle' : 'alertTriangle'}
                  width={16}
                  height={16}
                />
                <span>{modalFeedback.text}</span>
              </div>
            )}

            {modalTab === 'audit' && selectedCard.provider ? (
              <div className="audit-list">
                {auditLoading ? (
                  <p className="cell-subtext">Cargando historial de auditoría…</p>
                ) : auditLogs.length === 0 ? (
                  <p className="cell-subtext">No hay eventos registrados para esta integración.</p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Acción</th>
                        <th>Usuario</th>
                        <th>Resultado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td>{log.createdAt}</td>
                          <td>{log.actionLabel}</td>
                          <td>{log.userName}</td>
                          <td>
                            <span
                              className={`status-pill ${
                                log.result === 'success'
                                  ? 'status-pill--success'
                                  : 'status-pill--error'
                              }`}
                            >
                              {log.result === 'success' ? 'Correcto' : 'Error'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : selectedCard.provider === 'ilovepdf' && isApiMode() ? (
              <div className="modal-form-stack">
                {selectedCard.lockedByServer && (
                  <div className="inline-feedback inline-feedback--warning">
                    <Icon name="lock" width={16} height={16} />
                    <span>
                      Esta integración está bloqueada y administrada exclusivamente desde el servidor.
                    </span>
                  </div>
                )}

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={enabledFlag}
                    disabled={selectedCard.lockedByServer}
                    onChange={(e) => setEnabledFlag(e.target.checked)}
                  />
                  <span>Habilitar integración iLovePDF API</span>
                </label>

                <div className="form-field">
                  <label htmlFor="ilovepdf-public-key">
                    Public Key{' '}
                    {hasFieldConfigured(selectedCard, 'public_key') && (
                      <span className="status-pill status-pill--success">Credencial configurada</span>
                    )}
                  </label>
                  <input
                    id="ilovepdf-public-key"
                    type="password"
                    autoComplete="new-password"
                    disabled={selectedCard.lockedByServer}
                    value={publicKeyInput}
                    onChange={(e) => setPublicKeyInput(e.target.value)}
                    placeholder={
                      hasFieldConfigured(selectedCard, 'public_key')
                        ? 'Dejar en blanco para conservar la credencial actual'
                        : 'Ingrese project_public_...'
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ilovepdf-secret-key">
                    Secret Key{' '}
                    {hasFieldConfigured(selectedCard, 'secret_key') && (
                      <span className="status-pill status-pill--success">Credencial configurada</span>
                    )}
                  </label>
                  <input
                    id="ilovepdf-secret-key"
                    type="password"
                    autoComplete="new-password"
                    disabled={selectedCard.lockedByServer}
                    value={secretKeyInput}
                    onChange={(e) => setSecretKeyInput(e.target.value)}
                    placeholder={
                      hasFieldConfigured(selectedCard, 'secret_key')
                        ? 'Dejar en blanco para conservar la credencial actual'
                        : 'Ingrese secret_key_...'
                    }
                  />
                </div>

                {!selectedCard.lockedByServer && (
                  <div className="form-field">
                    <label htmlFor="ilovepdf-current-pwd">
                      Contraseña actual del administrador (requerida para guardar o eliminar)
                    </label>
                    <input
                      id="ilovepdf-current-pwd"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Confirme su contraseña actual"
                    />
                  </div>
                )}

                {confirmConvert && (
                  <div className="detail-box-full">
                    <span className="detail-label">Confirmación de conversión</span>
                    <p>
                      Se generará un documento sintético sin datos de clientes y se enviará a
                      iLovePDF API. Esta acción consume créditos de su cuenta.
                    </p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={busyAction === 'convert'}
                        onClick={() => void handleConvertTestPdf()}
                      >
                        {busyAction === 'convert' ? 'Convirtiendo…' : 'Confirmar conversión'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-sm"
                        onClick={() => setConfirmConvert(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                {confirmDelete && (
                  <div className="detail-box-full">
                    <span className="detail-label">Eliminar credenciales almacenadas</span>
                    <p>
                      Se eliminarán las claves cifradas de iLovePDF y la integración pasará a estado
                      Sin configurar. Asegúrese de ingresar su contraseña actual arriba.
                    </p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn-danger"
                        disabled={busyAction === 'delete' || !currentPassword}
                        onClick={() => void handleDeleteCredentials('ilovepdf')}
                      >
                        {busyAction === 'delete' ? 'Eliminando…' : 'Confirmar eliminación'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-sm"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                <footer className="modal-footer" style={{ flexWrap: 'wrap', gap: 8 }}>
                  {!selectedCard.lockedByServer && (
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={busyAction === 'save' || !currentPassword}
                      onClick={() => void handleSaveConfig('ilovepdf')}
                    >
                      {busyAction === 'save' ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    disabled={busyAction === `test-${selectedCard.id}`}
                    onClick={() => void handleTestCard(selectedCard)}
                  >
                    Comprobar conexión
                  </button>
                  {selectedCard.managed?.isConfigured && selectedCard.managed.enabled && (
                    <button
                      type="button"
                      className="btn-secondary-outline"
                      onClick={() => setConfirmConvert(true)}
                    >
                      Convertir documento de prueba
                    </button>
                  )}
                  {!selectedCard.lockedByServer && selectedCard.managed?.isConfigured && (
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => setConfirmDelete(true)}
                    >
                      Eliminar credenciales
                    </button>
                  )}
                </footer>
              </div>
            ) : selectedCard.provider === 'brevo' && isApiMode() ? (
              <div className="modal-form-stack">
                {selectedCard.lockedByServer && (
                  <div className="inline-feedback inline-feedback--warning">
                    <Icon name="lock" width={16} height={16} />
                    <span>
                      Esta integración está bloqueada y administrada exclusivamente desde el servidor.
                    </span>
                  </div>
                )}

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={enabledFlag}
                    disabled={selectedCard.lockedByServer}
                    onChange={(e) => setEnabledFlag(e.target.checked)}
                  />
                  <span>Habilitar integración Brevo API</span>
                </label>

                <div className="form-field">
                  <label htmlFor="brevo-api-key">
                    API Key{' '}
                    {hasFieldConfigured(selectedCard, 'api_key') && (
                      <span className="status-pill status-pill--success">Credencial configurada</span>
                    )}
                  </label>
                  <input
                    id="brevo-api-key"
                    type="password"
                    autoComplete="new-password"
                    disabled={selectedCard.lockedByServer}
                    value={brevoApiKeyInput}
                    onChange={(e) => setBrevoApiKeyInput(e.target.value)}
                    placeholder={
                      hasFieldConfigured(selectedCard, 'api_key')
                        ? 'Dejar en blanco para conservar la API Key actual'
                        : 'Ingrese xkeysib-...'
                    }
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label htmlFor="brevo-sender-name">Nombre del remitente</label>
                    <input
                      id="brevo-sender-name"
                      type="text"
                      disabled={selectedCard.lockedByServer}
                      value={senderNameInput}
                      onChange={(e) => setSenderNameInput(e.target.value)}
                      placeholder="ESCALL Control"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="brevo-sender-email">Correo del remitente</label>
                    <input
                      id="brevo-sender-email"
                      type="email"
                      disabled={selectedCard.lockedByServer}
                      value={senderEmailInput}
                      onChange={(e) => setSenderEmailInput(e.target.value)}
                      placeholder="notificaciones@empresa.pe"
                    />
                  </div>
                </div>

                {!selectedCard.lockedByServer && (
                  <div className="form-field">
                    <label htmlFor="brevo-current-pwd">
                      Contraseña actual del administrador (requerida para guardar o eliminar)
                    </label>
                    <input
                      id="brevo-current-pwd"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Confirme su contraseña actual"
                    />
                  </div>
                )}

                {selectedCard.managed?.isConfigured && selectedCard.managed.enabled && (
                  <div className="detail-box-full">
                    <span className="detail-label">Correo de comprobación</span>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                      <input
                        type="email"
                        value={testRecipientEmail}
                        onChange={(e) => setTestRecipientEmail(e.target.value)}
                        placeholder="destinatario@empresa.pe"
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        className="btn-secondary-outline"
                        disabled={busyAction === 'send-email'}
                        onClick={() => void handleSendTestEmail()}
                      >
                        {busyAction === 'send-email' ? 'Enviando…' : 'Enviar correo de prueba'}
                      </button>
                    </div>
                  </div>
                )}

                {confirmDelete && (
                  <div className="detail-box-full">
                    <span className="detail-label">Eliminar credenciales de Brevo</span>
                    <p>
                      Se eliminará la API Key cifrada y la integración pasará a Sin configurar.
                    </p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn-danger"
                        disabled={busyAction === 'delete' || !currentPassword}
                        onClick={() => void handleDeleteCredentials('brevo')}
                      >
                        {busyAction === 'delete' ? 'Eliminando…' : 'Confirmar eliminación'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-sm"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}

                <footer className="modal-footer" style={{ flexWrap: 'wrap', gap: 8 }}>
                  {!selectedCard.lockedByServer && (
                    <button
                      type="button"
                      className="btn-primary"
                      disabled={busyAction === 'save' || !currentPassword}
                      onClick={() => void handleSaveConfig('brevo')}
                    >
                      {busyAction === 'save' ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    disabled={busyAction === `test-${selectedCard.id}`}
                    onClick={() => void handleTestCard(selectedCard)}
                  >
                    Comprobar conexión
                  </button>
                  {!selectedCard.lockedByServer && selectedCard.managed?.isConfigured && (
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => setConfirmDelete(true)}
                    >
                      Eliminar credenciales
                    </button>
                  )}
                </footer>
              </div>
            ) : selectedCard.provider === 'alerts' && isApiMode() ? (
              <div className="modal-form-stack">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={enabledFlag}
                    onChange={(e) => setEnabledFlag(e.target.checked)}
                  />
                  <span>Habilitar motor de alertas operativas</span>
                </label>

                <div className="detail-box-full" style={{ marginTop: 0 }}>
                  <span className="detail-label">Categorías habilitadas</span>
                  <div className="checkbox-grid">
                    {ALERT_CATEGORIES.map((cat) => (
                      <label key={cat.id} className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={alertCategories.includes(cat.id)}
                          onChange={() =>
                            toggleSelection(alertCategories, cat.id, setAlertCategories)
                          }
                        />
                        <span>{cat.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="detail-box-full">
                  <span className="detail-label">Prioridades habilitadas</span>
                  <div className="checkbox-grid">
                    {ALERT_PRIORITIES.map((prio) => (
                      <label key={prio} className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={alertPriorities.includes(prio)}
                          onChange={() =>
                            toggleSelection(alertPriorities, prio, setAlertPriorities)
                          }
                        />
                        <span>{prio}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="detail-box-full">
                  <span className="detail-label">Canales de entrega</span>
                  <div className="checkbox-grid">
                    {ALERT_CHANNELS.map((ch) => (
                      <label key={ch.id} className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={alertChannels.includes(ch.id)}
                          onChange={() => toggleSelection(alertChannels, ch.id, setAlertChannels)}
                        />
                        <span>{ch.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <footer className="modal-footer">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={busyAction === 'save'}
                    onClick={() => void handleSaveConfig('alerts')}
                  >
                    {busyAction === 'save' ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    onClick={() => void handleTestCard(selectedCard)}
                  >
                    Comprobar conexión
                  </button>
                </footer>
              </div>
            ) : (
              <>
                <div className="detail-box-full" style={{ marginTop: 0 }}>
                  <span className="detail-label">Estado de configuración</span>
                  <p>{selectedCard.configSummary}</p>
                </div>

                <div className="detail-box-full">
                  <span className="detail-label">Detalle técnico</span>
                  <p>{selectedCard.technicalDetails}</p>
                </div>

                <footer className="modal-footer">
                  {selectedCard.canTest && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => void handleTestCard(selectedCard)}
                    >
                      Comprobar conexión
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-secondary-outline"
                    onClick={handleCloseModal}
                  >
                    Cerrar
                  </button>
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
