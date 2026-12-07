import { useState } from 'react';
import { useAccessibility, SCALE_OPTIONS } from '../../components/AccessibilityContext';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';

type ParamTabId =
  | 'general'
  | 'portfolios'
  | 'notifications'
  | 'operational'
  | 'documents'
  | 'integrations'
  | 'accessibility';

const TABS: { id: ParamTabId; label: string }[] = [
  { id: 'general', label: 'Configuración general' },
  { id: 'portfolios', label: 'Carteras' },
  { id: 'notifications', label: 'Notificaciones' },
  { id: 'operational', label: 'Parámetros operativos' },
  { id: 'documents', label: 'Gestión documental' },
  { id: 'integrations', label: 'Integraciones API' },
  { id: 'accessibility', label: 'Accesibilidad' },
];

export function SystemParametersPage() {
  const {
    parameters,
    updateParameters,
    notificationPrefs,
    updateNotificationPrefs,
    resetAllDemoData,
  } = useDemoStore();
  const {
    scale,
    contrast,
    reducedMotion,
    setScale,
    setContrast,
    setReducedMotion,
    resetPreferences,
  } = useAccessibility();
  const { navigate } = useAppRouter();

  const [activeTab, setActiveTab] = useState<ParamTabId>('general');
  const [savedNotice, setSavedNotice] = useState('');

  const notifySaved = (msg = 'Configuración guardada.') => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Parámetros del sistema</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => {
              resetAllDemoData();
              notifySaved('Datos locales restaurados.');
            }}
          >
            <Icon name="reset" width={15} height={15} />
            <span>Restaurar valores</span>
          </button>
        </div>
      </header>

      {savedNotice && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="module-tabs-bar" role="tablist" aria-label="Secciones de parámetros">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`module-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="module-card">
        {activeTab === 'general' && (
          <div className="param-stack">
            <h2 className="module-card-title">Configuración general</h2>
            <div className="detail-grid-2">
              <label className="filter-field">
                <span>Nombre de organización</span>
                <input
                  type="text"
                  value={parameters.organizationName}
                  onChange={(e) =>
                    updateParameters({ ...parameters, organizationName: e.target.value })
                  }
                />
              </label>
              <label className="filter-field">
                <span>Zona horaria</span>
                <input
                  type="text"
                  value={parameters.timezone}
                  onChange={(e) =>
                    updateParameters({ ...parameters, timezone: e.target.value })
                  }
                />
              </label>
              <label className="filter-field">
                <span>Moneda por defecto</span>
                <select
                  value={parameters.currencyDefault}
                  onChange={(e) =>
                    updateParameters({ ...parameters, currencyDefault: e.target.value })
                  }
                >
                  <option value="PEN (S/)">PEN (S/)</option>
                  <option value="USD (US$)">USD (US$)</option>
                </select>
              </label>
            </div>
            <div>
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => notifySaved()}
              >
                Guardar configuración general
              </button>
            </div>
          </div>
        )}

        {activeTab === 'portfolios' && (
          <div className="param-stack">
            <h2 className="module-card-title">Carteras</h2>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {parameters.portfolios.map((port) => (
                    <tr key={port.id}>
                      <td className="mono-cell">{port.code}</td>
                      <td>{port.name}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            port.active ? 'status-pill--success' : 'status-pill--neutral'
                          }`}
                        >
                          {port.active ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="table-action-link"
                          onClick={() => {
                            updateParameters({
                              ...parameters,
                              portfolios: parameters.portfolios.map((p) =>
                                p.id === port.id ? { ...p, active: !p.active } : p
                              ),
                            });
                            notifySaved();
                          }}
                        >
                          {port.active ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="param-stack">
            <h2 className="module-card-title">Preferencias de notificaciones</h2>
            <div className="prefs-grid">
              <label className="access-toggle-row">
                <span className="access-toggle-text">
                  <strong>Alertas críticas del sistema</strong>
                  <small>Sincronizaciones fallidas e incidencias</small>
                </span>
                <input
                  type="checkbox"
                  checked={notificationPrefs.alertsCritical}
                  onChange={(e) => {
                    updateNotificationPrefs({ alertsCritical: e.target.checked });
                    notifySaved();
                  }}
                />
              </label>
              <label className="access-toggle-row">
                <span className="access-toggle-text">
                  <strong>Promesas de pago</strong>
                  <small>Avisos de vencimiento</small>
                </span>
                <input
                  type="checkbox"
                  checked={notificationPrefs.promisesDue}
                  onChange={(e) => {
                    updateNotificationPrefs({ promisesDue: e.target.checked });
                    notifySaved();
                  }}
                />
              </label>
            </div>
            <div>
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => navigate('/notificaciones')}
              >
                Abrir Centro de notificaciones y Web API
              </button>
            </div>
          </div>
        )}

        {activeTab === 'operational' && (
          <div className="param-stack">
            <h2 className="module-card-title">Parámetros operativos</h2>
            <div className="demo-disclaimer-strip" role="note">
              <Icon name="alertTriangle" width={16} height={16} />
              <span>
                <strong>Requiere configuración empresarial:</strong> Los umbrales de cobranza,
                intensidad máxima y fórmulas de cumplimiento no se inventan en el prototipo y
                deben ser definidos por la gerencia de operaciones de ESCALL Perú.
              </span>
            </div>

            <div className="detail-grid-2">
              <div className="mini-stat-box">
                <span>Anticipación de alerta de promesa</span>
                <strong>Pendiente de definición empresarial</strong>
              </div>
              <div className="mini-stat-box">
                <span>Máximo de intentos diarios por titular</span>
                <strong>Pendiente de definición empresarial</strong>
              </div>
              <label className="filter-field">
                <span>Frecuencia referencial de sincronización CRM (minutos)</span>
                <input
                  type="number"
                  min={15}
                  max={360}
                  value={parameters.operationalParams.syncIntervalMinutes}
                  onChange={(e) =>
                    updateParameters({
                      ...parameters,
                      operationalParams: {
                        ...parameters.operationalParams,
                        syncIntervalMinutes: Number(e.target.value) || 60,
                      },
                    })
                  }
                />
              </label>
            </div>
            <div>
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => notifySaved()}
              >
                Guardar parámetros operativos
              </button>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="param-stack">
            <h2 className="module-card-title">Gestión documental</h2>
            <div className="detail-grid-2">
              <label className="filter-field">
                <span>Formato preferido de descarga</span>
                <select
                  value={parameters.documentParams.defaultFormat}
                  onChange={(e) =>
                    updateParameters({
                      ...parameters,
                      documentParams: {
                        ...parameters.documentParams,
                        defaultFormat: e.target.value as 'PDF' | 'DOCX',
                      },
                    })
                  }
                >
                  <option value="PDF">PDF</option>
                  <option value="DOCX">Word (.docx)</option>
                </select>
              </label>
              <label className="filter-field">
                <span>Retención referencial de historial (días)</span>
                <input
                  type="number"
                  min={30}
                  max={365}
                  value={parameters.documentParams.retentionDays}
                  onChange={(e) =>
                    updateParameters({
                      ...parameters,
                      documentParams: {
                        ...parameters.documentParams,
                        retentionDays: Number(e.target.value) || 90,
                      },
                    })
                  }
                />
              </label>
            </div>
            <p className="cell-subtext">
              Estado de iLovePDF API: <strong>Pendiente de configuración en backend Laravel</strong>.
            </p>
            <div>
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => notifySaved()}
              >
                Guardar configuración documental
              </button>
            </div>
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="param-stack">
            <h2 className="module-card-title">Integraciones API</h2>
            <p className="module-card-subtitle">
              Consulta el estado real de ESCALL REST API, Alerts API, Web Notifications API,
              iLovePDF API, Web Speech API, Clipboard API y Brevo API desde el panel especializado.
            </p>
            <div>
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => navigate('/integraciones-api')}
              >
                <Icon name="plug" width={16} height={16} />
                <span>Abrir panel de Integraciones API</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'accessibility' && (
          <div className="param-stack">
            <h2 className="module-card-title">Accesibilidad global</h2>
            <div className="scale-options" role="group" aria-label="Tamaño de texto">
              {SCALE_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  className="scale-btn"
                  aria-pressed={scale === v}
                  onClick={() => setScale(v)}
                >
                  {v}%
                </button>
              ))}
            </div>
            <div className="prefs-grid">
              <label className="access-toggle-row">
                <span className="access-toggle-text">
                  <strong>Alto contraste (WCAG AA)</strong>
                  <small>Maximiza legibilidad y bordes</small>
                </span>
                <input
                  type="checkbox"
                  checked={contrast}
                  onChange={(e) => setContrast(e.target.checked)}
                />
              </label>
              <label className="access-toggle-row">
                <span className="access-toggle-text">
                  <strong>Reducir animaciones</strong>
                  <small>Desactiva transiciones decorativas</small>
                </span>
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                />
              </label>
            </div>
            <div>
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={resetPreferences}
              >
                Restaurar accesibilidad
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
