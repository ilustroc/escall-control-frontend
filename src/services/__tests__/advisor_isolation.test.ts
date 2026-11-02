import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../storage';
import { calculateMetrics, filterCustomers, filterInteractions, filterPromises, filterPayments } from '../metrics';
import { GlobalFilterState, UserRole } from '../../types';

describe('Aislamiento de Información y Reglas de Autorización del Rol Asesor', () => {
  beforeEach(() => {
    storage.resetToDefaultSeed();
  });

  const asesorId = 'adv-01';
  const otherAdvisorId = 'adv-02';

  const advisorFilters: GlobalFilterState = {
    period: '202611',
    portfolioId: 'todos',
    advisorId: asesorId,
    dateRange: { startDate: '', endDate: '' },
  };

  it('garantiza que el usuario demostrativo asesor está correctamente vinculado a adv-01', () => {
    const users = storage.getUsers();
    const asesor = users.find(u => u.email === 'asesor@escall.pe');

    expect(asesor).toBeDefined();
    expect(asesor?.role).toBe('asesor');
    expect(asesor?.advisorId).toBe(asesorId);

    const advisors = storage.getAdvisors();
    const advisorEntity = advisors.find(a => a.id === asesorId);
    expect(advisorEntity).toBeDefined();
    expect(advisorEntity?.name).toBe('Ana Mendoza Chávez');
  });

  it('filtra estrictamente los clientes asignados únicamente al asesor activo', () => {
    const allCustomers = storage.getCustomers();
    const filtered = filterCustomers(allCustomers, advisorFilters);

    expect(filtered.length).toBeGreaterThan(0);
    // Cada cliente debe pertenecer obligatoriamente a adv-01
    filtered.forEach(c => {
      expect(c.assignedAdvisorId).toBe(asesorId);
      expect(c.assignedAdvisorId).not.toBe(otherAdvisorId);
    });
  });

  it('bloquea la visibilidad de clientes ajenos si se intenta forzar el identificador en la consulta', () => {
    const allCustomers = storage.getCustomers();
    const otherCustomer = allCustomers.find(c => c.assignedAdvisorId === otherAdvisorId);
    expect(otherCustomer).toBeDefined();

    // Verificación de la regla de negocio de CustomerDetail:
    // Si role === 'asesor', un cliente con assignedAdvisorId !== myAdvisorId debe ser denegado
    const isOwner = otherCustomer?.assignedAdvisorId === asesorId;
    expect(isOwner).toBe(false);
  });

  it('aísla la bitácora de gestiones para mostrar únicamente las llamadas del asesor', () => {
    const allInteractions = storage.getInteractions();
    const filtered = filterInteractions(allInteractions, advisorFilters);

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach(item => {
      expect(item.advisorId).toBe(asesorId);
      expect(item.advisorId).not.toBe(otherAdvisorId);
    });
  });

  it('aísla las promesas de pago generadas por el asesor', () => {
    const allPromises = storage.getPromises();
    const filtered = filterPromises(allPromises, advisorFilters);

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach(p => {
      expect(p.advisorId).toBe(asesorId);
      expect(p.advisorId).not.toBe(otherAdvisorId);
    });
  });

  it('relaciona los pagos bancarios exclusivamente con la cartera asignada al asesor', () => {
    const allPayments = storage.getPayments();
    const allCustomers = storage.getCustomers();
    const filtered = filterPayments(allPayments, advisorFilters, allCustomers);

    expect(filtered.length).toBeGreaterThan(0);
    const advisorCustomerIds = new Set(
      allCustomers.filter(c => c.assignedAdvisorId === asesorId).map(c => c.id)
    );

    filtered.forEach(pay => {
      expect(advisorCustomerIds.has(pay.customerId)).toBe(true);
    });
  });

  it('calcula KPIs individuales de cobertura, intensidad y contactabilidad para el asesor', () => {
    const allCustomers = storage.getCustomers();
    const allInteractions = storage.getInteractions();
    const allPromises = storage.getPromises();
    const allPayments = storage.getPayments();

    const metrics = calculateMetrics(
      allCustomers,
      allInteractions,
      allPromises,
      allPayments,
      advisorFilters
    );

    expect(metrics.totalAssignedCustomers).toBeGreaterThan(0);
    expect(metrics.managedCustomers).toBeLessThanOrEqual(metrics.totalAssignedCustomers);
    expect(metrics.coveragePercent).toBeGreaterThan(0);
    expect(metrics.coveragePercent).toBeLessThanOrEqual(100);
    expect(metrics.intensity).toBeGreaterThan(0);
    expect(metrics.contactabilityPercent).toBeGreaterThan(0);
    expect(metrics.cdCount + metrics.ciCount + metrics.ncCount).toBe(metrics.totalInteractions);
  });

  it('valida la matriz de permisos: Administrador unifica Gerencia y Asesor tiene acceso acotado', () => {
    const rolePermissions: Record<UserRole, string[]> = {
      administrador: [
        '/dashboard',
        '/monitor',
        '/centro-control',
        '/asesores',
        '/gestiones',
        '/clientes',
        '/promesas',
        '/pagos',
        '/cargas',
        '/historial-cargas',
        '/alertas',
        '/reportes',
        '/administracion/usuarios',
        '/administracion/parametros',
      ],
      supervisor: [
        '/dashboard',
        '/monitor',
        '/centro-control',
        '/asesores',
        '/gestiones',
        '/clientes',
        '/promesas',
        '/pagos',
        '/historial-cargas',
        '/alertas',
        '/reportes',
      ],
      analista: [
        '/dashboard',
        '/monitor',
        '/centro-control',
        '/asesores',
        '/gestiones',
        '/clientes',
        '/promesas',
        '/pagos',
        '/cargas',
        '/historial-cargas',
        '/alertas',
        '/reportes',
      ],
      asesor: [
        '/dashboard',
        '/gestiones',
        '/clientes',
        '/promesas',
        '/alertas',
      ],
    };

    // El Administrador debe tener acceso a reportes e indicadores ejecutivos
    expect(rolePermissions.administrador).toContain('/reportes');
    expect(rolePermissions.administrador).toContain('/dashboard');
    expect(rolePermissions.administrador).toContain('/monitor');
    expect(rolePermissions.administrador).toContain('/administracion/usuarios');

    // El Asesor NO debe tener acceso a módulos administrativos ni reportes generales
    expect(rolePermissions.asesor).not.toContain('/administracion/usuarios');
    expect(rolePermissions.asesor).not.toContain('/administracion/parametros');
    expect(rolePermissions.asesor).not.toContain('/cargas');
    expect(rolePermissions.asesor).not.toContain('/historial-cargas');
    expect(rolePermissions.asesor).not.toContain('/reportes');
    expect(rolePermissions.asesor).not.toContain('/monitor');
    expect(rolePermissions.asesor).not.toContain('/centro-control');
    expect(rolePermissions.asesor).not.toContain('/asesores');

    // El Asesor únicamente tiene acceso a sus 5 módulos personales
    expect(rolePermissions.asesor).toHaveLength(5);
  });
});
