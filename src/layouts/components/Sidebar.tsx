import { useEffect, useRef } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { Icon } from '../../components/Icon';
import { useAppRouter } from '../../router/RouterContext';
import {
  APP_ROUTES,
  DEFAULT_APP_PATH,
  NAV_GROUPS,
  isRoutePreparedForRole,
} from '../../router/routes';
import type { UserRole } from '../../types/roles';

export interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  userRole: UserRole;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
}

export function Sidebar({
  collapsed,
  mobileOpen,
  userRole,
  onCloseMobile,
  onToggleCollapse,
}: SidebarProps) {
  const { currentPath, navigate } = useAppRouter();
  const closeMobileRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeMobileRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (path: string) => {
    navigate(path);
    if (mobileOpen) {
      onCloseMobile();
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="app-sidebar"
        className={`app-sidebar ${collapsed ? 'app-sidebar--collapsed' : ''} ${mobileOpen ? 'app-sidebar--mobile-open' : ''}`}
        aria-label="Navegación principal de ESCALL Control"
      >
        <div className="sidebar-brand-bar">
          <button
            type="button"
            className="sidebar-brand-link"
            aria-label="Ir al Dashboard de ESCALL Control"
            onClick={() => handleNavigate(DEFAULT_APP_PATH)}
          >
            <BrandLogo compact collapsed={collapsed && !mobileOpen} showTag={false} />
            {(!collapsed || mobileOpen) && (
              <span className="sidebar-product-caption">CONTROL</span>
            )}
          </button>

          {mobileOpen && (
            <button
              ref={closeMobileRef}
              type="button"
              className="icon-button sidebar-mobile-close"
              aria-label="Cerrar menú lateral"
              onClick={onCloseMobile}
            >
              <Icon name="close" width={20} height={20} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Módulos del sistema">
          {NAV_GROUPS.map((group) => {
            const items = APP_ROUTES.filter(
              (route) =>
                route.showInSidebar &&
                route.group === group.id &&
                isRoutePreparedForRole(route, userRole)
            );

            if (items.length === 0) return null;

            return (
              <div key={group.id} className="sidebar-group">
                <p
                  className="sidebar-group-title"
                  aria-hidden={collapsed && !mobileOpen}
                >
                  {group.label}
                </p>

                <ul className="sidebar-list">
                  {items.map((route) => {
                    const isActive =
                      currentPath === route.path ||
                      (route.path === '/clientes' && currentPath.startsWith('/clientes/'));
                    const preparedForRole = isRoutePreparedForRole(route, userRole);

                    return (
                      <li key={route.id} className="sidebar-item">
                        <button
                          type="button"
                          className={`sidebar-nav-btn ${isActive ? 'is-active' : ''}`}
                          aria-current={isActive ? 'page' : undefined}
                          aria-label={route.navLabel}
                          title={collapsed && !mobileOpen ? route.navLabel : undefined}
                          data-role-prepared={preparedForRole}
                          onClick={() => handleNavigate(route.path)}
                        >
                          <span className="sidebar-nav-icon" aria-hidden="true">
                            <Icon name={route.icon} width={19} height={19} />
                          </span>
                          <span className="sidebar-nav-label">{route.navLabel}</span>
                          {collapsed && !mobileOpen && (
                            <span className="sidebar-tooltip" role="tooltip">
                              {route.navLabel}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-collapse-footer-btn"
            aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
            aria-expanded={!collapsed}
            onClick={onToggleCollapse}
          >
            <Icon name="panelLeft" width={18} height={18} />
            <span className="sidebar-nav-label">
              {collapsed ? 'Expandir menú' : 'Contraer menú'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
