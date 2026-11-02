import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FilterProvider } from './context/FilterContext';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

// Pages

import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Monitor } from './pages/Monitor';
import { ControlCenter } from './pages/ControlCenter';
import { Advisors } from './pages/Advisors';
import { Interactions } from './pages/Interactions';
import { Customers } from './pages/Customers';
import { CustomerDetail } from './pages/CustomerDetail';
import { Promises } from './pages/Promises';
import { Payments } from './pages/Payments';
import { Imports } from './pages/Imports';
import { ImportHistory } from './pages/ImportHistory';
import { Alerts } from './pages/Alerts';
import { Reports } from './pages/Reports';
import { UsersAdmin } from './pages/UsersAdmin';
import { ParametersAdmin } from './pages/ParametersAdmin';

const RootRedirect: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FilterProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />

            {/* Authenticated routes inside AppLayout */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/monitor"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <Monitor />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/centro-control"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <ControlCenter />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/asesores"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <Advisors />
                  </ProtectedRoute>
                }
              />
              <Route path="/gestiones" element={<Interactions />} />
              <Route path="/clientes" element={<Customers />} />
              <Route path="/clientes/:id" element={<CustomerDetail />} />
              <Route path="/promesas" element={<Promises />} />
              <Route
                path="/pagos"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <Payments />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/cargas"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista']}>
                    <Imports />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/historial-cargas"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <ImportHistory />
                  </ProtectedRoute>
                }
              />

              <Route path="/alertas" element={<Alerts />} />

              <Route
                path="/reportes"
                element={
                  <ProtectedRoute allowedRoles={['administrador', 'analista', 'supervisor']}>
                    <Reports />
                  </ProtectedRoute>
                }
              />

              {/* Admin only routes */}
              <Route
                path="/administracion/usuarios"
                element={
                  <ProtectedRoute allowedRoles={['administrador']}>
                    <UsersAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/administracion/parametros"
                element={
                  <ProtectedRoute allowedRoles={['administrador']}>
                    <ParametersAdmin />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FilterProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
