import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { useAppRouter } from '../router/RouterContext';
import { moduleEndpoints } from '../services/moduleRequests';
import { apiFetch, isApiMode } from '../services/apiConfig';
import {
  buildInitialInteractions,
  INITIAL_ADVISORS,
  INITIAL_ALERTS,
  INITIAL_GENERATED_DOCUMENTS,
  INITIAL_IMPORTS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PROMISES,
  INITIAL_SYNC_JOBS,
  INITIAL_SYSTEM_PARAMETERS,
  INITIAL_TEMPLATES,
  INITIAL_USER_AUDIT,
  INITIAL_USERS,
} from '../mocks/centralDemoData';
import type {
  AdminUserRecord,
  AdvisorPerformanceRecord,
  DocumentTemplateRecord,
  GeneratedDocumentRecord,
  GlobalInteractionRecord,
  GlobalPaymentRecord,
  GlobalPromiseRecord,
  ImportJobRecord,
  NotificationPreferences,
  OperationalAlert,
  SyncJobRecord,
  SystemNotification,
  SystemParametersState,
  UserAuditEntry,
} from '../types/domain';

const STORE_KEY = 'escall-control-store-v2';

export interface PortfolioOption {
  id: string;
  code: string;
  name: string;
}

const LEGACY_MOCK_KEYS = [
  'escall-control-store-v2',
  'escall-control-store-v1',
  'escall-demo-store',
  'escall-demo-store-v1',
  'escall-demo-store-v2',
];

const EMPTY_API_PARAMETERS: SystemParametersState = {
  organizationName: 'ESCALL Perú',
  timezone: 'America/Lima',
  currencyDefault: 'PEN',
  demoModeBannerVisible: false,
  portfolios: [],
  operationalParams: {
    promiseAlertHoursBefore: 24,
    maxDailyAttemptsPerClient: null,
    syncIntervalMinutes: 60,
    requiresBusinessApproval: false,
  },
  documentParams: {
    defaultFormat: 'PDF',
    includeDemoWatermark: false,
    retentionDays: 90,
    iLovePdfConfigured: true,
  },
};

interface PersistedDemoState {
  portfolios: PortfolioOption[];
  syncJobs: SyncJobRecord[];
  advisors: AdvisorPerformanceRecord[];
  interactions: GlobalInteractionRecord[];
  promises: GlobalPromiseRecord[];
  payments: GlobalPaymentRecord[];
  alerts: OperationalAlert[];
  notifications: SystemNotification[];
  notificationPrefs: NotificationPreferences;
  imports: ImportJobRecord[];
  users: AdminUserRecord[];
  userAudit: UserAuditEntry[];
  templates: DocumentTemplateRecord[];
  generatedDocuments: GeneratedDocumentRecord[];
  parameters: SystemParametersState;
}

function createInitialState(): PersistedDemoState {
  return {
    portfolios: [
      { id: 'port-1', code: 'CARTERA DEMO A', name: 'CARTERA DEMO A' },
      { id: 'port-2', code: 'CARTERA DEMO B', name: 'CARTERA DEMO B' },
      { id: 'port-3', code: 'CARTERA DEMO C', name: 'CARTERA DEMO C' },
    ],
    syncJobs: INITIAL_SYNC_JOBS,
    advisors: INITIAL_ADVISORS,
    interactions: buildInitialInteractions(),
    promises: INITIAL_PROMISES,
    payments: INITIAL_PAYMENTS,
    alerts: INITIAL_ALERTS,
    notifications: INITIAL_NOTIFICATIONS,
    notificationPrefs: INITIAL_NOTIFICATION_PREFS,
    imports: INITIAL_IMPORTS,
    users: INITIAL_USERS,
    userAudit: INITIAL_USER_AUDIT,
    templates: INITIAL_TEMPLATES,
    generatedDocuments: INITIAL_GENERATED_DOCUMENTS,
    parameters: INITIAL_SYSTEM_PARAMETERS,
  };
}

function loadPersistedState(): PersistedDemoState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedDemoState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
    };
  } catch {
    return createInitialState();
  }
}

