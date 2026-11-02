import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../storage';

describe('Capa de Persistencia y Almacenamiento Local (StorageService)', () => {
  beforeEach(() => {
    storage.resetToDefaultSeed();
  });

  it('inicializa los 4 perfiles requeridos con cuentas demostrativas (reemplazando Gerencia por Asesor)', () => {
    const users = storage.getUsers();
    expect(users.length).toBeGreaterThanOrEqual(4);

    const roles = users.map(u => u.role);
    expect(roles).toContain('administrador');
    expect(roles).toContain('analista');
    expect(roles).toContain('supervisor');
    expect(roles).toContain('asesor');
    expect(roles).not.toContain('gerencia');

    const asesorUser = users.find(u => u.role === 'asesor');
    expect(asesorUser).toBeDefined();
    expect(asesorUser?.email).toBe('asesor@escall.pe');
    expect(asesorUser?.advisorId).toBe('adv-01');
  });

  it('migra de forma controlada usuarios y sesiones guardadas bajo el antiguo rol gerencia', () => {
    // Simular un estado heredado en el almacenamiento
    const legacyUser = {
      id: 'usr-legacy',
      name: 'Usuario Antiguo Gerencia',
      email: 'gerencia@escall.pe',
      role: 'gerencia',
      status: 'activo',
    };
    storage.saveUser(legacyUser as any);

    // Ejecutar migración controlada
    storage.migrateLegacyGerenciaRole();

    const users = storage.getUsers();
    const gerenciaExists = users.some(u => u.role === ('gerencia' as any));
    expect(gerenciaExists).toBe(false);

    const asesorExists = users.some(u => u.role === 'asesor' && u.email === 'asesor@escall.pe');
    expect(asesorExists).toBe(true);
  });

  it('permite alternar el estado activo/inactivo de un usuario', () => {
    const users = storage.getUsers();
    const user = users[0];
    const initialStatus = user.status;

    const toggled = storage.toggleUserStatus(user.id);
    expect(toggled?.status).toBe(initialStatus === 'activo' ? 'inactivo' : 'activo');

    const updated = storage.getUsers().find(u => u.id === user.id);
    expect(updated?.status).toBe(toggled?.status);
  });

  it('garantiza la política idempotente al añadir clientes duplicados', () => {
    const initialCount = storage.getCustomers().length;
    const existing = storage.getCustomers()[0];

    // Intento de reimportar el mismo cliente con el mismo DNI
    storage.addCustomers([existing]);
    const afterCount = storage.getCustomers().length;

    expect(afterCount).toBe(initialCount);
  });

  it('persiste y actualiza los parámetros operativos del sistema', () => {
    const currentParams = storage.getParameters();
    expect(currentParams.coverageTargetPercent).toBe(85.0);

    storage.saveParameters({
      ...currentParams,
      coverageTargetPercent: 90.0,
    });

    const updated = storage.getParameters();
    expect(updated.coverageTargetPercent).toBe(90.0);
  });
});
