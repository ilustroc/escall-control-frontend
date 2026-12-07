import type { IconName } from '../components/Icon';
import { ALL_ROLES } from '../types/roles';
import type { UserRole } from '../types/roles';

export type NavGroupId = 'general' | 'operaciones' | 'datos-reportes' | 'administracion';

export interface NavGroupMeta {
  id: NavGroupId;
  label: string;
}

export interface AppRouteMeta {
  id: string;
  path: string;
  title: string;
  navLabel: string;
  group?: NavGroupId;
  groupLabel?: string;
  icon: IconName;
  description: string;
  /** Roles preparados a nivel de arquitectura (sin bloqueo definitivo en esta fase) */
  preparedRoles: readonly UserRole[];
  /** Alcance planificado para mostrar contexto en pantallas provisionales */
  plannedCapabilities?: string[];
  showInSidebar: boolean;
}

export const NAV_GROUPS: readonly NavGroupMeta[] = [
  { id: 'general', label: 'GENERAL' },
  { id: 'operaciones', label: 'OPERACIONES' },
  { id: 'datos-reportes', label: 'DATOS Y REPORTES' },
  { id: 'administracion', label: 'ADMINISTRACIÓN' },
];

export const APP_ROUTES: readonly AppRouteMeta[] = [
  // GENERAL
  {
    id: 'dashboard',
    path: '/dashboard',
    title: 'Dashboard',
    navLabel: 'Dashboard',
    group: 'general',
    groupLabel: 'General',
    icon: 'layoutDashboard',
    description: 'Vista principal de bienvenida y espacio preparado para indicadores operativos.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },
  {
    id: 'centro-control',
    path: '/centro-control',
    title: 'Centro de control',
    navLabel: 'Centro de control',
    group: 'general',
    groupLabel: 'General',
    icon: 'sliders',
    description: 'Supervisión centralizada de la operación diaria de cobranzas.',
    preparedRoles: ['Administrador', 'Supervisor', 'Analista'],
    showInSidebar: true,
  },
  {
    id: 'rendimiento-asesores',
    path: '/rendimiento-asesores',
    title: 'Rendimiento de asesores',
    navLabel: 'Rendimiento de asesores',
    group: 'general',
    groupLabel: 'General',
    icon: 'barChart',
    description: 'Seguimiento del desempeño operativo del equipo de cobranzas.',
    preparedRoles: ['Administrador', 'Supervisor', 'Analista'],
    showInSidebar: true,
  },

  // OPERACIONES
  {
    id: 'gestiones',
    path: '/gestiones',
    title: 'Gestiones',
    navLabel: 'Gestiones',
    group: 'operaciones',
    groupLabel: 'Operaciones',
    icon: 'clipboardList',
    description: 'Registro, consulta y control de gestiones de cobranza.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },
  {
    id: 'clientes',
    path: '/clientes',
    title: 'Clientes',
    navLabel: 'Clientes',
    group: 'operaciones',
    groupLabel: 'Operaciones',
    icon: 'users',
    description: 'Directorio de cartera y seguimiento detallado de clientes.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },
  {
    id: 'promesas-pago',
    path: '/promesas-pago',
    title: 'Promesas de pago',
    navLabel: 'Promesas de pago',
    group: 'operaciones',
    groupLabel: 'Operaciones',
    icon: 'calendar',
    description: 'Control de compromisos y acuerdos de pago vigentes.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },
  {
    id: 'pagos',
    path: '/pagos',
    title: 'Pagos',
    navLabel: 'Pagos',
    group: 'operaciones',
    groupLabel: 'Operaciones',
    icon: 'creditCard',
    description: 'Conciliación y seguimiento de abonos registrados.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },
  {
    id: 'alertas',
    path: '/alertas',
    title: 'Alertas',
    navLabel: 'Alertas',
    group: 'operaciones',
    groupLabel: 'Operaciones',
    icon: 'bell',
    description: 'Monitoreo de incidencias y alertas operativas prioritarias.',
    preparedRoles: ALL_ROLES,
    showInSidebar: true,
  },

  // DATOS Y REPORTES
  {
    id: 'carga-datos',
    path: '/carga-datos',
    title: 'Carga de datos',
    navLabel: 'Carga de datos',
    group: 'datos-reportes',
    groupLabel: 'Datos y reportes',
    icon: 'upload',
    description: 'Importación y validación de archivos operativos de cartera.',
    preparedRoles: ['Administrador', 'Analista'],
    showInSidebar: true,
  },
  {
    id: 'historial-importaciones',
    path: '/historial-importaciones',
    title: 'Historial de importaciones',
    navLabel: 'Historial de importaciones',
    group: 'datos-reportes',
    groupLabel: 'Datos y reportes',
    icon: 'history',
    description: 'Registro cronológico de cargas ejecutadas y estados de validación.',
    preparedRoles: ['Administrador', 'Analista', 'Supervisor'],
    showInSidebar: true,
  },
  {
    id: 'reportes',
    path: '/reportes',
    title: 'Reportes',
    navLabel: 'Reportes',
    group: 'datos-reportes',
    groupLabel: 'Datos y reportes',
    icon: 'fileChart',
    description: 'Generación y exportación de reportes gerenciales y operativos.',
    preparedRoles: ['Administrador', 'Supervisor', 'Analista'],
    showInSidebar: true,
  },

  // ADMINISTRACIÓN
  {
    id: 'usuarios',
    path: '/usuarios',
    title: 'Usuarios',
    navLabel: 'Usuarios',
    group: 'administracion',
    groupLabel: 'Administración',
    icon: 'userCog',
    description: 'Administración de cuentas corporativas y asignación de perfiles.',
    preparedRoles: ['Administrador'],
    showInSidebar: true,
  },
  {
    id: 'parametros-sistema',
    path: '/parametros-sistema',
    title: 'Parámetros del sistema',
    navLabel: 'Parámetros del sistema',
    group: 'administracion',
    groupLabel: 'Administración',
    icon: 'settings',
    description: 'Configuración general de reglas y catálogos de la plataforma.',
    preparedRoles: ['Administrador'],
    showInSidebar: true,
  },
  {
    id: 'plantillas-documentales',
    path: '/plantillas-documentales',
    title: 'Plantillas documentales',
    navLabel: 'Plantillas documentales',
    group: 'administracion',
    groupLabel: 'Administración',
    icon: 'fileText',
    description: 'Gestión de plantillas Word y variables dinámicas para comunicaciones de cobranza.',
    preparedRoles: ['Administrador', 'Supervisor'],
    plannedCapabilities: [
      'Carga y administración de plantillas Word (.docx)',
      'Configuración de variables dinámicas por cliente y operación',
      'Generación automatizada de documentos operativos',
      'Conversión a PDF mediante integración futura con iLovePDF API',
      'Envío de documentos mediante correo electrónico corporativo',
    ],
    showInSidebar: true,
  },
  {
    id: 'historial-documental',
    path: '/historial-documental',
    title: 'Historial documental',
    navLabel: 'Historial documental',
    group: 'administracion',
    groupLabel: 'Administración',
    icon: 'folderClock',
    description: 'Trazabilidad y auditoría de documentos generados, convertidos y enviados.',
    preparedRoles: ['Administrador', 'Supervisor', 'Analista'],
    showInSidebar: true,
  },
  {
    id: 'integraciones-api',
    path: '/integraciones-api',
    title: 'Integraciones API',
    navLabel: 'Integraciones API',
    group: 'administracion',
    groupLabel: 'Administración',
    icon: 'plug',
    description: 'Estado real y pruebas de las APIs internas, nativas del navegador y externas.',
    preparedRoles: ['Administrador'],
    showInSidebar: true,
  },

  // CUENTA Y NOTIFICACIONES
  {
    id: 'notificaciones',
    path: '/notificaciones',
    title: 'Centro de notificaciones',
    navLabel: 'Notificaciones',
    groupLabel: 'Operaciones',
    icon: 'bell',
    description: 'Historial de avisos, preferencias y configuración de Web Notifications API.',
    preparedRoles: ALL_ROLES,
    showInSidebar: false,
  },
  {
    id: 'mi-perfil',
    path: '/mi-perfil',
    title: 'Mi perfil',
    navLabel: 'Mi perfil',
    groupLabel: 'Cuenta',
    icon: 'user',
    description: 'Consulta de información básica de la sesión autenticada.',
    preparedRoles: ALL_ROLES,
    showInSidebar: false,
  },
  {
    id: 'preferencias',
    path: '/preferencias',
    title: 'Preferencias',
    navLabel: 'Preferencias',
    groupLabel: 'Cuenta',
    icon: 'sliders',
    description: 'Configuraciones personales de la cuenta y del entorno de trabajo.',
    preparedRoles: ALL_ROLES,
    showInSidebar: false,
  },
];

export const DEFAULT_APP_PATH = '/dashboard';

export function findRouteByPath(path: string): AppRouteMeta {
  const normalized = path.replace(/\/+$/, '') || DEFAULT_APP_PATH;
  return (
    APP_ROUTES.find((route) => route.path === normalized) ??
    APP_ROUTES[0]
  );
}

/**
 * Helper estructural para futuros permisos por rol.
 * En esta etapa todas las rutas se mantienen navegables para revisión IHM.
 */
export function isRoutePreparedForRole(route: AppRouteMeta, role: UserRole): boolean {
  return route.preparedRoles.includes(role);
}