export interface DemoStoreContextValue extends PersistedDemoState {
  /** Estado de carga e incidencia de red en modo API */
  storeLoading: boolean;
  storeError: string | null;
  reloadStore: () => void;
  loadNotifications: () => void;
  // Alerts
  acknowledgeAlert: (alertId: string, actorName: string) => void;
  // Notifications
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (item: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
  // Sync Jobs
  triggerDemoSync: (processName?: string) => void;
  // Imports
  addImportJob: (job: ImportJobRecord) => void;
  // Users
  createUser: (user: Omit<AdminUserRecord, 'id' | 'createdAt' | 'lastAccess' | 'isDemo'>, actor: string) => void;
  updateUser: (id: string, patch: Partial<AdminUserRecord>, actor: string) => void;
  toggleUserStatus: (id: string, actor: string) => void;
  // Templates & Documents
  addTemplate: (tpl: DocumentTemplateRecord) => void;
  updateTemplate: (id: string, patch: Partial<DocumentTemplateRecord>) => void;
  addGeneratedDocument: (doc: GeneratedDocumentRecord) => void;
  updateGeneratedDocument: (id: string, patch: Partial<GeneratedDocumentRecord>) => void;
  // Parameters
  updateParameters: (next: SystemParametersState) => void;
  // Reset demo data
  resetAllDemoData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function nowFormatted(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function DemoStoreProvider({
  children,
  isAuthenticated = false,
}: {
  children: ReactNode;
  isAuthenticated?: boolean;
}) {
  const { currentPath } = useAppRouter();
  const [storeLoading, setStoreLoading] = useState<boolean>(isApiMode());
  const [storeError, setStoreError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [state, setState] = useState<PersistedDemoState>(() =>
    isApiMode()
      ? {
          portfolios: [],
          syncJobs: [],
          advisors: [],
          interactions: [],
          promises: [],
          payments: [],
          alerts: [],
          notifications: [],
          notificationPrefs: INITIAL_NOTIFICATION_PREFS,
          imports: [],
          users: [],
          userAudit: [],
          templates: [],
          generatedDocuments: [],
          parameters: EMPTY_API_PARAMETERS,
        }
      : loadPersistedState()
  );

  // Limpiar cualquier clave heredada de mocks en localStorage cuando se opera contra la API real
  useEffect(() => {
    if (!isApiMode()) return;
    try {
      LEGACY_MOCK_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  const reloadStore = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const loadNotifications = useCallback(() => {
    if (!isApiMode()) return;
    void apiFetch<{ data: SystemNotification[] }>('/api/notifications').then((res) => {
      setState((prev) => ({ ...prev, notifications: res.data.map((n) => ({ ...n, isDemo: false })) }));
    }).catch((err) => { if (err.name !== 'AbortError') setStoreError(err.message); });
  }, []);
  // Hidratación real desde el backend Laravel cuando VITE_APP_DATA_MODE=api
  useEffect(() => {
    if (!isApiMode() || !isAuthenticated) {
      setStoreLoading(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    const endpoints = moduleEndpoints(currentPath);
    const request = <T,>(endpoint: string): Promise<T> => endpoints.includes(endpoint)
      ? apiFetch<T>(endpoint, { signal: controller.signal })
      : Promise.reject(new Error('MODULE_NOT_REQUESTED'));

    const hydrateFromApi = async () => {
      setStoreLoading(true);
      setStoreError(null);
      const [
        portfoliosRes,
        alertsRes,
        notifsRes,
        prefsRes,
        syncRes,
        advisorsRes,
        interactionsRes,
        promisesRes,
        paymentsRes,
        importsRes,
        usersRes,
        templatesRes,
        docsRes,
      ] = await Promise.allSettled([
        request<{ data: Array<Record<string, unknown>> }>('/api/catalogs/carteras'),
        request<{ data: Array<Record<string, unknown>> }>('/api/alerts'),
        request<{ data: SystemNotification[] }>('/api/notifications'),
        request<{ data: NotificationPreferences }>('/api/notifications/preferences'),
        request<{ data: Array<Record<string, unknown>> }>('/api/sync/runs'),
        request<{ data: Array<Record<string, unknown>> }>('/api/catalogs/asesores'),
        request<{ data: Array<Record<string, unknown>> }>('/api/interactions?per_page=50'),
        request<{ data: Array<Record<string, unknown>> }>('/api/promises?per_page=50'),
        request<{ data: Array<Record<string, unknown>> }>('/api/payments?per_page=50'),
        request<{ data: Array<Record<string, unknown>> }>('/api/imports'),
        request<{ data: Array<Record<string, unknown>> }>('/api/admin/users'),
        request<{ data: DocumentTemplateRecord[] }>('/api/admin/templates'),
        request<{ data: GeneratedDocumentRecord[] }>('/api/documents'),
      ]);

      if (!active) return;

      const results = [portfoliosRes, alertsRes, notifsRes, prefsRes, syncRes, advisorsRes, interactionsRes, promisesRes, paymentsRes, importsRes, usersRes, templatesRes, docsRes];
      const failure = results.find((result) => result.status === 'rejected' && result.reason?.message !== 'MODULE_NOT_REQUESTED');
      if (failure?.status === 'rejected') setStoreError(failure.reason instanceof Error ? failure.reason.message : 'No se pudo cargar el módulo.');

      const loadedPortfolios: PortfolioOption[] =
        portfoliosRes.status === 'fulfilled'
          ? (portfoliosRes.value.data ?? []).map((p) => ({
              id: String(p.id ?? p.code ?? ''),
              code: String(p.code ?? p.name ?? ''),
              name: String(p.name ?? p.code ?? ''),
            }))
          : [];

      setState((prev) => ({
        ...prev,
        portfolios: portfoliosRes.status === 'fulfilled' ? loadedPortfolios : prev.portfolios,
        parameters:
          portfoliosRes.status === 'fulfilled'
            ? {
                ...prev.parameters,
                portfolios: loadedPortfolios.map((p) => ({
                  id: p.id,
                  code: p.code,
                  name: p.name,
                  active: true,
                })),
              }
            : prev.parameters,
        alerts:
          alertsRes.status === 'fulfilled'
            ? (alertsRes.value.data ?? []).map((a) => ({
                id: String(a.id),
                createdAt: String(a.createdAt ?? '').slice(0, 16).replace('T', ' '),
                type: 'Incidencia operativa',
                priority:
                  String(a.severity ?? '').toLowerCase().includes('crit') ||
                  String(a.severity ?? '').toLowerCase().includes('danger')
                    ? 'Crítica'
                    : String(a.severity ?? '').toLowerCase().includes('alt') ||
                      String(a.severity ?? '').toLowerCase().includes('warn') ||
                      String(a.severity ?? '').toLowerCase().includes('high')
                    ? 'Alta'
                    : String(a.severity ?? '').toLowerCase().includes('info')
                    ? 'Informativa'
                    : 'Media',
                title: String(a.title ?? ''),
                description: String(a.description ?? ''),
                relatedModule: String(a.category ?? 'Operaciones'),
                relatedPath: String(a.targetRoute ?? '/alertas'),
                relatedEntityId: String(a.code ?? a.id),
                status: a.isAcknowledged ? 'Reconocida' : 'Activa',
                acknowledgedAt: a.acknowledgedAt
                  ? String(a.acknowledgedAt).slice(0, 16).replace('T', ' ')
                  : undefined,
                isDemo: false,
              }))
            : prev.alerts,
        notifications:
          notifsRes.status === 'fulfilled'
            ? (notifsRes.value.data ?? []).map((n) => ({ ...n, isDemo: false }))
            : prev.notifications,
        notificationPrefs:
          prefsRes.status === 'fulfilled' && prefsRes.value.data
            ? prefsRes.value.data
            : prev.notificationPrefs,
        syncJobs:
          syncRes.status === 'fulfilled'
            ? (syncRes.value.data ?? []).map((s) => ({
                id: String(s.id ?? ''),
                processName: String(s.processName ?? s.type ?? 'Sincronización CRM'),
                source: String(s.source ?? 'CRM Cobranzas'),
                startedAt: String(s.startedAt ?? s.started_at ?? '').slice(0, 19).replace('T', ' '),
                finishedAt: s.finishedAt ? String(s.finishedAt).slice(0, 19).replace('T', ' ') : null,
                durationSec: Number(s.durationSec ?? s.duration_seconds ?? 0),
                status:
                  String(s.status ?? '').toLowerCase().includes('fail') ||
                  String(s.status ?? '').toLowerCase().includes('error')
                    ? 'Fallido'
                    : String(s.status ?? '').toLowerCase().includes('run')
                    ? 'En ejecución'
                    : 'Completado',
                processedCount: Number(s.processedCount ?? s.records_processed ?? 0),
                newCount: Number(s.newCount ?? s.records_inserted ?? 0),
                updatedCount: Number(s.updatedCount ?? s.records_updated ?? 0),
                observedCount: Number(s.observedCount ?? s.records_rejected ?? 0),
                errorMessage: s.errorMessage ? String(s.errorMessage) : null,
                isDemo: false,
              }))
            : prev.syncJobs,
        advisors:
          advisorsRes.status === 'fulfilled'
            ? (advisorsRes.value.data ?? []).map((a, idx) => {
                const nested = (a.advisor ?? {}) as Record<string, unknown>;
                const idVal = nested.id ?? a.advisorId ?? a.id ?? `adv-${idx}`;
                const nameVal = nested.name ?? a.advisorName ?? a.name ?? `Asesor ${idx + 1}`;
                const portVal = nested.portfolioName ?? a.portfolio ?? a.portfolioName ?? 'General';
                return {
                  advisorId: String(idVal),
                  advisorName: String(nameVal),
                  portfolio: String(portVal),
                  assignedClients: Number(a.assignedClients ?? a.assignedCustomers ?? 0),
                  managedClients: Number(a.managedClients ?? a.managedCustomers ?? 0),
                  interactionsCount: Number(a.interactionsCount ?? a.totalInteractions ?? 0),
                  directContacts: Number(a.directContacts ?? a.cd ?? a.cdCount ?? 0),
                  promisesCount: Number(a.promisesCount ?? a.pdpCount ?? 0),
                  paymentsCount: Number(a.paymentsCount ?? 0),
                  collectedAmountDemo: Number(a.collectedAmount ?? a.paymentAmount ?? a.totalPaidAmount ?? 0),
                  coveragePctDemo: Number(a.coveragePercent ?? 0),
                  productivityScoreDemo: Number(a.contactability ?? a.contactabilityPercent ?? 0),
                  weeklyTrendDemo: [],
                  isDemo: false,
                };
              })
            : prev.advisors,
        interactions:
          interactionsRes.status === 'fulfilled'
            ? (interactionsRes.value.data ?? []).map((i) => ({
                id: String(i.id ?? ''),
                clientId: String(i.clientId ?? i.customerId ?? ''),
                clientDni: String(i.documentNumber ?? i.customerDoc ?? '—'),
                clientName: String(i.clientName ?? i.customerName ?? 'Titular sin ficha vinculada'),
                portfolio: String(i.portfolioName ?? 'Sin cartera'),
                operationCode: i.accountNumber ? String(i.accountNumber) : '—',
                date: String(i.date ?? (i.managedAt ?? i.dateTime ?? '')).slice(0, 10) || '—',
                time: String(i.time ?? String(i.managedAt ?? i.dateTime ?? '').slice(11, 16)) || '—',
                advisorId: String(i.advisorId ?? ''),
                advisorName: String(i.advisorName ?? 'Sin asesor identificado'),
                phone: String(i.phone ?? '—'),
                classification: String(i.contactType ?? 'NO CONTACTO'),
                result: String(i.typificationDescription ?? i.typification ?? 'Sin tipificar'),
                observation: String(i.observation ?? i.notes ?? ''),
                isDemo: false,
              }))
            : prev.interactions,
        promises:
          promisesRes.status === 'fulfilled'
            ? (promisesRes.value.data ?? []).map((p) => {
                const st = String(p.status ?? '').toLowerCase();
                return {
                  id: String(p.id ?? ''),
                  clientId: String(p.clientId ?? ''),
                  clientDni: String(p.documentNumber ?? '—'),
                  clientName: String(p.clientName ?? 'Sin información'),
                  portfolio: String(p.portfolioName ?? 'Sin información'),
                  operationCode: String(p.accountNumber ?? 'Sin información'),
                  registeredDate: String(p.createdAt ?? p.promiseDate ?? '').slice(0, 10),
                  committedDate: String(p.promiseDate ?? '').slice(0, 10),
                  amount: Number(p.amount ?? 0),
                  currency: 'PEN',
                  advisorId: String(p.advisorId ?? ''),
                  advisorName: String(p.advisorName ?? 'Sin información'),
                  status: st.includes('cumpl')
                    ? 'Cumplida'
                    : st.includes('venc')
                    ? 'Vencida'
                    : st.includes('incumpl')
                    ? 'Incumplida'
                    : 'Pendiente',
                  observation: p.notes ? String(p.notes) : null,
                  isDemo: false,
                };
              })
            : prev.promises,
        payments:
          paymentsRes.status === 'fulfilled'
            ? (paymentsRes.value.data ?? []).map((p) => ({
                id: String(p.id ?? ''),
                clientId: String(p.clientId ?? ''),
                clientDni: String(p.documentNumber ?? '—'),
                clientName: String(p.clientName ?? 'Sin información'),
                portfolio: String(p.portfolioName ?? 'Sin información'),
                operationCode: String(p.accountNumber ?? p.operationNumber ?? 'Sin información'),
                paymentDate: String(p.paymentDate ?? '').slice(0, 10),
                reconciliationDate: p.reconciledAt ? String(p.reconciledAt).slice(0, 10) : null,
                amount: Number(p.amount ?? 0),
                currency: 'PEN',
                transactionCode: String(p.operationNumber ?? p.id),
                channel: String(p.channel ?? 'Bancario'),
                advisorId: String(p.advisorId ?? ''),
                advisorName: String(p.advisorName ?? 'Sin información'),
                status: p.reconciled ? 'Conciliado' : 'Registrado',
                observation: null,
                isDemo: false,
              }))
            : prev.payments,
        imports:
          importsRes.status === 'fulfilled'
            ? (importsRes.value.data ?? []).map((imp) => ({
                id: String(imp.id ?? ''),
                date: String(imp.createdAt ?? '').slice(0, 16).replace('T', ' '),
                fileName: String(imp.fileName ?? imp.originalName ?? 'archivo.csv'),
                importType: String(imp.type ?? '').toLowerCase().includes('pag')
                  ? 'Pagos'
                  : 'Asignaciones',
                portfolio: String(imp.portfolioName ?? 'General'),
                period: String(imp.period ?? '2026-12'),
                responsibleUser: String(imp.userName ?? 'Sistema'),
                totalRows: Number(imp.totalRows ?? 0),
                validRows: Number(imp.validRows ?? 0),
                observedRows: Number(imp.errorRows ?? 0),
                duplicateRows: 0,
                status:
                  String(imp.status ?? '').toLowerCase().includes('fail')
                    ? 'Fallido'
                    : Number(imp.errorRows ?? 0) > 0
                    ? 'Con observaciones'
                    : 'Completado',
                observations: String(imp.notes ?? 'Procesado en servidor.'),
                errors: [],
                isDemo: false,
              }))
            : prev.imports,
        users:
          usersRes.status === 'fulfilled'
            ? (usersRes.value.data ?? []).map((u) => {
                const r = String(u.role ?? '').toLowerCase();
                return {
                  id: String(u.id ?? ''),
                  fullName: String(u.name ?? ''),
                  email: String(u.email ?? ''),
                  role: r.includes('admin')
                    ? 'Administrador'
                    : r.includes('super')
                    ? 'Supervisor'
                    : r.includes('anali')
                    ? 'Analista'
                    : 'Asesor',
                  portfolio: String(u.advisorName ?? 'Todas las carteras'),
                  status: String(u.status ?? '').toLowerCase().includes('inact')
                    ? 'Inactivo'
                    : 'Activo',
                  advisorId: u.advisorId ? String(u.advisorId) : undefined,
                  lastAccess: u.lastLogin
                    ? String(u.lastLogin).slice(0, 16).replace('T', ' ')
                    : null,
                  createdAt: String(u.createdAt ?? '').slice(0, 10),
                  isDemo: false,
                };
              })
            : prev.users,
        templates:
          templatesRes.status === 'fulfilled'
            ? (templatesRes.value.data ?? []).map((t) => ({ ...t, isDemo: false }))
            : prev.templates,
        generatedDocuments:
          docsRes.status === 'fulfilled'
            ? (docsRes.value.data ?? []).map((d) => ({ ...d, isDemo: false }))
            : prev.generatedDocuments,
      }));
      setStoreLoading(false);
    };

    void hydrateFromApi();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, reloadNonce, currentPath]);

  useEffect(() => {
    if (isApiMode()) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage está lleno
    }
  }, [state]);

  const acknowledgeAlert = useCallback((alertId: string, actorName: string) => {
    const timestamp = nowFormatted();
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status: 'Reconocida',
              acknowledgedBy: actorName,
              acknowledgedAt: timestamp,
            }
          : a
      ),
      notifications: prev.notifications.map((n) =>
        n.relatedAlertId === alertId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    if (isApiMode()) {
      void apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' });
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (isApiMode()) {
      void apiFetch('/api/notifications/read-all', { method: 'POST' });
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addNotification = useCallback(
    (item: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>) => {
      const created: SystemNotification = {
        ...item,
        id: `not-${Date.now()}`,
        timestamp: 'Ahora',
        read: false,
      };
      setState((prev) => ({
        ...prev,
        notifications: [created, ...prev.notifications],
      }));
    },
    []
  );

  const updateNotificationPrefs = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      if (isApiMode()) {
        void apiFetch('/api/notifications/preferences', {
          method: 'PUT',
          body: JSON.stringify(patch),
        });
      }
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }));
    },
    []
  );

  const triggerDemoSync = useCallback((processName?: string) => {
    if (isApiMode()) {
      void apiFetch('/api/sync/retry', { method: 'POST' })
        .then(() => apiFetch<{ data: Array<Record<string, unknown>> }>('/api/sync/runs'))
        .then((res) => {
          setState((prev) => ({
            ...prev,
            syncJobs: (res.data ?? []).map((s) => ({
              id: String(s.id ?? ''),
              processName: String(s.processName ?? s.type ?? 'Sincronización CRM'),
              source: String(s.source ?? 'CRM Cobranzas'),
              startedAt: String(s.startedAt ?? s.started_at ?? '').slice(0, 19).replace('T', ' '),
              finishedAt: s.finishedAt ? String(s.finishedAt).slice(0, 19).replace('T', ' ') : null,
              durationSec: Number(s.durationSec ?? s.duration_seconds ?? 0),
              status:
                String(s.status ?? '').toLowerCase().includes('fail') ||
                String(s.status ?? '').toLowerCase().includes('error')
                  ? 'Fallido'
                  : String(s.status ?? '').toLowerCase().includes('run')
                  ? 'En ejecución'
                  : 'Completado',
              processedCount: Number(s.processedCount ?? s.records_processed ?? 0),
              newCount: Number(s.newCount ?? s.records_inserted ?? 0),
              updatedCount: Number(s.updatedCount ?? s.records_updated ?? 0),
              observedCount: Number(s.observedCount ?? s.records_rejected ?? 0),
              errorMessage: s.errorMessage ? String(s.errorMessage) : null,
              isDemo: false,
            })),
          }));
        })
        .catch(() => {
          // Error handled without fake success
        });
      return;
    }

    const started = nowFormatted();
    const runningJob: SyncJobRecord = {
      id: `SYNC-${String(Date.now()).slice(-4)}`,
      processName: processName || 'Sincronización manual de cartera',
      source: 'CRM Cobranzas',
      startedAt: started,
      finishedAt: null,
      durationSec: 0,
      status: 'En ejecución',
      processedCount: 0,
      newCount: 0,
      updatedCount: 0,
      observedCount: 0,
      errorMessage: null,
      isDemo: true,
    };
    const jobId = runningJob.id;

    setState((prev) => ({
      ...prev,
      syncJobs: [runningJob, ...prev.syncJobs],
    }));

    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        syncJobs: prev.syncJobs.map((j) =>
          j.id === jobId
            ? {
                ...j,
                finishedAt: nowFormatted(),
                durationSec: 12,
                status: 'Completado',
                processedCount: 245,
                newCount: 9,
                updatedCount: 236,
                observedCount: 0,
              }
            : j
        ),
        notifications: [
          {
            id: `not-sync-${Date.now()}`,
            category: 'sync',
            categoryLabel: 'Sincronización',
            title: 'Ejecución local completada',
            message: 'Se procesaron 245 registros en el entorno local (9 nuevos, 236 actualizados).',
            timestamp: 'Ahora',
            read: false,
            relatedPath: '/centro-control',
            isDemo: false,
          },
          ...prev.notifications,
        ],
      }));
    }, 1200);
  }, []);

  const addImportJob = useCallback((job: ImportJobRecord) => {
    setState((prev) => ({
      ...prev,
      imports: [job, ...prev.imports],
      notifications: [
        {
          id: `not-imp-${Date.now()}`,
          category: 'import',
          categoryLabel: 'Carga de datos',
          title: `Importación ${job.status.toLowerCase()}: ${job.fileName}`,
          message: `${job.validRows} válidos, ${job.observedRows} observados (${job.portfolio}).`,
          timestamp: 'Ahora',
          read: false,
          relatedPath: '/historial-importaciones',
          isDemo: !isApiMode(),
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const createUser = useCallback(
    (
      user: Omit<AdminUserRecord, 'id' | 'createdAt' | 'lastAccess' | 'isDemo'>,
      actor: string
    ) => {
      if (isApiMode()) {
        void apiFetch<{ data: Record<string, unknown> }>('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify({
            name: user.fullName,
            email: user.email,
            role: user.role.toLowerCase(),
            password: 'EscallUser2026!',
          }),
        })
          .then((res) => {
            const u = res.data ?? {};
            const createdApi: AdminUserRecord = {
              id: String(u.id ?? Date.now()),
              fullName: String(u.name ?? user.fullName),
              email: String(u.email ?? user.email),
              role: user.role,
              portfolio: user.portfolio,
              status: 'Activo',
              lastAccess: null,
              createdAt: nowFormatted().slice(0, 10),
              isDemo: false,
            };
            setState((prev) => ({
              ...prev,
              users: [createdApi, ...prev.users],
            }));
          })
          .catch(() => {
            // Do not fake local persistence on API error
          });
        return;
      }

      const created: AdminUserRecord = {
        ...user,
        id: `usr-demo-${Date.now()}`,
        createdAt: nowFormatted().slice(0, 10),
        lastAccess: null,
        isDemo: true,
      };
      const audit: UserAuditEntry = {
        id: `aud-${Date.now()}`,
        timestamp: nowFormatted(),
        actor,
        action: 'Creación',
        targetUser: created.fullName,
        detail: `Cuenta creada con rol ${created.role} en ${created.portfolio}.`,
      };
      setState((prev) => ({
        ...prev,
        users: [created, ...prev.users],
        userAudit: [audit, ...prev.userAudit],
      }));
    },
    []
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<AdminUserRecord>, actor: string) => {
      if (isApiMode()) {
        void apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: patch.fullName,
            email: patch.email,
            role: patch.role?.toLowerCase(),
          }),
        }).then(() => {
          setState((prev) => ({
            ...prev,
            users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
          }));
        });
        return;
      }
      setState((prev) => {
        const target = prev.users.find((u) => u.id === id);
        const audit: UserAuditEntry = {
          id: `aud-${Date.now()}`,
          timestamp: nowFormatted(),
          actor,
          action: 'Edición',
          targetUser: patch.fullName || target?.fullName || id,
          detail: `Actualización de perfil/cartera (${patch.role ?? target?.role}).`,
        };
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
          userAudit: [audit, ...prev.userAudit],
        };
      });
    },
    []
  );

  const toggleUserStatus = useCallback((id: string, actor: string) => {
    if (isApiMode()) {
      void apiFetch(`/api/admin/users/${encodeURIComponent(id)}/toggle-status`, {
        method: 'PATCH',
      }).then(() => {
        setState((prev) => ({
          ...prev,
          users: prev.users.map((u) =>
            u.id === id
              ? { ...u, status: u.status === 'Activo' ? 'Inactivo' : 'Activo' }
              : u
          ),
        }));
      });
      return;
    }
    setState((prev) => {
      const target = prev.users.find((u) => u.id === id);
      if (!target) return prev;
      const nextStatus = target.status === 'Activo' ? 'Inactivo' : 'Activo';
      const audit: UserAuditEntry = {
        id: `aud-${Date.now()}`,
        timestamp: nowFormatted(),
        actor,
        action: nextStatus === 'Activo' ? 'Activación' : 'Desactivación',
        targetUser: target.fullName,
        detail: `Estado cambiado a ${nextStatus} (trazabilidad preservada).`,
      };
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === id ? { ...u, status: nextStatus } : u
        ),
        userAudit: [audit, ...prev.userAudit],
      };
    });
  }, []);

  const addTemplate = useCallback((tpl: DocumentTemplateRecord) => {
    if (isApiMode()) {
      throw new Error('La carga de plantillas API requiere documentService.saveTemplate con el archivo DOCX.');
    }
    setState((prev) => ({
      ...prev,
      templates: [tpl, ...prev.templates],
    }));
  }, []);

  const updateTemplate = useCallback(
    (id: string, patch: Partial<DocumentTemplateRecord>) => {
      if (isApiMode()) {
        void apiFetch(`/api/admin/templates/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: patch.name,
            description: patch.description,
            documentType: patch.documentType,
            active: patch.status ? patch.status === 'Activa' : undefined,
          }),
        }).then(() => {
          setState((prev) => ({
            ...prev,
            templates: prev.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
          }));
        });
        return;
      }
      setState((prev) => ({
        ...prev,
        templates: prev.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    },
    []
  );

  const addGeneratedDocument = useCallback((doc: GeneratedDocumentRecord) => {
    setState((prev) => ({
      ...prev,
      generatedDocuments: [doc, ...prev.generatedDocuments],
      notifications: [
        {
          id: `not-doc-${Date.now()}`,
          category: 'document',
          categoryLabel: 'Gestión documental',
          title: `Documento ${doc.code} generado`,
          message: `${doc.templateName} (${doc.format}) — ${doc.engine}.`,
          timestamp: 'Ahora',
          read: false,
          relatedPath: '/historial-documental',
          isDemo: !isApiMode(),
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const updateGeneratedDocument = useCallback(
    (id: string, patch: Partial<GeneratedDocumentRecord>) => {
      setState((prev) => ({
        ...prev,
        generatedDocuments: prev.generatedDocuments.map((d) =>
          d.id === id ? { ...d, ...patch } : d
        ),
      }));
    },
    []
  );

  const updateParameters = useCallback((next: SystemParametersState) => {
    setState((prev) => ({ ...prev, parameters: next }));
  }, []);

  const resetAllDemoData = useCallback(() => {
    localStorage.removeItem(STORE_KEY);
    setState(createInitialState());
  }, []);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      ...state,
      storeLoading,
      storeError,
      reloadStore,
      loadNotifications,
      unreadNotificationsCount,
      acknowledgeAlert,
      markNotificationRead,
      markAllNotificationsRead,
      addNotification,
      updateNotificationPrefs,
      triggerDemoSync,
      addImportJob,
      createUser,
      updateUser,
      toggleUserStatus,
      addTemplate,
      updateTemplate,
      addGeneratedDocument,
      updateGeneratedDocument,
      updateParameters,
      resetAllDemoData,
    }),
    [
      state,
      storeLoading,
      storeError,
      reloadStore,
      loadNotifications,
      unreadNotificationsCount,
      acknowledgeAlert,
      markNotificationRead,
      markAllNotificationsRead,
      addNotification,
      updateNotificationPrefs,
      triggerDemoSync,
      addImportJob,
      createUser,
      updateUser,
      toggleUserStatus,
      addTemplate,
      updateTemplate,
      addGeneratedDocument,
      updateGeneratedDocument,
      updateParameters,
      resetAllDemoData,
    ]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore must be used inside DemoStoreProvider');
  }
  return ctx;
}
