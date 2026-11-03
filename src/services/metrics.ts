import {
  Customer,
  Interaction,
  PaymentPromise,
  Payment,
  GlobalFilterState,
} from '../types';

export interface DashboardMetrics {
  totalAssignedCustomers: number;
  totalAssignedAccounts: number;
  totalDebtAssigned: number;
  managedCustomers: number;
  unmanagedCustomers: number;
  totalInteractions: number;
  coveragePercent: number;
  intensity: number;
  contactabilityPercent: number;
  cdCount: number;
  ciCount: number;
  ncCount: number;
  cdPercent: number;
  ciPercent: number;
  ncPercent: number;
  pdpCount: number;
  pdpTotalAmount: number;
  pdpCompliedCount: number;
  pdpComplianceRate: number;
  customersWithPayment: number;
  totalPaidAmount: number;
}

export function filterCustomers(customers: Customer[], filters: GlobalFilterState): Customer[] {
  return customers.filter(c => {
    if (filters.period !== 'todos' && c.period !== filters.period) {
      return false;
    }
    if (filters.portfolioId !== 'todos' && c.portfolioId !== filters.portfolioId && c.portfolioName !== filters.portfolioId) {
      return false;
    }
    if (filters.advisorId !== 'todos' && c.assignedAdvisorId !== filters.advisorId) {
      return false;
    }
    return true;
  });
}

export function filterInteractions(interactions: Interaction[], filters: GlobalFilterState): Interaction[] {
  return interactions.filter(i => {
    if (filters.period !== 'todos' && i.period !== filters.period) {
      return false;
    }
    if (filters.portfolioId !== 'todos' && i.portfolioId !== filters.portfolioId && i.portfolioName !== filters.portfolioId) {
      return false;
    }
    if (filters.advisorId !== 'todos' && i.advisorId !== filters.advisorId) {
      return false;
    }
    if (filters.dateRange.startDate && i.dateTime.slice(0, 10) < filters.dateRange.startDate) {
      return false;
    }
    if (filters.dateRange.endDate && i.dateTime.slice(0, 10) > filters.dateRange.endDate) {
      return false;
    }
    return true;
  });
}

export function filterPromises(promises: PaymentPromise[], filters: GlobalFilterState): PaymentPromise[] {
  return promises.filter(p => {
    if (filters.period !== 'todos' && p.period !== filters.period) {
      return false;
    }
    if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId && p.portfolioName !== filters.portfolioId) {
      return false;
    }
    if (filters.advisorId !== 'todos' && p.advisorId !== filters.advisorId) {
      return false;
    }
    return true;
  });
}

export function filterPayments(
  payments: Payment[],
  filters: GlobalFilterState,
  customers?: Customer[]
): Payment[] {
  let advisorCustomerIds: Set<string> | null = null;
  if (filters.advisorId !== 'todos' && customers && customers.length > 0) {
    advisorCustomerIds = new Set(
      customers.filter(c => c.assignedAdvisorId === filters.advisorId).map(c => c.id)
    );
  }

  return payments.filter(p => {
    if (filters.period !== 'todos' && p.period !== filters.period) {
      return false;
    }
    if (filters.portfolioId !== 'todos' && p.portfolioId !== filters.portfolioId && p.portfolioName !== filters.portfolioId) {
      return false;
    }
    if (filters.advisorId !== 'todos') {
      if (p.advisorId) {
        if (p.advisorId !== filters.advisorId) return false;
      } else if (advisorCustomerIds) {
        if (!advisorCustomerIds.has(p.customerId)) return false;
      }
    }
    return true;
  });
}

