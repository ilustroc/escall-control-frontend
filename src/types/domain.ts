import type { UserRole } from './roles';

export type SyncJobStatus =
  | 'Completado'
  | 'En ejecución'
  | 'Pendiente'
  | 'Con observaciones'
  | 'Fallido';

export interface SyncJobRecord {
  id: string;
  processName: string;
  source: string;
  startedAt: string;
  finishedAt: string | null;
  durationSec: number;
  status: SyncJobStatus;
  processedCount: number;
  newCount: number;
  updatedCount: number;
  observedCount: number;
  errorMessage: string | null;
  isDemo: boolean;
}

export interface AdvisorPerformanceRecord {
  advisorId: string;
  advisorName: string;
  portfolio: string;
  assignedClients: number;
  managedClients: number;
  interactionsCount: number;
  directContacts: number;
  promisesCount: number;
  paymentsCount: number;
  collectedAmountDemo: number;
  coveragePctDemo: number;
  productivityScoreDemo: number;
  weeklyTrendDemo: number[];
  isDemo: boolean;
}

export interface GlobalInteractionRecord {
  id: string;
  clientId: string;
  clientDni: string;
  clientName: string;
  portfolio: string;
  operationCode: string;
  date: string;
  time: string;
  advisorId: string;
  advisorName: string;
  phone: string;
  classification: string;
  result: string;
  observation: string;
  isDemo: boolean;
}

export type PromiseStatus = 'Pendiente' | 'Cumplida' | 'Vencida' | 'Incumplida';

export interface GlobalPromiseRecord {
  id: string;
  clientId: string;
  clientDni: string;
  clientName: string;
  portfolio: string;
  operationCode: string;
  registeredDate: string;
  committedDate: string;
  amount: number;
  currency: string;
  advisorId: string;
  advisorName: string;
  status: PromiseStatus;
  observation: string | null;
  isDemo: boolean;
}

export type PaymentReconciliationStatus = 'Registrado' | 'Conciliado' | 'Observado';

export interface GlobalPaymentRecord {
  id: string;
  clientId: string;
  clientDni: string;
  clientName: string;
  portfolio: string;
  operationCode: string;
  paymentDate: string;
  reconciliationDate: string | null;
  amount: number;
  currency: string;
  transactionCode: string;
  channel: string;
  advisorId: string;
  advisorName: string;
  status: PaymentReconciliationStatus;
  observation: string | null;
  isDemo: boolean;
}

export type AlertPriority = 'Crítica' | 'Alta' | 'Media' | 'Informativa';
export type AlertCategory =
  | 'Promesa próxima a vencer'
  | 'Promesa vencida'
  | 'Error de sincronización'
  | 'Importación con observaciones'
  | 'Pago pendiente de conciliación'
  | 'Error de generación documental'
  | 'Incidencia operativa';

export interface OperationalAlert {
  id: string;
  createdAt: string;
  type: AlertCategory;
  priority: AlertPriority;
  title: string;
  description: string;
  relatedModule: string;
  relatedPath: string;
  relatedEntityId: string;
  status: 'Activa' | 'Reconocida';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  isDemo: boolean;
}

export type NotificationCategory =
  | 'sync'
  | 'import'
  | 'promise'
  | 'alert'
  | 'document'
  | 'payment';

export interface SystemNotification {
  id: string;
  category: NotificationCategory;
  categoryLabel: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedPath: string;
  relatedAlertId?: string;
  isDemo: boolean;
}

export interface NotificationPreferences {
  browserEnabled: boolean;
  alertsCritical: boolean;
  promisesDue: boolean;
  syncErrors: boolean;
  importsFinished: boolean;
  documentsReady: boolean;
}

export type ImportType = 'Asignaciones' | 'Pagos';
export type ImportStatus = 'Completado' | 'Con observaciones' | 'Fallido';

export interface ImportErrorDetail {
  row: number;
  column: string;
  message: string;
}

export interface ImportJobRecord {
  id: string;
  date: string;
  fileName: string;
  importType: ImportType;
  portfolio: string;
  period: string;
  responsibleUser: string;
  totalRows: number;
  validRows: number;
  observedRows: number;
  duplicateRows: number;
  status: ImportStatus;
  observations: string;
  errors: ImportErrorDetail[];
  isDemo: boolean;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  portfolio: string;
  status: 'Activo' | 'Inactivo';
  advisorId?: string;
  lastAccess: string | null;
  createdAt: string;
  isDemo: boolean;
}

export interface UserAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetUser: string;
  detail: string;
}

export type DocumentTemplateType =
  | 'Reporte ejecutivo'
  | 'Ficha integral del cliente'
  | 'Constancia interna de pago'
  | 'Reporte de gestiones'
  | 'Informe de importaciones'
  | 'Reporte de rendimiento'
  | 'Informe de promesas de pago';

export interface TemplateVersionEntry {
  version: string;
  updatedAt: string;
  author: string;
  notes: string;
  fileName: string;
}

export interface DocumentTemplateRecord {
  id: string;
  code: string;
  name: string;
  description: string;
  documentType: DocumentTemplateType;
  fileName: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  responsibleUser: string;
  status: 'Activa' | 'Inactiva';
  detectedVariables: string[];
  /** Base64 de archivo .docx subido en sesión demo (si el usuario cargó uno real) */
  docxBase64?: string;
  versions: TemplateVersionEntry[];
  isDemo: boolean;
}

export type DocumentGenStatus =
  | 'Pendiente'
  | 'Procesando plantilla'
  | 'Generando Word'
  | 'Convirtiendo a PDF'
  | 'Completado'
  | 'Error';

export type DocumentEngineType =
  | 'Motor local (jsPDF - Demostración)'
  | 'Motor local (JSZip DOCX - Demostración)'
  | 'iLovePDF API (Pendiente de configuración)';

export interface GeneratedDocumentRecord {
  id: string;
  code: string;
  documentType: DocumentTemplateType;
  templateId: string;
  templateName: string;
  templateVersion: string;
  generatedBy: string;
  createdAt: string;
  format: 'PDF' | 'DOCX';
  engine: DocumentEngineType;
  status: DocumentGenStatus;
  clientId?: string;
  clientName?: string;
  operationCode?: string;
  errorMessage?: string | null;
  /** Payload de variables usado para poder regenerar/descargar nuevamente */
  variablesPayload: Record<string, string>;
  isDemo: boolean;
}

export interface SystemParametersState {
  organizationName: string;
  timezone: string;
  currencyDefault: string;
  demoModeBannerVisible: boolean;
  portfolios: { id: string; code: string; name: string; active: boolean }[];
  operationalParams: {
    promiseAlertHoursBefore: number | null;
    maxDailyAttemptsPerClient: number | null;
    syncIntervalMinutes: number;
    requiresBusinessApproval: boolean;
  };
  documentParams: {
    defaultFormat: 'PDF' | 'DOCX';
    includeDemoWatermark: boolean;
    retentionDays: number;
    iLovePdfConfigured: boolean;
  };
}
