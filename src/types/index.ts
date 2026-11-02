export type UserRole = 'administrador' | 'analista' | 'supervisor' | 'asesor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'activo' | 'inactivo';
  lastLogin?: string;
  avatar?: string;
  advisorId?: string; // Vinculación con asesor operativo para rol Asesor
}

export interface Portfolio {
  id: string;
  code: string;
  name: string;
  description: string;
  totalDebt: number;
}

export interface Advisor {
  id: string;
  code: string;
  name: string;
  portfolioId: string;
  portfolioName: string;
  status: 'activo' | 'inactivo';
  email: string;
  targetInteractions: number;
}

export interface Account {
  id: string;
  accountNumber: string;
  customerId: string;
  portfolioId: string;
  portfolioName: string;
  totalDebt: number;
  capitalDebt: number;
  daysPastDue: number; // Tramo de mora (días de atraso)
  status: 'activo' | 'judicial' | 'castigado' | 'cancelado';
}

export interface Customer {
  id: string;
  documentNumber: string; // DNI o RUC ficticio
  documentType: 'DNI' | 'RUC';
  fullName: string;
  phone: string;
  altPhone?: string;
  email: string;
  city: string;
  address: string;
  assignedAdvisorId: string;
  assignedAdvisorName: string;
  portfolioId: string;
  portfolioName: string;
  period: string; // YYYYMM (ej. 202610, 202611)
  totalDebt: number;
  accounts: Account[];
}

export type ContactType = 'CD' | 'CI' | 'NC'; // Contacto Directo, Indirecto, No Contacto
export type SubContactType = 'CD+' | 'CD-' | 'CI' | 'NC_BUZON' | 'NC_NO_CONTESTA' | 'NC_NUMERO_EQUIVOCADO' | 'NC_APAGADO';

export interface Interaction {
  id: string;
  customerId: string;
  customerName: string;
  customerDoc: string;
  advisorId: string;
  advisorName: string;
  portfolioId: string;
  portfolioName: string;
  accountId?: string;
  dateTime: string; // ISO 8601 YYYY-MM-DDTHH:mm:ss
  contactType: ContactType;
  subContactType: SubContactType;
  typification: string; // e.g., "Compromiso de Pago", "Titular no disponible", "Número equivocado", etc.
  notes: string;
  channel: 'Llamada Saliente' | 'WhatsApp' | 'SMS' | 'Visita';
  durationSeconds: number;
  period: string; // YYYYMM
}

export type PromiseStatus = 'vigente' | 'vence_hoy' | 'vencida' | 'cumplida' | 'incumplida';

export interface PaymentPromise {
  id: string;
  customerId: string;
  customerName: string;
  customerDoc: string;
  advisorId: string;
  advisorName: string;
  portfolioId: string;
  portfolioName: string;
  accountId: string;
  interactionId: string;
  amount: number; // Monto en Soles (PEN)
  promiseDate: string; // Fecha acordada YYYY-MM-DD
  creationDate: string; // Fecha en que se tomó el compromiso YYYY-MM-DD
  status: PromiseStatus;
  paymentId?: string; // ID de pago vinculado si se cumplió
  paidAmount?: number;
  notes: string;
  period: string;
}

export interface Payment {
  id: string;
  customerId: string;
  customerName: string;
  customerDoc: string;
  accountId: string;
  portfolioId: string;
  portfolioName: string;
  amount: number; // En PEN
  paymentDate: string; // YYYY-MM-DD
  channel: 'BCP' | 'BBVA' | 'Interbank' | 'Banco de la Nación' | 'Caja Arequipa';
  operationNumber: string;
  promiseId?: string; // Vinculación con PDP
  reconciled: boolean; // Conciliado
  period: string;
  advisorId?: string; // Asesor asignado al deudor
}

export interface ImportBatch {
  id: string;
  fileName: string;
  fileType: 'asignaciones' | 'gestiones' | 'pagos';
  period: string;
  importedAt: string; // ISO string
  importedBy: string; // Nombre y rol
  totalRows: number;
  validRows: number;
  observedRows: number;
  status: 'exitoso' | 'con_observaciones' | 'fallido';
  sourceType: 'manual_csv' | 'simulado' | 'staging_demo';
  issues: ImportIssue[];
}

export interface ImportIssue {
  row: number;
  column: string;
  fieldValue: string;
  errorMessage: string;
  severity: 'error' | 'advertencia';
}

export type AlertSeverity = 'critica' | 'advertencia' | 'informativa';
export type AlertCategory = 
  | 'sin_gestion'
  | 'baja_intensidad'
  | 'pdp_por_vencer'
  | 'pdp_vencida'
  | 'proceso_desactualizado'
  | 'carga_observada'
  | 'caida_indicador';

export interface OperationalAlert {
  id: string;
  title: string;
  description: string;
  category: AlertCategory;
  severity: AlertSeverity;
  count: number;
  details: string;
  criteria: string;
  createdAt: string;
  targetRoute: string; // Ruta a la que navega con filtros
  targetParams?: Record<string, string>;
  isAcknowledged: boolean;
}

export interface BusinessParameters {
  lowIntensityThreshold: number; // Umbral de gestiones mínimas por cliente para no considerar baja intensidad
  promiseGraceDays: number; // Días de gracia para considerar PDP vencida
  coverageTargetPercent: number; // Meta de cobertura (%)
  contactabilityTargetPercent: number; // Meta de contactabilidad (%)
  lastCutoffDate: string; // Fecha y hora del último corte
  dataCutoffLabel: string; // ej. "Corte al 02/11/2026 01:00 (Demostrativo)"
}

export interface GlobalFilterState {
  period: string; // '202611' | '202610' | 'todos'
  portfolioId: string; // 'todos' | portfolioId
  advisorId: string; // 'todos' | advisorId
  dateRange: {
    startDate: string;
    endDate: string;
  };
}