export function calculateMetrics(
  customers: Customer[],
  interactions: Interaction[],
  promises: PaymentPromise[],
  payments: Payment[],
  filters: GlobalFilterState
): DashboardMetrics {
  const fCustomers = filterCustomers(customers, filters);
  const fInteractions = filterInteractions(interactions, filters);
  const fPromises = filterPromises(promises, filters);
  const fPayments = filterPayments(payments, filters, customers);

  const totalAssignedCustomers = fCustomers.length;
  
  // Total cuentas y deuda asignada
  let totalAssignedAccounts = 0;
  let totalDebtAssigned = 0;
  fCustomers.forEach(c => {
    totalAssignedAccounts += c.accounts?.length || 1;
    totalDebtAssigned += c.totalDebt || 0;
  });

  // Clientes gestionados (únicos en interacciones que coincidan con asignaciones filtradas)
  const assignedCustomerIds = new Set(fCustomers.map(c => c.id));
  const managedCustomerIds = new Set<string>();

  fInteractions.forEach(i => {
    if (assignedCustomerIds.has(i.customerId)) {
      managedCustomerIds.add(i.customerId);
    }
  });

  const managedCustomers = managedCustomerIds.size;
  const unmanagedCustomers = Math.max(0, totalAssignedCustomers - managedCustomers);

  // Cobertura: clientes_unicos_gestionados / clientes_unicos_asignados * 100
  const coveragePercent = totalAssignedCustomers > 0 
    ? Number(((managedCustomers / totalAssignedCustomers) * 100).toFixed(1))
    : 0;

  const totalInteractions = fInteractions.length;

  // Intensidad: total_gestiones / clientes_unicos_gestionados
  const intensity = managedCustomers > 0
    ? Number((totalInteractions / managedCustomers).toFixed(2))
    : 0;

  // Contactabilidad: (CD + CI) / (CD + CI + NC) * 100
  let cdCount = 0;
  let ciCount = 0;
  let ncCount = 0;

  fInteractions.forEach(i => {
    if (i.contactType === 'CD') cdCount++;
    else if (i.contactType === 'CI') ciCount++;
    else if (i.contactType === 'NC') ncCount++;
  });

  const totalClassified = cdCount + ciCount + ncCount;
  const contactabilityPercent = totalClassified > 0
    ? Number((((cdCount + ciCount) / totalClassified) * 100).toFixed(1))
    : 0;

  const cdPercent = totalClassified > 0 ? Number(((cdCount / totalClassified) * 100).toFixed(1)) : 0;
  const ciPercent = totalClassified > 0 ? Number(((ciCount / totalClassified) * 100).toFixed(1)) : 0;
  const ncPercent = totalClassified > 0 ? Number(((ncCount / totalClassified) * 100).toFixed(1)) : 0;

  // Promesas de Pago (PDP)
  const pdpCount = fPromises.length;
  let pdpTotalAmount = 0;
  let pdpCompliedCount = 0;

  fPromises.forEach(p => {
    pdpTotalAmount += p.amount;
    if (p.status === 'cumplida') {
      pdpCompliedCount++;
    }
  });

  // Cumplimiento PDP: cumplidas / total evaluables (excluyendo vigentes o sobre el total evaluable)
  // Según especificacion: evaluables = cumplidas + incumplidas + vencidas
  const pdpEvaluable = fPromises.filter(p => p.status === 'cumplida' || p.status === 'vencida' || p.status === 'incumplida').length;
  const pdpComplianceRate = pdpEvaluable > 0
    ? Number(((pdpCompliedCount / pdpEvaluable) * 100).toFixed(1))
    : (pdpCount > 0 ? Number(((pdpCompliedCount / pdpCount) * 100).toFixed(1)) : 0);

  // Pagos
  const payingCustomers = new Set(fPayments.map(p => p.customerId));
  const customersWithPayment = payingCustomers.size;
  let totalPaidAmount = 0;
  fPayments.forEach(p => {
    totalPaidAmount += p.amount;
  });

  return {
    totalAssignedCustomers,
    totalAssignedAccounts,
    totalDebtAssigned,
    managedCustomers,
    unmanagedCustomers,
    totalInteractions,
    coveragePercent,
    intensity,
    contactabilityPercent,
    cdCount,
    ciCount,
    ncCount,
    cdPercent,
    ciPercent,
    ncPercent,
    pdpCount,
    pdpTotalAmount,
    pdpCompliedCount,
    pdpComplianceRate,
    customersWithPayment,
    totalPaidAmount,
  };
}

export function formatPEN(amount: number): string {
  return `S/ ${amount.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
