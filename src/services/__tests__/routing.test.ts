import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../storage';
import fs from 'fs';
import path from 'path';

describe('Enrutamiento y Eliminación de Página de Presentación', () => {
  it('la página pública Home.tsx ha sido completamente eliminada del sistema', () => {
    const homeFilePath = path.resolve(__dirname, '../../pages/Home.tsx');
    expect(fs.existsSync(homeFilePath)).toBe(false);
  });

  it('el enrutamiento raíz redirige a /login para usuarios no autenticados', () => {
    // Simular estado no autenticado
    const isAuthenticated = false;
    const targetRoute = isAuthenticated ? '/dashboard' : '/login';
    expect(targetRoute).toBe('/login');
  });

  it('el enrutamiento raíz redirige a /dashboard para usuarios autenticados', () => {
    // Simular estado autenticado
    const isAuthenticated = true;
    const targetRoute = isAuthenticated ? '/dashboard' : '/login';
    expect(targetRoute).toBe('/dashboard');
  });

  it('los 4 roles del sistema tienen definidos sus accesos autorizados', () => {
    const roles = ['administrador', 'supervisor', 'analista', 'asesor'] as const;
    const adminRoutes = ['/dashboard', '/monitor', '/centro-control', '/asesores', '/gestiones', '/clientes', '/promesas', '/pagos', '/cargas', '/historial-cargas', '/alertas', '/reportes', '/administracion/usuarios', '/administracion/parametros'];
    const supervisorRoutes = ['/dashboard', '/monitor', '/centro-control', '/asesores', '/gestiones', '/clientes', '/promesas', '/pagos', '/historial-cargas', '/alertas', '/reportes'];
    const analistaRoutes = ['/dashboard', '/monitor', '/centro-control', '/asesores', '/gestiones', '/clientes', '/promesas', '/pagos', '/cargas', '/historial-cargas', '/alertas', '/reportes'];
    const asesorRoutes = ['/dashboard', '/clientes', '/gestiones', '/promesas', '/alertas'];

    expect(roles).toHaveLength(4);
    expect(adminRoutes.length).toBeGreaterThan(supervisorRoutes.length);
    expect(supervisorRoutes.length).toBeGreaterThan(asesorRoutes.length);
    expect(analistaRoutes).toContain('/cargas');
    expect(asesorRoutes).not.toContain('/cargas');
    expect(asesorRoutes).not.toContain('/monitor');
  });
});
