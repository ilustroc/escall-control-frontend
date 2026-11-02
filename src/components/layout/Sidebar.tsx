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
import { EscallLogo } from '../ui/EscallLogo';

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
          title: 'Operación Personal',
          items: [
            {
              name: 'Dashboard',
              href: '/dashboard',
              icon: <LayoutDashboard className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Clientes',
              href: '/clientes',
              icon: <UserCheck className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Gestiones',
              href: '/gestiones',
              icon: <PhoneCall className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Promesas de pago',
              href: '/promesas',
              icon: <CalendarClock className="w-4 h-4" />,
              allowedRoles: ['asesor'],
            },
            {
              name: 'Alertas',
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
          title: 'Principal',
          items: [
            {
              name: 'Dashboard',
              href: '/dashboard',
              icon: <LayoutDashboard className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Monitor',
              href: '/monitor',
              icon: <Activity className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Centro de control',
              href: '/centro-control',
              icon: <Server className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Operación',
          items: [
            {
              name: 'Asesores',
              href: '/asesores',
              icon: <Users className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Gestiones',
              href: '/gestiones',
              icon: <PhoneCall className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Clientes',
              href: '/clientes',
              icon: <UserCheck className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Promesas de pago',
              href: '/promesas',
              icon: <CalendarClock className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Pagos',
              href: '/pagos',
              icon: <CreditCard className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Alertas',
              href: '/alertas',
              icon: <Bell className="w-4 h-4" />,
              badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
              badgeVariant: 'danger',
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Reportes y Datos',
          items: [
            {
              name: 'Carga de archivos',
              href: '/cargas',
              icon: <UploadCloud className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista'],
            },
            {
              name: 'Historial de cargas',
              href: '/historial-cargas',
              icon: <FileSpreadsheet className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
            {
              name: 'Reportes',
              href: '/reportes',
              icon: <FileText className="w-4 h-4" />,
              allowedRoles: ['administrador', 'analista', 'supervisor'],
            },
          ],
        },
        {
          title: 'Configuración',
          items: [
            {
              name: 'Usuarios',
              href: '/administracion/usuarios',
              icon: <ShieldCheck className="w-4 h-4" />,
              allowedRoles: ['administrador'],
            },
            {
              name: 'Parámetros',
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
          'fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0022AC] text-blue-100 flex flex-col border-r border-[#001A8A] transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 bg-[#001A8A]">
          <div className="flex items-center gap-2">
            <EscallLogo variant="white" className="h-7" />
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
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
                <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-blue-200/60">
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
                            ? 'bg-[#0035C8] text-white shadow-xs font-semibold'
                            : 'text-blue-100/80 hover:text-white hover:bg-white/10'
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
        <div className="p-3 border-t border-white/10 bg-[#00177A]">
          <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-[11px]">
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Sistema Operativo</span>
            </div>
            <p className="text-blue-100/70 text-[10px] leading-tight">
              ESCALL Control v1.2 · Red Interna
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
