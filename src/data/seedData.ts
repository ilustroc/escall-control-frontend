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

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Marco Antonio Rivera',
    email: 'admin@escall.pe',
    role: 'administrador',
    status: 'activo',
    lastLogin: '2026-11-02 01:10',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr-2',
    name: 'Karina Salazar Vargas',
    email: 'analista@escall.pe',
    role: 'analista',
    status: 'activo',
    lastLogin: '2026-11-02 00:45',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr-3',
    name: 'Renato Gómez Alarcón',
    email: 'supervisor@escall.pe',
    role: 'supervisor',
    status: 'activo',
    lastLogin: '2026-11-02 01:05',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr-4',
    name: 'Ana Mendoza Chávez',
    email: 'asesor@escall.pe',
    role: 'asesor',
    status: 'activo',
    advisorId: 'adv-01',
    lastLogin: '2026-11-02 08:30',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=120&auto=format&fit=crop&q=80',
  },
];

export const INITIAL_PORTFOLIOS: Portfolio[] = [
  {
    id: 'port-tec',
    code: 'TEC_CENTER',
    name: 'TEC CENTER',
    description: 'Cartera comercial y cobranza operativa TEC CENTER.',
    totalDebt: 154850.0,
  },
  {
    id: 'port-kp',
    code: 'KP_INVEST',
    name: 'KP INVEST',
    description: 'Cartera de inversiones y recuperaciones KP INVEST.',
    totalDebt: 178400.0,
  },
];

export const INITIAL_ADVISORS: Advisor[] = [
  {
    id: 'adv-01',
    code: 'ASE-001',
    name: 'Ana Mendoza Chávez',
    portfolioId: 'port-tec',
    portfolioName: 'TEC CENTER',
    status: 'activo',
    email: 'asesor@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-02',
    code: 'ASE-002',
    name: 'Carlos Huamán Soto',
    portfolioId: 'port-tec',
    portfolioName: 'TEC CENTER',
    status: 'activo',
    email: 'chuaman@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-03',
    code: 'ASE-003',
    name: 'Lucía Quispe Barrientos',
    portfolioId: 'port-tec',
    portfolioName: 'TEC CENTER',
    status: 'activo',
    email: 'lquispe@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-04',
    code: 'ASE-004',
    name: 'Jorge Flores Palacios',
    portfolioId: 'port-tec',
    portfolioName: 'TEC CENTER',
    status: 'activo',
    email: 'jflores@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-05',
    code: 'ASE-005',
    name: 'Diana Cárdenas Reyes',
    portfolioId: 'port-kp',
    portfolioName: 'KP INVEST',
    status: 'activo',
    email: 'dcardenas@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-06',
    code: 'ASE-006',
    name: 'Manuel Pinedo Tello',
    portfolioId: 'port-kp',
    portfolioName: 'KP INVEST',
    status: 'activo',
    email: 'mpinedo@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-07',
    code: 'ASE-007',
    name: 'Valeria Benítez Rivas',
    portfolioId: 'port-kp',
    portfolioName: 'KP INVEST',
    status: 'activo',
    email: 'vbenitez@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-08',
    code: 'ASE-008',
    name: 'Fernando Castro Meza',
    portfolioId: 'port-kp',
    portfolioName: 'KP INVEST',
    status: 'activo',
    email: 'fcastro@escall.pe',
    targetInteractions: 70,
  },
];

export const INITIAL_PARAMETERS: BusinessParameters = {
  lowIntensityThreshold: 2.0,
  promiseGraceDays: 2,
  coverageTargetPercent: 85.0,
  contactabilityTargetPercent: 35.0,
  lastCutoffDate: '2026-11-02 01:00:00',
  dataCutoffLabel: 'Corte operativo validado al 02/11/2026 01:00 (Modo Demostración)',
};

const FIRST_NAMES = [
  'Carlos', 'Ana', 'Luis', 'Rosa', 'Jorge', 'Maria', 'Pedro', 'Carmen',
  'Miguel', 'Lucia', 'Cesar', 'Elena', 'Victor', 'Patricia', 'Raul', 'Silvia',
  'Eduardo', 'Teresa', 'Alberto', 'Gloria', 'Manuel', 'Martha', 'Ricardo', 'Rocio',
  'Fernando', 'Susana', 'Hugo', 'Ines', 'Julio', 'Gladys', 'Guillermo', 'Mercedes',
  'Mario', 'Blanca', 'Alejandro', 'Pilar', 'Gabriel', 'Julia', 'Oscar', 'Diana',
  'Renato', 'Karina', 'Valeria', 'Diego', 'Gabriela', 'Javier', 'Sonia', 'Felipe',
  'Monica', 'Daniel'
];

