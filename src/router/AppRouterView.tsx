import { lazy, Suspense, useEffect } from 'react';
import { AppErrorBoundary } from '../components/AppErrorBoundary';
import type { Session } from '../features/auth/demoAuth';
import { useAppRouter } from './RouterContext';
import { DEFAULT_APP_PATH, isRoutePreparedForRole } from './routes';

const DashboardPage = lazy(() =>
  import('../features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ControlCenterPage = lazy(() =>
  import('../features/control-center/ControlCenterPage').then((m) => ({ default: m.ControlCenterPage }))
);
const AdvisorPerformancePage = lazy(() =>
  import('../features/advisors/AdvisorPerformancePage').then((m) => ({ default: m.AdvisorPerformancePage }))
);
const InteractionsPage = lazy(() =>
  import('../features/interactions/InteractionsPage').then((m) => ({ default: m.InteractionsPage }))
);
const ClientsPage = lazy(() =>
  import('../features/clients/pages/ClientsPage').then((m) => ({ default: m.ClientsPage }))
);
const ClientDetailPage = lazy(() =>
  import('../features/clients/pages/ClientDetailPage').then((m) => ({ default: m.ClientDetailPage }))
);
const PromisesPage = lazy(() =>
  import('../features/promises/PromisesPage').then((m) => ({ default: m.PromisesPage }))
);
const PaymentsPage = lazy(() =>
  import('../features/payments/PaymentsPage').then((m) => ({ default: m.PaymentsPage }))
);
const AlertsPage = lazy(() =>
  import('../features/alerts/AlertsPage').then((m) => ({ default: m.AlertsPage }))
);
const NotificationsPage = lazy(() =>
  import('../features/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const DataUploadPage = lazy(() =>
  import('../features/imports/DataUploadPage').then((m) => ({ default: m.DataUploadPage }))
);
const ImportHistoryPage = lazy(() =>
  import('../features/imports/ImportHistoryPage').then((m) => ({ default: m.ImportHistoryPage }))
);
const ReportsPage = lazy(() =>
  import('../features/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const UsersAdminPage = lazy(() =>
  import('../features/administration/UsersAdminPage').then((m) => ({ default: m.UsersAdminPage }))
);
const SystemParametersPage = lazy(() =>
  import('../features/administration/SystemParametersPage').then((m) => ({ default: m.SystemParametersPage }))
);
const DocumentTemplatesPage = lazy(() =>
  import('../features/documents/DocumentTemplatesPage').then((m) => ({ default: m.DocumentTemplatesPage }))
);
const DocumentHistoryPage = lazy(() =>
  import('../features/documents/DocumentHistoryPage').then((m) => ({ default: m.DocumentHistoryPage }))
);
const ApiIntegrationsPage = lazy(() =>
  import('../features/integrations/ApiIntegrationsPage').then((m) => ({ default: m.ApiIntegrationsPage }))
);
const MyProfilePage = lazy(() =>
  import('../features/administration/AccountPages').then((m) => ({ default: m.MyProfilePage }))
);
const PreferencesPage = lazy(() =>
  import('../features/administration/AccountPages').then((m) => ({ default: m.PreferencesPage }))
);

export interface AppRouterViewProps {
  session: Session;
}

function RouteLoadingFallback() {
  return (
    <div className="module-page" aria-busy="true" aria-label="Cargando módulo">
      <div className="module-kpi-grid">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="module-kpi-card kpi-skeleton-card">
            <div className="skeleton-line skeleton-line--sm" />
            <div className="skeleton-line skeleton-line--lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AppRouterView({ session }: AppRouterViewProps) {
  const { currentRoute, clientId, navigate } = useAppRouter();

  useEffect(() => {
    if (!clientId && !isRoutePreparedForRole(currentRoute, session.role)) {
      navigate(DEFAULT_APP_PATH, { replace: true });
    }
  }, [clientId, currentRoute, session.role, navigate]);

  const renderPage = () => {
    if (clientId) {
      return <ClientDetailPage clientId={clientId} session={session} />;
    }

    switch (currentRoute.path) {
      case DEFAULT_APP_PATH:
        return <DashboardPage session={session} />;
      case '/centro-control':
        return <ControlCenterPage />;
      case '/rendimiento-asesores':
        return <AdvisorPerformancePage />;
      case '/gestiones':
        return <InteractionsPage session={session} />;
      case '/clientes':
        return <ClientsPage session={session} />;
      case '/promesas-pago':
        return <PromisesPage session={session} />;
      case '/pagos':
        return <PaymentsPage session={session} />;
      case '/alertas':
        return <AlertsPage session={session} />;
      case '/notificaciones':
        return <NotificationsPage />;
      case '/carga-datos':
        return <DataUploadPage session={session} />;
      case '/historial-importaciones':
        return <ImportHistoryPage />;
      case '/reportes':
        return <ReportsPage session={session} />;
      case '/usuarios':
        return <UsersAdminPage session={session} />;
      case '/parametros-sistema':
        return <SystemParametersPage />;
      case '/plantillas-documentales':
        return <DocumentTemplatesPage session={session} />;
      case '/historial-documental':
        return <DocumentHistoryPage />;
      case '/integraciones-api':
        return <ApiIntegrationsPage />;
      case '/mi-perfil':
        return <MyProfilePage session={session} />;
      case '/preferencias':
        return <PreferencesPage />;
      default:
        return <DashboardPage session={session} />;
    }
  };

  return (
    <AppErrorBoundary resetKey={`${currentRoute.path}:${clientId ?? ''}`}>
      <Suspense fallback={<RouteLoadingFallback />}>{renderPage()}</Suspense>
    </AppErrorBoundary>
  );
}
