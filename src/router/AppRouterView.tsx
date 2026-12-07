import { useEffect } from 'react';
import { MyProfilePage, PreferencesPage } from '../features/administration/AccountPages';
import { SystemParametersPage } from '../features/administration/SystemParametersPage';
import { UsersAdminPage } from '../features/administration/UsersAdminPage';
import { AdvisorPerformancePage } from '../features/advisors/AdvisorPerformancePage';
import { AlertsPage } from '../features/alerts/AlertsPage';
import type { Session } from '../features/auth/demoAuth';
import { ClientDetailPage } from '../features/clients/pages/ClientDetailPage';
import { ClientsPage } from '../features/clients/pages/ClientsPage';
import { ControlCenterPage } from '../features/control-center/ControlCenterPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { DocumentHistoryPage } from '../features/documents/DocumentHistoryPage';
import { DocumentTemplatesPage } from '../features/documents/DocumentTemplatesPage';
import { DataUploadPage } from '../features/imports/DataUploadPage';
import { ImportHistoryPage } from '../features/imports/ImportHistoryPage';
import { ApiIntegrationsPage } from '../features/integrations/ApiIntegrationsPage';
import { InteractionsPage } from '../features/interactions/InteractionsPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { PaymentsPage } from '../features/payments/PaymentsPage';
import { PromisesPage } from '../features/promises/PromisesPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { useAppRouter } from './RouterContext';
import { DEFAULT_APP_PATH, isRoutePreparedForRole } from './routes';

export interface AppRouterViewProps {
  session: Session;
}

export function AppRouterView({ session }: AppRouterViewProps) {
  const { currentRoute, clientId, navigate } = useAppRouter();

  useEffect(() => {
    if (!clientId && !isRoutePreparedForRole(currentRoute, session.role)) {
      navigate(DEFAULT_APP_PATH, { replace: true });
    }
  }, [clientId, currentRoute, session.role, navigate]);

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
}
