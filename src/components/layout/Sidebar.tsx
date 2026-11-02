import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Activity,
  Server,
  Users,
  PhoneCall,
  UserCheck,
  CalendarClock,
  CreditCard,
  Bell,
  UploadCloud,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';

import { UserRole } from '../../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  allowedRoles?: UserRole[];
  badge?: string | number;
  badgeVariant?: 'danger' | 'warning' | 'info';
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { role, currentUser } = useAuth();

  // Calcular conteo de alertas activas según el rol
  let activeAlertsCount = 0;
  if (role === 'asesor' && currentUser?.advisorId) {
    const customers = storage.getCustomers().filter(c => c.assignedAdvisorId === currentUser.advisorId);
    const interactions = storage.getInteractions().filter(i => i.advisorId === currentUser.advisorId);
    const promises = storage.getPromises().filter(p => p.advisorId === currentUser.advisorId);

    const managedIds = new Set(interactions.map(i => i.customerId));
    const unmanaged = customers.filter(c => !managedIds.has(c.id)).length;
    const dueSoon = promises.filter(p => p.status === 'vence_hoy').length;
    const overdue = promises.filter(p => p.status === 'vencida' || p.status === 'incumplida').length;

    if (unmanaged > 0) activeAlertsCount++;
    if (dueSoon > 0) activeAlertsCount++;
    if (overdue > 0) activeAlertsCount++;
  } else {
    activeAlertsCount = storage.getAlerts().filter(a => !a.isAcknowledged).length;
  }

  const navigationGroups: NavGroup[] = role === 'asesor'
    ? [
        {
          title: 'Mi Gestión Operativa',
          items: [
            {
              name: 'Dashboard Personal',
              href: '/dashboard',
              icon: <LayoutDashboard className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Mis Clientes',
              href: '/clientes',
              icon: <UserCheck className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Mis Gestiones',
              href: '/gestiones',
              icon: <PhoneCall className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Mis Promesas de Pago',
              href: '/promesas',
              icon: <CalendarClock className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Mis Alertas',
              href: '/alertas',
              icon: <Bell className="w-4 h-4" />,
              badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
              badgeVariant: 'danger',
              allowedRoles: ['asesor'],
            },
          ],
        },
      ]
    : [
        {
          title: 'Resumen',
          items: [
            {
              name: 'Dashboard General',
              href: '/dashboard',
              icon: <LayoutDashboard className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Monitor Operativo',
              href: '/monitor',
              icon: <Activity className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Centro de Control',
              href: '/centro-control',
              icon: <Server className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Seguimiento Operativo',
          items: [
            {
              name: 'Rendimiento Asesores',
              href: '/asesores',
              icon: <Users className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Gestiones de Cobranza',
              href: '/gestiones',
              icon: <PhoneCall className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Clientes & Ficha 360°',
              href: '/clientes',
              icon: <UserCheck className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Promesas de Pago (PDP)',
              href: '/promesas',
              icon: <CalendarClock className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Registro de Pagos',
              href: '/pagos',
              icon: <CreditCard className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Centro de Alertas',
              href: '/alertas',
              icon: <Bell className="w-4 h-4" />,
              badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
              badgeVariant: 'danger',
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Datos & Reportes',
          items: [
            {
              name: 'Carga de Información',
              href: '/cargas',
              icon: <UploadCloud className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista'],
            },
            {
              name: 'Historial de Cargas',
              href: '/historial-cargas',
              icon: <FileSpreadsheet className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Generador de Reportes',
              href: '/reportes',
              icon: <FileText className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Administración',
          items: [
            {
              name: 'Usuarios & Permisos',
              href: '/administracion/usuarios',
              icon: <ShieldCheck className="w-4 h-4" />,
              allowedRoles: ['administrador'],
            },
            {
              name: 'Parámetros del Sistema',
              href: '/administracion/parametros',
              icon: <Settings className="w-4 h-4" />,
              allowedRoles: ['administrador'],
            },
          ],
        },
      ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={clsx(
          'fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#102A43] text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 bg-[#0d2236]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold shadow-sm tracking-wider">
              EC
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-base tracking-tight">ESCALL</span>
                <span className="text-xs font-semibold px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Control
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Gestión de Cobranzas Perú</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 scrollbar-thin">
          {navigationGroups.map(group => {
            // Filtrar items según rol actual
            const visibleItems = group.items.filter(
              item => !item.allowedRoles || item.allowedRoles.includes(role)
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title}>
                <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {group.title}
                </div>
                <div className="space-y-1">
                  {visibleItems.map(item => (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={onClose}
                      className={({ isActive }) =>
                        clsx(
                          'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors group',
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs font-semibold'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                        )
                      }
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="shrink-0">{item.icon}</span>
                        <span className="truncate">{item.name}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span
                          className={clsx(
                            'text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0',
                            item.badgeVariant === 'danger'
                              ? 'bg-rose-500 text-white'
                              : 'bg-amber-500 text-white'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom context status */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0c1f31]">
          <div className="p-2.5 rounded-lg bg-slate-800/40 border border-slate-700/50 text-[11px]">
            <div className="flex items-center gap-1.5 text-amber-400 font-medium mb-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Modo Demostración</span>
            </div>
            <p className="text-slate-400 text-[10px] leading-relaxed">
              Sin integración real con Gesthor. Datos de prueba cargados en staging.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
