import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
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

interface PersistedDemoState {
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

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedDemoState>(loadPersistedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage está lleno (ej. archivos .docx muy grandes)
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
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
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
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }));
    },
    []
  );

  const triggerDemoSync = useCallback((processName?: string) => {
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
          isDemo: true,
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
    setState((prev) => ({
      ...prev,
      templates: [tpl, ...prev.templates],
    }));
  }, []);

  const updateTemplate = useCallback(
    (id: string, patch: Partial<DocumentTemplateRecord>) => {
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
          isDemo: true,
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
