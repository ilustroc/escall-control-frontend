import {
  User,
  Portfolio,
  Advisor,
  Account,
  Customer,
  Interaction,
  PaymentPromise,
  Payment,
  ImportBatch,
  OperationalAlert,
  BusinessParameters,
} from '../types';
import { generateSeedData } from '../data/seedData';

const STORAGE_KEYS = {
  USERS: 'escall_users',
  PORTFOLIOS: 'escall_portfolios',
  ADVISORS: 'escall_advisors',
  CUSTOMERS: 'escall_customers',
  ACCOUNTS: 'escall_accounts',
  INTERACTIONS: 'escall_interactions',
  PROMISES: 'escall_promises',
  PAYMENTS: 'escall_payments',
  BATCHES: 'escall_batches',
  ALERTS: 'escall_alerts',
  PARAMETERS: 'escall_parameters',
  IS_INITIALIZED: 'escall_initialized_v2',
};

class StorageService {
  private memoryStore = new Map<string, string>();

  constructor() {
    this.ensureInitialized();
  }

  private getItem(key: string): string | null {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return this.memoryStore.get(key) || null;
  }

  private setItem(key: string, value: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    } else {
      this.memoryStore.set(key, value);
    }
  }

  public ensureInitialized(): void {
    const isInit = this.getItem(STORAGE_KEYS.IS_INITIALIZED);
    if (!isInit) {
      // Si existía inicialización previa v1 o usuarios con rol gerencia, migrar controladamente
      const usersRaw = this.getItem(STORAGE_KEYS.USERS);
      if (usersRaw) {
        this.migrateLegacyGerenciaRole();
      } else {
        this.resetToDefaultSeed();
      }
    } else {
      // Verificar consistencia de roles por si hay estados residuales
      this.migrateLegacyGerenciaRole();
    }
  }

  /**
   * Migración controlada de persistencia: adapta sesiones o usuarios almacenados
   * bajo el antiguo rol 'gerencia' hacia el rol 'asesor' o 'administrador'.
   */
  public migrateLegacyGerenciaRole(): void {
    try {
      const usersRaw = this.getItem(STORAGE_KEYS.USERS);
      if (usersRaw) {
        const users: any[] = JSON.parse(usersRaw);
        let hasChanges = false;

        const migratedUsers = users.map(u => {
          if (u.role === 'gerencia' || u.email === 'gerencia@escall.pe') {
            hasChanges = true;
            return {
              id: u.id || 'usr-4',
              name: 'Ana Mendoza Chávez',
              email: 'asesor@escall.pe',
              role: 'asesor',
              status: 'activo',
              advisorId: 'adv-01',
              lastLogin: '2026-11-02 08:30',
              avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=120&auto=format&fit=crop&q=80',
            };
          }
          return u;
        });

        // Asegurar que exista al menos un usuario con rol 'asesor'
        const hasAsesor = migratedUsers.some(u => u.role === 'asesor');
        if (!hasAsesor) {
          migratedUsers.push({
            id: 'usr-4',
            name: 'Ana Mendoza Chávez',
            email: 'asesor@escall.pe',
            role: 'asesor',
            status: 'activo',
            advisorId: 'adv-01',
            lastLogin: '2026-11-02 08:30',
            avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=120&auto=format&fit=crop&q=80',
          });
          hasChanges = true;
        }

        if (hasChanges) {
          this.setItem(STORAGE_KEYS.USERS, JSON.stringify(migratedUsers));
        }
      }

      // Migrar sesión actual si estaba guardada como gerencia
      if (typeof localStorage !== 'undefined') {
        const currentUserRaw = localStorage.getItem('escall_current_user');
        if (currentUserRaw) {
          const parsed = JSON.parse(currentUserRaw);
          if (parsed.role === 'gerencia' || parsed.email === 'gerencia@escall.pe') {
            const adminUser = this.getUsers().find(u => u.role === 'administrador');
            if (adminUser) {
              localStorage.setItem('escall_current_user', JSON.stringify(adminUser));
            } else {
              localStorage.removeItem('escall_current_user');
            }
          }
        }
      }

      this.setItem(STORAGE_KEYS.IS_INITIALIZED, 'true');
    } catch (e) {
      console.warn('Error durante la migración de persistencia:', e);
    }
  }

  public resetToDefaultSeed(): void {
    const seed = generateSeedData();
    this.setItem(STORAGE_KEYS.USERS, JSON.stringify(seed.users));
    this.setItem(STORAGE_KEYS.PORTFOLIOS, JSON.stringify(seed.portfolios));
    this.setItem(STORAGE_KEYS.ADVISORS, JSON.stringify(seed.advisors));
    this.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(seed.customers));
    this.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(seed.accounts));
    this.setItem(STORAGE_KEYS.INTERACTIONS, JSON.stringify(seed.interactions));
    this.setItem(STORAGE_KEYS.PROMISES, JSON.stringify(seed.promises));
    this.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(seed.payments));
    this.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(seed.importBatches));
    this.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(seed.alerts));
    this.setItem(STORAGE_KEYS.PARAMETERS, JSON.stringify(seed.parameters));
    this.setItem(STORAGE_KEYS.IS_INITIALIZED, 'true');
  }

  // --- Users ---
  public getUsers(): User[] {
    const data = this.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  }

  public saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
    } else {
      users.push(user);
    }
    this.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  public toggleUserStatus(userId: string): User | undefined {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      user.status = user.status === 'activo' ? 'inactivo' : 'activo';
      this.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    return user;
  }

  // --- Portfolios & Advisors ---
  public getPortfolios(): Portfolio[] {
    const data = this.getItem(STORAGE_KEYS.PORTFOLIOS);
    return data ? JSON.parse(data) : [];
  }

  public getAdvisors(): Advisor[] {
    const data = this.getItem(STORAGE_KEYS.ADVISORS);
    return data ? JSON.parse(data) : [];
  }

  // --- Customers ---
  public getCustomers(): Customer[] {
    const data = this.getItem(STORAGE_KEYS.CUSTOMERS);
    return data ? JSON.parse(data) : [];
  }

  public getCustomerById(id: string): Customer | undefined {
    return this.getCustomers().find(c => c.id === id);
  }

  public addCustomers(newCustomers: Customer[]): void {
    const customers = this.getCustomers();
    // Idempotent merge by documentNumber
    const existingDnis = new Set(customers.map(c => c.documentNumber));
    const toAdd = newCustomers.filter(c => !existingDnis.has(c.documentNumber));
    const merged = [...customers, ...toAdd];
    this.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(merged));
  }

  // --- Accounts ---
  public getAccounts(): Account[] {
    const data = this.getItem(STORAGE_KEYS.ACCOUNTS);
    return data ? JSON.parse(data) : [];
  }

  // --- Interactions ---
  public getInteractions(): Interaction[] {
    const data = this.getItem(STORAGE_KEYS.INTERACTIONS);
    return data ? JSON.parse(data) : [];
  }

  public addInteractions(newInteractions: Interaction[]): void {
    const interactions = this.getInteractions();
    const merged = [...newInteractions, ...interactions];
    this.setItem(STORAGE_KEYS.INTERACTIONS, JSON.stringify(merged));
  }

  // --- Promises ---
  public getPromises(): PaymentPromise[] {
    const data = this.getItem(STORAGE_KEYS.PROMISES);
    return data ? JSON.parse(data) : [];
  }

  public savePromise(promise: PaymentPromise): void {
    const promises = this.getPromises();
    const index = promises.findIndex(p => p.id === promise.id);
    if (index >= 0) {
      promises[index] = promise;
    } else {
      promises.push(promise);
    }
    this.setItem(STORAGE_KEYS.PROMISES, JSON.stringify(promises));
  }

  // --- Payments ---
  public getPayments(): Payment[] {
    const data = this.getItem(STORAGE_KEYS.PAYMENTS);
    return data ? JSON.parse(data) : [];
  }

  public addPayments(newPayments: Payment[]): void {
    const payments = this.getPayments();
    const merged = [...newPayments, ...payments];
    this.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(merged));
  }

  // --- Batches ---
  public getImportBatches(): ImportBatch[] {
    const data = this.getItem(STORAGE_KEYS.BATCHES);
    return data ? JSON.parse(data) : [];
  }

  public addImportBatch(batch: ImportBatch): void {
    const batches = this.getImportBatches();
    batches.unshift(batch);
    this.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
  }

  // --- Alerts ---
  public getAlerts(): OperationalAlert[] {
    const data = this.getItem(STORAGE_KEYS.ALERTS);
    return data ? JSON.parse(data) : [];
  }

  public acknowledgeAlert(alertId: string): void {
    const alerts = this.getAlerts();
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isAcknowledged = true;
      this.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
    }
  }

  // --- Parameters ---
  public getParameters(): BusinessParameters {
    const data = this.getItem(STORAGE_KEYS.PARAMETERS);
    return data ? JSON.parse(data) : {
      lowIntensityThreshold: 2.0,
      promiseGraceDays: 2,
      coverageTargetPercent: 85.0,
      contactabilityTargetPercent: 35.0,
      lastCutoffDate: '2026-11-02 01:00:00',
      dataCutoffLabel: 'Corte manual validado al 02/11/2026 01:00 (Staging Demostrativo)',
    };
  }

  public saveParameters(params: BusinessParameters): void {
    this.setItem(STORAGE_KEYS.PARAMETERS, JSON.stringify(params));
  }
}

export const storage = new StorageService();
