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
  IS_INITIALIZED: 'escall_initialized_v1',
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
      this.resetToDefaultSeed();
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
