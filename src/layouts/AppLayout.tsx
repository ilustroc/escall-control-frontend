import { useDemoStore } from '../context/DemoStoreContext';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AccessibilityPanel } from '../components/AccessibilityPanel';
import type { Session } from '../features/auth/demoAuth';
import type { UserRole } from '../types/roles';
import { Breadcrumb } from './components/Breadcrumb';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';

const SIDEBAR_STORAGE_KEY = 'escall-sidebar-collapsed';

function readSidebarPreference(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export interface AppLayoutProps {
  session: Session;
  onSwitchDemoRole: (role: UserRole) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppLayout({
  session,
  onSwitchDemoRole,
  onLogout,
  children,
}: AppLayoutProps) {
  const { storeLoading, storeError, reloadStore } = useDemoStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(
    readSidebarPreference
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed));
    } catch {
      // Ignore storage access errors
    }
  }, [sidebarCollapsed]);

  return (
    <div
      className={`app-shell ${sidebarCollapsed ? 'app-shell--sidebar-collapsed' : ''}`}
    >
      <a href="#app-main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        userRole={session.role}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="app-workspace">
        <Header
          session={session}
          sidebarCollapsed={sidebarCollapsed}
          mobileMenuOpen={mobileMenuOpen}
          onToggleDesktopSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          onSwitchDemoRole={onSwitchDemoRole}
          onOpenAccessibility={() => setAccessibilityOpen(true)}
          onLogout={onLogout}
        />

        <main id="app-main-content" className="app-main" tabIndex={-1}>
          <div className="app-main-inner">
            <Breadcrumb />
            {storeLoading && <div role="status" aria-live="polite" className="module-card" aria-busy="true">Cargando datos del módulo…</div>}
            {storeError && <div role="alert" className="inline-feedback inline-feedback--error">{storeError} <button type="button" onClick={reloadStore}>Reintentar</button></div>}
            {children}
          </div>
        </main>

        <Footer onOpenAccessibility={() => setAccessibilityOpen(true)} />
      </div>

      <AccessibilityPanel
        hideTrigger
        controlledOpen={accessibilityOpen}
        onControlledClose={() => setAccessibilityOpen(false)}
      />
    </div>
  );
}