const LAST_NAMES = [
  'Mendoza', 'Quispe', 'Flores', 'Huaman', 'Rodriguez', 'Sanchez', 'Garcia', 'Rojas',
  'Diaz', 'Torres', 'Lopez', 'Gonzales', 'Perez', 'Vasquez', 'Castro', 'Romero',
  'Chavez', 'Alvarado', 'Espinoza', 'Ramos', 'Morales', 'Jimenez', 'Gutierrez', 'Silva',
  'Herrera', 'Campos', 'Delgado', 'Paredes', 'Medina', 'Vega'
];

const CITIES = ['Lima', 'Callao', 'Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Cusco', 'Huancayo'];
const DISTRICTS = ['Miraflores', 'San Isidro', 'Los Olivos', 'San Juan de Lurigancho', 'Surco', 'La Molina', 'Ate', 'Comas', 'San Miguel', 'Chorrillos'];
const STREETS = ['Av. Libertadores', 'Av. Brasil', 'Av. Arequipa', 'Av. Grau', 'Av. Tacna', 'Av. Pardo', 'Av. Benavides', 'Av. Universitaria'];

// 15 Tipificaciones oficiales de contacto
interface TipificacionMeta {
  id: number;
  code: string;
  name: string;
  contactType: 'CD' | 'CI' | 'NC';
  subContactType: any;
  generatesPromise: boolean;
}

const TIPIFICACIONES_OFICIALES: TipificacionMeta[] = [
  { id: 1, code: 'CANCELACION', name: 'CANCELACION', contactType: 'CD', subContactType: 'CD+', generatesPromise: false },
  { id: 2, code: 'PAGO_PARCIAL', name: 'PAGO PARCIAL', contactType: 'CD', subContactType: 'CD+', generatesPromise: false },
  { id: 3, code: 'CONVENIO_PAGO', name: 'CONVENIO DE PAGO', contactType: 'CD', subContactType: 'CD+', generatesPromise: false },
  { id: 4, code: 'PROMESA_PAGO', name: 'PROMESA DE PAGO', contactType: 'CD', subContactType: 'CD+', generatesPromise: true },
  { id: 5, code: 'NEGOCIACION', name: 'NEGOCIACION', contactType: 'CD', subContactType: 'CD-', generatesPromise: false },
  { id: 6, code: 'RECORDATORIO_PAGO', name: 'RECORDATORIO DE PAGO', contactType: 'CD', subContactType: 'CD-', generatesPromise: false },
  { id: 7, code: 'SEGUIMIENTO', name: 'SEGUIMIENTO', contactType: 'CD', subContactType: 'CD-', generatesPromise: false },
  { id: 8, code: 'SOLICITA_LLAMAR', name: 'TITULAR SOLICITA VOLVER A LLAMAR', contactType: 'CD', subContactType: 'CD-', generatesPromise: false },
  { id: 9, code: 'RECLAMO', name: 'RECLAMO', contactType: 'CD', subContactType: 'CD-', generatesPromise: false },
  { id: 10, code: 'ENCARGO_DOMICILIO', name: 'ENCARGO EN DOMICILIO', contactType: 'CI', subContactType: 'CI', generatesPromise: false },
  { id: 11, code: 'ILOCALIZADO', name: 'ILOCALIZADO', contactType: 'NC', subContactType: 'NC_NUMERO_EQUIVOCADO', generatesPromise: false },
  { id: 12, code: 'NUMERO_EQUIVOCADO', name: 'NUMERO EQUIVOCADO', contactType: 'NC', subContactType: 'NC_NUMERO_EQUIVOCADO', generatesPromise: false },
  { id: 13, code: 'FALLECIDO', name: 'FALLECIDO', contactType: 'NC', subContactType: 'NC_APAGADO', generatesPromise: false },
  { id: 14, code: 'BUZON_VOZ', name: 'BUZON DE VOZ', contactType: 'NC', subContactType: 'NC_BUZON', generatesPromise: false },
  { id: 15, code: 'NO_CONTESTA', name: 'NO CONTESTA', contactType: 'NC', subContactType: 'NC_NO_CONTESTA', generatesPromise: false },
];

