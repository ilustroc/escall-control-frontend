import { useState } from 'react';
import { AccessibilityProvider } from './components/AccessibilityContext';
import { DemoStoreProvider } from './context/DemoStoreContext';
import { Login } from './features/auth/Login';
import { getDemoSessionByRole } from './features/auth/demoAuth';
import type { Session } from './features/auth/demoAuth';
import { AppLayout } from './layouts/AppLayout';
import { AppRouterView } from './router/AppRouterView';
import { RouterProvider } from './router/RouterContext';
import { DEFAULT_APP_PATH } from './router/routes';
import type { UserRole } from './types/roles';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  const handleLogin = (nextSession: Session) => {
    setSession(nextSession);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', DEFAULT_APP_PATH);
    }
  };

  const handleLogout = () => {
    setSession(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      document.title = 'ESCALL Control | Iniciar sesión';
    }
  };

  const handleSwitchDemoRole = (nextRole: UserRole) => {
    setSession(getDemoSessionByRole(nextRole));
  };

  return (
    <AccessibilityProvider>
      <DemoStoreProvider>
        {session ? (
          <RouterProvider>
            <AppLayout
              session={session}
              onSwitchDemoRole={handleSwitchDemoRole}
              onLogout={handleLogout}
            >
              <AppRouterView session={session} />
            </AppLayout>
          </RouterProvider>
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </DemoStoreProvider>
    </AccessibilityProvider>
  );
}
