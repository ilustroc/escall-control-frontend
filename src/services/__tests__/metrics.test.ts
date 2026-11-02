import { describe, it, expect } from 'vitest';
import { calculateMetrics, formatPEN, formatPercent } from '../metrics';
import { Customer, Interaction, PaymentPromise, Payment, GlobalFilterState } from '../../types';

describe('Cálculo de Indicadores Operativos (Anexo B)', () => {
  const dummyFilters: GlobalFilterState = {
    period: '202611',
    portfolioId: 'todos',
    advisorId: 'todos',
    dateRange: { startDate: '', endDate: '' },
  };

  const sampleCustomers: Customer[] = [
    {
      id: 'c1',
      documentNumber: '10000001',
      documentType: 'DNI',
      fullName: 'Cliente Uno',
      phone: '999111222',
      email: 'c1@test.pe',
      city: 'Lima',
      address: 'Av. Test 1',
      assignedAdvisorId: 'adv-01',
      assignedAdvisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      period: '202611',
      totalDebt: 1000,
      accounts: [],
    },
    {
      id: 'c2',
      documentNumber: '10000002',
      documentType: 'DNI',
      fullName: 'Cliente Dos',
      phone: '999111223',
      email: 'c2@test.pe',
      city: 'Lima',
      address: 'Av. Test 2',
      assignedAdvisorId: 'adv-01',
      assignedAdvisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      period: '202611',
      totalDebt: 2000,
      accounts: [],
    },
    {
      id: 'c3',
      documentNumber: '10000003',
      documentType: 'DNI',
      fullName: 'Cliente Tres',
      phone: '999111224',
      email: 'c3@test.pe',
      city: 'Lima',
      address: 'Av. Test 3',
      assignedAdvisorId: 'adv-01',
      assignedAdvisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      period: '202611',
      totalDebt: 3000,
      accounts: [],
    },
  ];

  const sampleInteractions: Interaction[] = [
    {
      id: 'i1',
      customerId: 'c1',
      customerName: 'Cliente Uno',
      customerDoc: '10000001',
      advisorId: 'adv-01',
      advisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      dateTime: '2026-11-02T09:00:00',
      contactType: 'CD',
      subContactType: 'CD+',
      typification: 'Compromiso de Pago',
      notes: 'Test',
      channel: 'Llamada Saliente',
      durationSeconds: 120,
      period: '202611',
    },
    {
      id: 'i2',
      customerId: 'c1',
      customerName: 'Cliente Uno',
      customerDoc: '10000001',
      advisorId: 'adv-01',
      advisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      dateTime: '2026-11-02T10:00:00',
      contactType: 'CI',
      subContactType: 'CI',
      typification: 'Tercero',
      notes: 'Test',
      channel: 'Llamada Saliente',
      durationSeconds: 30,
      period: '202611',
    },
    {
      id: 'i3',
      customerId: 'c2',
      customerName: 'Cliente Dos',
      customerDoc: '10000002',
      advisorId: 'adv-01',
      advisorName: 'Asesor 1',
      portfolioId: 'port-1',
      portfolioName: 'Cartera A',
      dateTime: '2026-11-02T11:00:00',
      contactType: 'NC',
      subContactType: 'NC_NO_CONTESTA',
      typification: 'No contesta',
      notes: 'Test',
      channel: 'Llamada Saliente',
      durationSeconds: 20,
      period: '202611',
    },
  ];

  it('calcula cobertura e intensidad correctamente', () => {
    // 3 clientes asignados (c1, c2, c3). Gestiones en c1 y c2 (2 gestionados). c3 no tiene gestión.
    const metrics = calculateMetrics(sampleCustomers, sampleInteractions, [], [], dummyFilters);

    expect(metrics.totalAssignedCustomers).toBe(3);
    expect(metrics.managedCustomers).toBe(2);
    expect(metrics.unmanagedCustomers).toBe(1); // 3 - 2 = 1

    // Cobertura: (2 / 3) * 100 = 66.7%
    expect(metrics.coveragePercent).toBe(66.7);

    // Intensidad: 3 gestiones / 2 clientes gestionados = 1.5
    expect(metrics.intensity).toBe(1.5);
  });

  it('calcula la contactabilidad y distribución CD / CI / NC', () => {
    const metrics = calculateMetrics(sampleCustomers, sampleInteractions, [], [], dummyFilters);

    // Total gestiones: 3 (1 CD, 1 CI, 1 NC)
    // Contactabilidad: (1 + 1) / 3 * 100 = 66.7%
    expect(metrics.cdCount).toBe(1);
    expect(metrics.ciCount).toBe(1);
    expect(metrics.ncCount).toBe(1);
    expect(metrics.contactabilityPercent).toBe(66.7);
  });

  it('evita división por cero y NaN cuando los conjuntos están vacíos', () => {
    const metrics = calculateMetrics([], [], [], [], dummyFilters);

    expect(metrics.totalAssignedCustomers).toBe(0);
    expect(metrics.managedCustomers).toBe(0);
    expect(metrics.unmanagedCustomers).toBe(0);
    expect(metrics.coveragePercent).toBe(0);
    expect(metrics.intensity).toBe(0);
    expect(metrics.contactabilityPercent).toBe(0);
    expect(isNaN(metrics.coveragePercent)).toBe(false);
    expect(isNaN(metrics.intensity)).toBe(false);
  });

  it('formatea moneda PEN y porcentajes adecuadamente', () => {
    expect(formatPEN(1250.5)).toContain('1,250.50');
    expect(formatPercent(85.34)).toBe('85.3%');
  });
});
