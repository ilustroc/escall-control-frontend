/**
 * Perfiles y matriz centralizada de permisos demostrativos para ESCALL Control.
 * IMPORTANTE: La visibilidad en frontend es exclusivamente estructural/visual
 * y NO constituye un mecanismo de autorización de producción.
 * En producción, cada endpoint REST del backend Laravel debe validar permisos.
 */
export type UserRole = 'Administrador' | 'Supervisor' | 'Analista' | 'Asesor';

export const ALL_ROLES: readonly UserRole[] = [
  'Administrador',
  'Supervisor',
  'Analista',
  'Asesor',
];

export const ROLE_LABELS: Record<UserRole, string> = {
  Administrador: 'Administrador',
  Supervisor: 'Supervisor',
  Analista: 'Analista',
  Asesor: 'Asesor',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  Administrador:
    'Acceso general, administración de usuarios, parámetros del sistema, gestión documental e integraciones API.',
  Supervisor:
    'Monitoreo de operaciones, rendimiento de asesores, consulta de clientes, alertas y reportes autorizados.',
  Analista:
    'Consultas operativas, indicadores, carga de datos, historial de importaciones, análisis y reportes autorizados.',
  Asesor:
    'Consulta de clientes asignados a su cartera, historial de gestiones, operaciones, promesas de pago y pagos permitidos.',
};

export interface RolePermissionSet {
  canViewAllClients: boolean;
  canManageUsers: boolean;
  canManageParameters: boolean;
  canManageTemplates: boolean;
  canRunImports: boolean;
  canViewControlCenter: boolean;
  canViewAdvisorPerformance: boolean;
  canGenerateReports: boolean;
  canAckAlerts: boolean;
  canViewIntegrations: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissionSet> = {
  Administrador: {
    canViewAllClients: true,
    canManageUsers: true,
    canManageParameters: true,
    canManageTemplates: true,
    canRunImports: true,
    canViewControlCenter: true,
    canViewAdvisorPerformance: true,
    canGenerateReports: true,
    canAckAlerts: true,
    canViewIntegrations: true,
  },
  Supervisor: {
    canViewAllClients: true,
    canManageUsers: false,
    canManageParameters: false,
    canManageTemplates: true,
    canRunImports: false,
    canViewControlCenter: true,
    canViewAdvisorPerformance: true,
    canGenerateReports: true,
    canAckAlerts: true,
    canViewIntegrations: false,
  },
  Analista: {
    canViewAllClients: true,
    canManageUsers: false,
    canManageParameters: false,
    canManageTemplates: false,
    canRunImports: true,
    canViewControlCenter: true,
    canViewAdvisorPerformance: true,
    canGenerateReports: true,
    canAckAlerts: true,
    canViewIntegrations: false,
  },
  Asesor: {
    canViewAllClients: false,
    canManageUsers: false,
    canManageParameters: false,
    canManageTemplates: false,
    canRunImports: false,
    canViewControlCenter: false,
    canViewAdvisorPerformance: false,
    canGenerateReports: false,
    canAckAlerts: true,
    canViewIntegrations: false,
  },
};
