import { useEffect, useState } from 'react';
import { AccessibilityProvider } from './components/AccessibilityContext';
import { DemoStoreProvider } from './context/DemoStoreContext';
import { Login } from './features/auth/Login';
import {
  getDemoSessionByRole,
  logoutSession,
  restoreApiSession,
} from './features/auth/demoAuth';
import type { Session } from './features/auth/demoAuth';
import { AppLayout } from './layouts/AppLayout';
import { AppRouterView } from './router/AppRouterView';
import { RouterProvider } from './router/RouterContext';
import { DEFAULT_APP_PATH } from './router/routes';
import { isApiMode } from './services/apiConfig';
import type { UserRole } from './types/roles';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(isApiMode());

  useEffect(() => {
    if (!isApiMode()) return;
    let mounted = true;
    restoreApiSession()
      .then((restored) => {
        if (mounted && restored) {
          setSession(restored);
        }
      })
      .finally(() => {
        if (mounted) setCheckingSession(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = (nextSession: Session) => {
    setSession(nextSession);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', DEFAULT_APP_PATH);
    }
  };

  const handleLogout = () => {
    void logoutSession();
    setSession(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      document.title = 'ESCALL Control | Iniciar sesión';
    }
  };

  const handleSwitchDemoRole = (nextRole: UserRole) => {
    if (isApiMode()) return;
    setSession(getDemoSessionByRole(nextRole));
  };

  if (checkingSession) {
    return null;
  }

  return (
    <AccessibilityProvider>
      <DemoStoreProvider isAuthenticated={Boolean(session)}>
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