export function generateSeedData() {
  const customers: Customer[] = [];
  const accounts: Account[] = [];
  const interactions: Interaction[] = [];
  const promises: PaymentPromise[] = [];
  const payments: Payment[] = [];

  // 1. GENERACIÓN DE 100 CLIENTES Y 120 CUENTAS (50 por cartera, 60 cuentas por cartera)
  let accountCounter = 1;

  for (let i = 1; i <= 100; i++) {
    const isTec = i <= 50;
    const portfolio = isTec ? INITIAL_PORTFOLIOS[0] : INITIAL_PORTFOLIOS[1];
    
    // Distribución equitativa entre los 8 asesores
    const advisor = INITIAL_ADVISORS[(i - 1) % INITIAL_ADVISORS.length];

    const fn = FIRST_NAMES[(i - 1) % FIRST_NAMES.length];
    const ln1 = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const ln2 = LAST_NAMES[(i * 7) % LAST_NAMES.length];
    const fullName = `${fn} ${ln1} ${ln2}`;

    // DNI sintético de 8 dígitos único y determinista
    const dniNum = isTec ? (10293800 + i) : (45892100 + i);
    const documentNumber = dniNum.toString().padStart(8, '0');

    const city = CITIES[(i * 2) % CITIES.length];
    const district = DISTRICTS[(i * 3) % DISTRICTS.length];
    const street = STREETS[(i * 5) % STREETS.length];
    const address = `${street} ${120 + (i * 14) % 800}, ${district}`;
    const phone = `9${Math.floor(80000000 + ((i * 1234567) % 19999999))}`;
    const altPhone = i % 3 === 0 ? `01${Math.floor(2100000 + ((i * 98765) % 6000000))}` : undefined;

    // Cuentas: exactamente los primeros 10 clientes de cada cartera tienen 2 cuentas; los otros 40 tienen 1 cuenta.
    // 10 * 2 + 40 * 1 = 60 cuentas por cartera -> 120 cuentas en total.
    const hasTwoAccounts = (isTec && i <= 10) || (!isTec && i <= 60);
    const numAccounts = hasTwoAccounts ? 2 : 1;

    const customerAccounts: Account[] = [];
    let customerTotalDebt = 0;

    for (let accIdx = 1; accIdx <= numAccounts; accIdx++) {
      const baseDebt = isTec
        ? 1200 + ((i * 137 + accIdx * 250) % 3500)
        : 1500 + ((i * 189 + accIdx * 310) % 4200);

      const daysPastDue = 30 + ((i * 17 + accIdx * 33) % 180);
      const accId = `acc-${accountCounter}`;
      const accNum = isTec
        ? `CTA-TEC-${1000 + accountCounter}`
        : `CTA-KP-${2000 + accountCounter}`;
      accountCounter++;

      const account: Account = {
        id: accId,
        accountNumber: accNum,
        customerId: `cust-${i.toString().padStart(3, '0')}`,
        portfolioId: portfolio.id,
        portfolioName: portfolio.name,
        totalDebt: baseDebt,
        capitalDebt: Math.round(baseDebt * 0.85),
        daysPastDue,
        status: daysPastDue > 180 ? 'castigado' : 'activo',
      };

      customerAccounts.push(account);
      accounts.push(account);
      customerTotalDebt += baseDebt;
    }

    const customer: Customer = {
      id: `cust-${i.toString().padStart(3, '0')}`,
      documentNumber,
      documentType: 'DNI',
      fullName,
      phone,
      altPhone,
      email: `${fn.toLowerCase()}.${ln1.toLowerCase()}${i}@ejemplo-demo.pe`,
      city,
      address,
      assignedAdvisorId: advisor.id,
      assignedAdvisorName: advisor.name,
      portfolioId: portfolio.id,
      portfolioName: portfolio.name,
      period: '202611',
      totalDebt: customerTotalDebt,
      accounts: customerAccounts,
    };

    customers.push(customer);
  }

  // Recalcular deuda total de cada cartera exactamente como la suma de sus cuentas
  INITIAL_PORTFOLIOS[0].totalDebt = accounts.filter(a => a.portfolioId === INITIAL_PORTFOLIOS[0].id).reduce((s, a) => s + a.totalDebt, 0);
  INITIAL_PORTFOLIOS[1].totalDebt = accounts.filter(a => a.portfolioId === INITIAL_PORTFOLIOS[1].id).reduce((s, a) => s + a.totalDebt, 0);

  // 2. GENERACIÓN DE 400 GESTIONES (300 a 500)
  // 15 clientes sin gestión intencionales para verificar indicadores (7 en TEC CENTER: cust-044 a cust-050; 8 en KP INVEST: cust-093 a cust-100)
  // 85 clientes gestionados.
  // Cada uno de los 8 asesores realiza exactamente 50 gestiones sobre sus clientes asignados:
  // 25 gestiones en TEC CENTER y 25 gestiones en KP INVEST.
  // 8 * 25 = 200 gestiones en TEC, 8 * 25 = 200 gestiones en KP -> Total: 400 gestiones.
  let interactionCounter = 1;
  let promiseCounter = 1;
  let paymentCounter = 1;

  for (let advIdx = 0; advIdx < INITIAL_ADVISORS.length; advIdx++) {
    const advisor = INITIAL_ADVISORS[advIdx];

    // Clientes gestionados asignados a este asesor
    const advTecCusts = customers.filter(c => c.assignedAdvisorId === advisor.id && c.portfolioId === 'port-tec' && parseInt(c.id.replace('cust-', '')) <= 43);
    const advKpCusts = customers.filter(c => c.assignedAdvisorId === advisor.id && c.portfolioId === 'port-kp' && parseInt(c.id.replace('cust-', '')) <= 92);

    // Tipificaciones para las 50 gestiones de este asesor:
    // 20 CD, 12 CI, 18 NC = 50 gestiones
    const promsForThisAdv = advIdx < 5 ? 6 : 5; // 5 * 6 + 3 * 5 = 45 promesas en total
    const advTipIds: number[] = [];

    // Promesas
    for (let k = 0; k < promsForThisAdv; k++) advTipIds.push(4); // PROMESA_PAGO
    // Resto de CD hasta 20
    const otherCd = [1, 2, 2, 3, 3, 5, 5, 5, 6, 6, 7, 7, 8, 9, 2];
    for (let k = 0; k < (20 - promsForThisAdv); k++) advTipIds.push(otherCd[k % otherCd.length]);
    // 12 CI
    for (let k = 0; k < 12; k++) advTipIds.push(10);
    // 18 NC (distributed across 11, 12, 13, 14, 15)
    const ncPool = [11, 11, 11, 11, 12, 12, 12, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15];
    for (let k = 0; k < 18; k++) advTipIds.push(ncPool[k]);

    for (let g = 0; g < 50; g++) {
      const isTecCall = g < 25;
      const custPool = isTecCall ? advTecCusts : advKpCusts;
      const cust = custPool[g % custPool.length];
      const tipId = advTipIds[g];
      const tipMeta = TIPIFICACIONES_OFICIALES.find(t => t.id === tipId)!;

      const day = (g % 2 === 0) ? '02' : '01';
      const hour = 8 + (g % 11);
      const minute = (g * 7 + advIdx * 5) % 60;
      const second = (g * 13 + advIdx * 3) % 60;
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
      const dateTime = `2026-11-${day}T${timeStr}`;

      const intId = `int-${interactionCounter.toString().padStart(3, '0')}`;
      interactionCounter++;

      const interaction: Interaction = {
        id: intId,
        customerId: cust.id,
        customerName: cust.fullName,
        customerDoc: cust.documentNumber,
        advisorId: advisor.id,
        advisorName: advisor.name,
        portfolioId: cust.portfolioId,
        portfolioName: cust.portfolioName,
        accountId: cust.accounts[0]?.id,
        dateTime,
        contactType: tipMeta.contactType,
        subContactType: tipMeta.subContactType,
        typification: tipMeta.name,
        notes: tipMeta.contactType === 'CD'
          ? `Titular contactado en línea principal. Se gestiona compromiso según protocolo ${tipMeta.code}.`
          : tipMeta.contactType === 'CI'
          ? 'Tercero en domicilio atiende comunicación y se deja recado urgente de cobranza.'
          : 'Intento de llamada saliente sin contacto efectivo.',
        channel: 'Llamada Saliente',
        durationSeconds: tipMeta.contactType === 'CD' ? 120 + (g * 11) % 200 : 15 + (g * 3) % 25,
        period: '202611',
      };

      interactions.push(interaction);

      // 3. GENERACIÓN DE PROMESAS DE PAGO (Únicamente a partir de gestiones tipificadas como PROMESA_PAGO)
      if (tipMeta.generatesPromise) {
        const pId = `pdp-${promiseCounter.toString().padStart(3, '0')}`;
        const pAmount = Math.round((cust.totalDebt * 0.35) / 10) * 10;
        
        // Estados consistentes: 20 cumplida, 14 vigente, 5 vence_hoy, 6 vencida = 45 total
        let pStatus: any = 'vigente';
        let promiseDate = '2026-11-05';
        let isComplied = false;

        if (promiseCounter <= 20) {
          pStatus = 'cumplida';
          promiseDate = '2026-11-01';
          isComplied = true;
        } else if (promiseCounter <= 25) {
          pStatus = 'vence_hoy';
          promiseDate = '2026-11-02';
        } else if (promiseCounter <= 31) {
          pStatus = 'vencida';
          promiseDate = '2026-10-31';
        } else {
          pStatus = 'vigente';
          promiseDate = '2026-11-05';
        }

        let paymentObj: Payment | undefined = undefined;

        // 4. Si la promesa está cumplida, generar el pago bancario conciliado correspondiente
        if (isComplied) {
          const payId = `pay-${paymentCounter.toString().padStart(3, '0')}`;
          paymentCounter++;
          paymentObj = {
            id: payId,
            customerId: cust.id,
            customerName: cust.fullName,
            customerDoc: cust.documentNumber,
            accountId: cust.accounts[0]?.id || `acc-${cust.id}-1`,
            portfolioId: cust.portfolioId,
            portfolioName: cust.portfolioName,
            amount: pAmount,
            paymentDate: '2026-11-01',
            channel: ['BCP', 'BBVA', 'Interbank', 'Banco de la Nación'][paymentCounter % 4] as any,
            operationNumber: `OP-${800000 + paymentCounter}`,
            promiseId: pId,
            reconciled: true,
            period: '202611',
            advisorId: advisor.id,
          };
          payments.push(paymentObj);
        }

        const promise: PaymentPromise = {
          id: pId,
          customerId: cust.id,
          customerName: cust.fullName,
          customerDoc: cust.documentNumber,
          advisorId: advisor.id,
          advisorName: advisor.name,
          portfolioId: cust.portfolioId,
          portfolioName: cust.portfolioName,
          accountId: cust.accounts[0]?.id || `acc-${cust.id}-1`,
          interactionId: intId,
          amount: pAmount,
          promiseDate,
          creationDate: isComplied || pStatus === 'vencida' ? '2026-10-31' : '2026-11-01',
          status: pStatus,
          paymentId: paymentObj?.id,
          paidAmount: paymentObj ? pAmount : undefined,
          notes: `Compromiso de amortización formal pactado con el titular para su cuenta en ${cust.portfolioName}.`,
          period: '202611',
        };

        promises.push(promise);
        promiseCounter++;
      }
    }
  }

  // 5. 10 Pagos directos adicionales (abonos sin promesa previa)
  for (let p = 1; p <= 10; p++) {
    const cust = customers[(p * 8) % customers.length];
    const payId = `pay-${paymentCounter.toString().padStart(3, '0')}`;
    paymentCounter++;
    const amount = 300 + (p * 75);
    payments.push({
      id: payId,
      customerId: cust.id,
      customerName: cust.fullName,
      customerDoc: cust.documentNumber,
      accountId: cust.accounts[0]?.id || `acc-${cust.id}-1`,
      portfolioId: cust.portfolioId,
      portfolioName: cust.portfolioName,
      amount,
      paymentDate: '2026-11-02',
      channel: ['BCP', 'BBVA', 'Interbank', 'Caja Arequipa'][p % 4] as any,
      operationNumber: `OP-DIR-${950000 + p}`,
      reconciled: p % 2 === 0,
      period: '202611',
      advisorId: cust.assignedAdvisorId,
    });
  }

  // 6. LOTES DE IMPORTACIÓN OFICIALES DEMOSTRATIVOS
  const importBatches: ImportBatch[] = [
    {
      id: 'bat-001',
      fileName: 'asignaciones_periodo_202611_oficial.csv',
      fileType: 'asignaciones',
      period: '202611',
      importedAt: '2026-11-01T08:00:00Z',
      importedBy: 'Karina Salazar (Analista)',
      totalRows: 100,
      validRows: 100,
      observedRows: 0,
      status: 'exitoso',
      sourceType: 'manual_csv',
      issues: [],
    },
    {
      id: 'bat-002',
      fileName: 'gestiones_corte_staging_crm.csv',
      fileType: 'gestiones',
      period: '202611',
      importedAt: '2026-11-01T21:15:00Z',
      importedBy: 'Karina Salazar (Analista)',
      totalRows: 403,
      validRows: 400,
      observedRows: 3,
      status: 'con_observaciones',
      sourceType: 'staging_demo',
      issues: [
        {
          row: 42,
          column: 'tipificacion',
          fieldValue: 'PROM_INDEFINIDA',
          errorMessage: 'Tipificación no homologada en matriz de contacto ESCALL.',
          severity: 'advertencia',
        },
        {
          row: 118,
          column: 'monto_compromiso',
          fieldValue: 'QUINIENTOS',
          errorMessage: 'Formato numérico inválido en campo monto.',
          severity: 'error',
        },
        {
          row: 205,
          column: 'dni_cliente',
          fieldValue: '48291',
          errorMessage: 'Longitud de DNI menor a 8 dígitos numéricos.',
          severity: 'error',
        },
      ],
    },
  ];

  // 7. ALERTAS OPERATIVAS COHERENTES
  const alerts: OperationalAlert[] = [
    {
      id: 'alt-01',
      title: '15 Clientes Asignados Sin Gestión en Periodo 202611',
      description: 'Se detectaron 15 clientes asignados (7 en TEC CENTER y 8 en KP INVEST) sin ningún intento de contacto en el periodo actual.',
      category: 'sin_gestion',
      severity: 'critica',
      count: 15,
      details: '7 clientes en TEC CENTER y 8 clientes en KP INVEST requieren primer contacto.',
      criteria: 'Total asignados (100) - Clientes con >= 1 llamada (85) = 15.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/clientes',
      targetParams: { filter: 'sin_gestion' },
      isAcknowledged: false,
    },
    {
      id: 'alt-02',
      title: '6 Promesas de Pago Vencidas Sin Confirmación de Abono',
      description: '6 compromisos de pago alcanzaron su fecha límite sin confirmación de abono bancario.',
      category: 'pdp_vencida',
      severity: 'advertencia',
      count: 6,
      details: 'Requieren reclasificación o contacto de reprogramación.',
      criteria: 'Fecha límite de promesa < 02/11/2026 y estatus vencida.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/promesas',
      targetParams: { tab: 'vencida' },
      isAcknowledged: false,
    },
    {
      id: 'alt-03',
      title: 'Lote de Gestiones con 3 Observaciones en Staging',
      description: 'El lote "gestiones_corte_staging_crm.csv" contiene 3 registros observados de 403 filas procesadas.',
      category: 'carga_observada',
      severity: 'advertencia',
      count: 3,
      details: '400 filas válidas consolidadas. 3 incidencias para corrección.',
      criteria: 'Importación staging con filas observadas > 0.',
      createdAt: '2026-11-01 21:15',
      targetRoute: '/historial-cargas',
      targetParams: { batchId: 'bat-002' },
      isAcknowledged: false,
    },
    {
      id: 'alt-04',
      title: 'Monitoreo de Productividad: Fernando Castro (ASE-008)',
      description: 'Asesor con 50 gestiones registradas cumpliendo umbral mínimo de contactabilidad.',
      category: 'baja_intensidad',
      severity: 'informativa',
      count: 1,
      details: '50 gestiones distribuidas en el corte actual.',
      criteria: 'Evaluación periódica de cumplimiento.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/asesores',
      targetParams: { advisorId: 'adv-08' },
      isAcknowledged: true,
    },
  ];

  return {
    users: INITIAL_USERS,
    portfolios: INITIAL_PORTFOLIOS,
    advisors: INITIAL_ADVISORS,
    customers,
    accounts,
    interactions,
    promises,
    payments,
    importBatches,
    alerts,
    parameters: INITIAL_PARAMETERS,
  };
}
