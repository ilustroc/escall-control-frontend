import { useState } from 'react';
import { Icon } from '../../components/Icon';
import type { Session } from '../../features/auth/demoAuth';
import type { UserRole } from '../../types/roles';
import { GlobalSearch } from './GlobalSearch';
import { NotificationDropdown } from './NotificationDropdown';
import { UserProfileDropdown } from './UserProfileDropdown';

export interface HeaderProps {
  session: Session;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  onToggleDesktopSidebar: () => void;
  onToggleMobileMenu: () => void;
  onSwitchDemoRole: (role: UserRole) => void;
  onOpenAccessibility: () => void;
  onLogout: () => void;
}

export function Header({
  session,
  sidebarCollapsed,
  mobileMenuOpen,
  onToggleDesktopSidebar,
  onToggleMobileMenu,
  onSwitchDemoRole,
  onOpenAccessibility,
  onLogout,
}: HeaderProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="app-header">
      <div className="app-header-bar">
        {/* 1. Sidebar expand/collapse button (desktop) & drawer toggle (mobile) */}
        <div className="header-left-controls">
          <button
            type="button"
            className="header-icon-trigger header-sidebar-toggle-desktop"
            aria-label={
              sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'
            }
            aria-expanded={!sidebarCollapsed}
            aria-controls="app-sidebar"
            onClick={onToggleDesktopSidebar}
          >
            <Icon name="panelLeft" width={20} height={20} />
          </button>

          <button
            type="button"
            className="header-icon-trigger header-sidebar-toggle-mobile"
            aria-label={
              mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="app-sidebar"
            onClick={onToggleMobileMenu}
          >
            <Icon name="menu" width={20} height={20} />
          </button>
        </div>

        {/* 2 & 3. Global Search + Corporate Blue "Buscar" Button */}
        <div className="header-search-slot">
          <GlobalSearch session={session} />
        </div>

        {/* Mobile expandable search trigger */}
        <div className="header-right-controls">
          <button
            type="button"
            className={`header-icon-trigger header-mobile-search-btn ${mobileSearchOpen ? 'is-open' : ''}`}
            aria-label={
              mobileSearchOpen ? 'Ocultar buscador global' : 'Mostrar buscador global'
            }
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((prev) => !prev)}
          >
            <Icon name="search" width={20} height={20} />
          </button>

          {/* 4. Notification Bell */}
          <NotificationDropdown />

          {/* 5. Authenticated User Profile */}
          <UserProfileDropdown
            session={session}
            onSwitchDemoRole={onSwitchDemoRole}
            onOpenAccessibility={onOpenAccessibility}
            onLogout={onLogout}
          />
        </div>
      </div>

      {/* Expandable Search Drawer for Mobile viewports */}
      {mobileSearchOpen && (
        <div className="header-mobile-search-drawer">
          <GlobalSearch
            session={session}
            mobileExpanded
            onCloseMobile={() => setMobileSearchOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
