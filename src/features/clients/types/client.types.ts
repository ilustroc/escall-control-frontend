import type { UserRole } from '../../../types/roles';

/**
 * Interfaces de dominio del módulo Clientes (ESCALL Control).
 * Estructura preparada para mapear la fuente real (CARTERA, CODIGO, DOCUMENTO,
 * NOMBRE_CLIENTE, ENTIDAD, COSECHA, etc.) sin asumir nombres definitivos de BD
 * ni inventar fórmulas financieras.
 * Todos los campos opcionales o nulos deben mostrarse como "Sin información".
 */

export interface Operation {
  /** Identificador interno de la fila / operación */
  id: string;
  /** Código de operación (p. ej. CODIGO en el archivo fuente) */
  operationCode: string;
  /** Cartera asignada (p. ej. CARTERA) */
  portfolio: string | null;
  /** Entidad financiera de origen (p. ej. ENTIDAD) */
  entity: string | null;
  /** Cosecha / Sub-cosecha */
  vintage: string | null;
  subVintage: string | null;
  /** Fecha de compra (valores centinela como 1900-01-01 deben normalizarse a null) */
  purchaseDate: string | null;
  /** Tipo de deuda y situación judicial */
  debtType: string | null;
  judicialStatus: string | null;
  /** Producto y subproducto */
  product: string | null;
  subProduct: string | null;
  /** Año de castigo */
  writeOffYear: number | null;
  /** Rango referencial de capital */
  capitalRange: string | null;
  /** Deuda capital (campo independiente, no equivale a deuda total) */
  capitalDebt: number | null;
  /** Deuda total reportada por la fuente */
  totalDebt: number | null;
  /** Saldo pendiente explícito si la fuente lo provee de forma separada */
  pendingBalance: number | null;
  /** Monto de descuento referencial reportado por la fuente */
  discountAmount: number | null;
  /** Estado de pago reportado por la fuente */
  paymentStatusLabel: string | null;
  /** Moneda reportada (si existe) */
  currency: string | null;
}

export interface ContactPhone {
  id: string;
  number: string;
  type: string | null;
  status: string | null;
  priority: string | null;
  lastInteractionDate: string | null;
  contactResult: string | null;
}

export interface Interaction {
  id: string;
  date: string | null;
  time: string | null;
  advisorName: string | null;
  phone: string | null;
  operationCode: string | null;
  classification: string | null;
  result: string | null;
  observation: string | null;
}

export interface PaymentPromise {
  id: string;
  operationCode: string | null;
  promiseDate: string | null;
  amount: number | null;
  currency: string | null;
  status: string | null;
  observation: string | null;
}

export interface Payment {
  id: string;
  operationCode: string | null;
  paymentDate: string | null;
  amount: number | null;
  currency: string | null;
  channel: string | null;
  reference: string | null;
  /** Diferencia pagos registrados vs. conciliados únicamente si la fuente lo provee */
  reconciliationStatus: 'Registrado' | 'Conciliado' | null;
}

export interface ClientDocument {
  id: string;
  name: string;
  templateName: string | null;
  operationCode: string | null;
  createdAt: string | null;
  status: string | null;
  format: 'PDF' | 'DOCX' | null;
}

export interface Client {
  /** Identificador de ruta (/clientes/:id) */
  id: string;
  /** Documento de identidad (DNI) */
  documentNumber: string;
  /** Nombres y apellidos completos */
  fullName: string;
  /** Cartera principal asociada */
  portfolio: string | null;
  /** Entidad financiera principal (si aplica) */
  entity: string | null;
  /** Identificador ficticio de asesor asignado para simular alcance del rol ASESOR */
  assignedAdvisorId: string;
  /** Nombre del asesor asignado */
  assignedAdvisorName: string | null;
  /** Estado general del cliente si la fuente lo entrega */
  clientStatus: string | null;
  /** Fecha/resumen de última gestión si existe */
  lastInteractionDate: string | null;
  lastInteractionSummary: string | null;
  /** Ubicación geográfica (campos opcionales/nulos) */
  department: string | null;
  province: string | null;
  district: string | null;
  address: string | null;
  email: string | null;
  /** Resumen financiero explícito provisto por fuente (null => "Sin información") */
  reportedTotalDebt: number | null;
  reportedPendingBalance: number | null;
  reportedCurrency: string | null;
  /** Subentidades 360° */
  operations: Operation[];
  phones: ContactPhone[];
  interactions: Interaction[];
  promises: PaymentPromise[];
  payments: Payment[];
  documents: ClientDocument[];
  /** Marca explícita de registro ficticio de demostración */
  isDemoRecord: boolean;
}

export interface ClientSearchItem {
  id: string;
  documentNumber: string;
  fullName: string;
  portfolio: string | null;
  operationsCount: number;
  assignedAdvisorId: string;
  assignedAdvisorName: string | null;
  clientStatus: string | null;
}

export interface ClientAccessContext {
  role: UserRole;
  /** Identificador ficticio del asesor cuando el perfil es ASESOR */
  advisorId?: string;
}

export interface ClientSearchOptions {
  /**
   * Extensión futura para búsqueda por código de operación (CODIGO).
   * Permanece deshabilitada hasta recibir autorización explícita.
   */
  allowOperationCodeSearch?: false;
}

export type ClientDetailResult =
  | { status: 'found'; client: Client }
  | { status: 'forbidden'; message: string }
  | { status: 'not_found'; message: string };
