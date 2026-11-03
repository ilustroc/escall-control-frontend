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
    id: 'port-1',
    code: 'CART-CONS-A',
    name: 'Cartera A — Banca Consumo & Tarjetas',
    description: 'Créditos revolventes y tarjetas de crédito personales. Tramo de mora temprano (30 a 90 días).',
    totalDebt: 685400.0,
  },
  {
    id: 'port-2',
    code: 'CART-PERS-B',
    name: 'Cartera B — Préstamos Personales',
    description: 'Préstamos de libre disponibilidad y convenios. Tramo de mora medio (91 a 180 días).',
    totalDebt: 942150.0,
  },
  {
    id: 'port-3',
    code: 'CART-PYME-C',
    name: 'Cartera C — Pymes & Microempresas',
    description: 'Capital de trabajo y líneas comerciales comerciales. Tramo de mora tardío (>180 días).',
    totalDebt: 1250300.0,
  },
  {
    id: 'port-8',
    code: 'TEC_CENTER',
    name: 'TEC CENTER',
    description: 'Cartera comercial y operativa TEC CENTER.',
    totalDebt: 0.0,
  },
  {
    id: 'port-9',
    code: 'KP_INVEST',
    name: 'KP INVEST',
    description: 'Cartera comercial y de inversiones KP INVEST.',
    totalDebt: 0.0,
  },
];

export const INITIAL_ADVISORS: Advisor[] = [
  {
    id: 'adv-01',
    code: 'ASE-001',
    name: 'Ana Mendoza Chávez',
    portfolioId: 'port-1',
    portfolioName: 'Cartera A — Banca Consumo & Tarjetas',
    status: 'activo',
    email: 'asesor@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-02',
    code: 'ASE-002',
    name: 'Carlos Huamán Soto',
    portfolioId: 'port-1',
    portfolioName: 'Cartera A — Banca Consumo & Tarjetas',
    status: 'activo',
    email: 'chuaman@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-03',
    code: 'ASE-003',
    name: 'Lucía Quispe Barrientos',
    portfolioId: 'port-1',
    portfolioName: 'Cartera A — Banca Consumo & Tarjetas',
    status: 'activo',
    email: 'lquispe@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-04',
    code: 'ASE-004',
    name: 'Jorge Flores Palacios',
    portfolioId: 'port-1',
    portfolioName: 'Cartera A — Banca Consumo & Tarjetas',
    status: 'activo',
    email: 'jflores@escall.pe',
    targetInteractions: 90,
  },
  {
    id: 'adv-05',
    code: 'ASE-005',
    name: 'Diana Cárdenas Reyes',
    portfolioId: 'port-2',
    portfolioName: 'Cartera B — Préstamos Personales',
    status: 'activo',
    email: 'dcardenas@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-06',
    code: 'ASE-006',
    name: 'Manuel Pinedo Tello',
    portfolioId: 'port-2',
    portfolioName: 'Cartera B — Préstamos Personales',
    status: 'activo',
    email: 'mpinedo@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-07',
    code: 'ASE-007',
    name: 'Valeria Benítez Rivas',
    portfolioId: 'port-2',
    portfolioName: 'Cartera B — Préstamos Personales',
    status: 'activo',
    email: 'vbenitez@escall.pe',
    targetInteractions: 80,
  },
  {
    id: 'adv-08',
    code: 'ASE-008',
    name: 'Fernando Castro Meza',
    portfolioId: 'port-3',
    portfolioName: 'Cartera C — Pymes & Microempresas',
    status: 'activo',
    email: 'fcastro@escall.pe',
    targetInteractions: 70,
  },
  {
    id: 'adv-09',
    code: 'ASE-009',
    name: 'Gabriela Zúñiga Paredes',
    portfolioId: 'port-3',
    portfolioName: 'Cartera C — Pymes & Microempresas',
    status: 'activo',
    email: 'gzuniga@escall.pe',
    targetInteractions: 70,
  },
  {
    id: 'adv-10',
    code: 'ASE-010',
    name: 'Diego Villanueva Tapia',
    portfolioId: 'port-3',
    portfolioName: 'Cartera C — Pymes & Microempresas',
    status: 'activo',
    email: 'dvillanueva@escall.pe',
    targetInteractions: 70,
  },
];

export const INITIAL_PARAMETERS: BusinessParameters = {
  lowIntensityThreshold: 2.0,
  promiseGraceDays: 2,
  coverageTargetPercent: 85.0,
  contactabilityTargetPercent: 35.0,
  lastCutoffDate: '2026-11-02 01:00:00',
  dataCutoffLabel: 'Corte operativo validado al 02/11/2026 01:00 (Staging ESCALL)',
};

// Generador determinista de datos ficticios
const FIRST_NAMES = [
  'Juan', 'María', 'José', 'Rosa', 'Luis', 'Carmen', 'Pedro', 'Ana', 'Carlos', 'Lucía',
  'Miguel', 'Elena', 'Jorge', 'Silvia', 'Víctor', 'Patricia', 'César', 'Yolanda', 'Raúl', 'Teresa',
  'Alejandro', 'Gloria', 'Eduardo', 'Martha', 'Gabriel', 'Rocío', 'Hugo', 'Susana', 'Óscar', 'Inés',
  'Alberto', 'Gladys', 'Julio', 'Mercedes', 'Guillermo', 'Blanca', 'Ricardo', 'Julia', 'Mario', 'Pilar'
];

const LAST_NAMES = [
  'Quispe', 'Flores', 'Rodríguez', 'Sánchez', 'García', 'Rojas', 'Díaz', 'Torres', 'López', 'Gonzales',
  'Pérez', 'Vásquez', 'Castro', 'Romero', 'Chávez', 'Alvarado', 'Espinoza', 'Ramos', 'Mendoza', 'Huamán',
  'Morales', 'Jiménez', 'Gutiérrez', 'Silva', 'Herrera', 'Campos', 'Delgado', 'Paredes', 'Medina', 'Vega'
];

const CITIES = ['Lima', 'Callao', 'Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Cusco', 'Huancayo'];
const DISTRICTS_LIMA = ['Miraflores', 'San Isidro', 'Los Olivos', 'San Juan de Lurigancho', 'Surco', 'La Molina', 'Ate', 'Comas', 'San Miguel', 'Chorrillos'];

function deterministicRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateSeedData() {
  const customers: Customer[] = [];
  const accounts: Account[] = [];
  const interactions: Interaction[] = [];
  const promises: PaymentPromise[] = [];
  const payments: Payment[] = [];

  let seed = 12345;
  const rand = () => {
    seed++;
    return deterministicRandom(seed);
  };

  const TOTAL_CUSTOMERS = 240;

  for (let i = 1; i <= TOTAL_CUSTOMERS; i++) {
    const fn = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const ln1 = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const ln2 = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const fullName = `${fn} ${ln1} ${ln2}`;

    // DNI de 8 dígitos ficticio
    const dni = (10000000 + Math.floor(rand() * 89999999)).toString();
    const city = CITIES[Math.floor(rand() * CITIES.length)];
    const district = city === 'Lima' ? DISTRICTS_LIMA[Math.floor(rand() * DISTRICTS_LIMA.length)] : 'Centro';
    const address = `Av. ${['Libertadores', 'Brasil', 'Arequipa', 'Grau', 'Tacna', 'Pardo', 'Benavides', 'Universitaria'][Math.floor(rand() * 8)]} ${100 + Math.floor(rand() * 900)}, ${district}`;

    // Portafolio
    const portIndex = i % 3; // 0: A, 1: B, 2: C
    const portfolio = INITIAL_PORTFOLIOS[portIndex];

    // Asignación a asesor del mismo portafolio
    const possibleAdvisors = INITIAL_ADVISORS.filter(a => a.portfolioId === portfolio.id);
    const advisor = possibleAdvisors[Math.floor(rand() * possibleAdvisors.length)];

    // Cuentas del cliente (1 o 2)
    const numAccounts = rand() > 0.75 ? 2 : 1;
    const customerAccounts: Account[] = [];
    let customerTotalDebt = 0;

    for (let j = 1; j <= numAccounts; j++) {
      const baseDebt = portfolio.id === 'port-3' ? (3500 + Math.floor(rand() * 12000)) : (800 + Math.floor(rand() * 4500));
      const accId = `acc-${i}-${j}`;
      const accNum = `CTA-${1000000 + i * 10 + j}`;
      const daysPastDue = portfolio.id === 'port-1' ? (30 + Math.floor(rand() * 60)) :
                          portfolio.id === 'port-2' ? (91 + Math.floor(rand() * 90)) : (181 + Math.floor(rand() * 200));

      const account: Account = {
        id: accId,
        accountNumber: accNum,
        customerId: `cust-${i}`,
        portfolioId: portfolio.id,
        portfolioName: portfolio.name,
        totalDebt: baseDebt,
        capitalDebt: Math.round(baseDebt * 0.85),
        daysPastDue,
        status: daysPastDue > 360 ? 'castigado' : 'activo',
      };
      customerAccounts.push(account);
      accounts.push(account);
      customerTotalDebt += baseDebt;
    }

    const customer: Customer = {
      id: `cust-${i}`,
      documentNumber: dni,
      documentType: 'DNI',
      fullName,
      phone: `9${Math.floor(10000000 + rand() * 89999999)}`,
      altPhone: rand() > 0.4 ? `01${Math.floor(2000000 + rand() * 7000000)}` : undefined,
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

  // Ahora generamos Gestiones (Interactions)
  // Notar: para demostrar "Clientes sin gestión", dejamos intencionalmente un 18% de clientes sin ninguna gestión en el periodo 202611.
  let interactionCounter = 1;
  let promiseCounter = 1;
  let paymentCounter = 1;

  // Fechas de prueba en Noviembre 2026: del 01/11/2026 al 02/11/2026
  customers.forEach((cust, idx) => {
    // 18% sin gestión en el periodo actual
    const isUnmanaged = (idx % 6 === 0);
    if (isUnmanaged) {
      return;
    }

    // Número de gestiones para este cliente (entre 1 y 5 gestiones)
    const numInteractions = 1 + Math.floor(rand() * 4);

    for (let k = 0; k < numInteractions; k++) {
      const intId = `int-${interactionCounter++}`;
      const hour = 8 + Math.floor(rand() * 11); // 8am a 18pm
      const minute = Math.floor(rand() * 60);
      const second = Math.floor(rand() * 60);
      const day = rand() > 0.4 ? '02' : '01'; // 1 o 2 de nov
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
      const dateTime = `2026-11-${day}T${timeStr}`;

      // Tipo de contacto determinista
      // CD ~ 38%, CI ~ 22%, NC ~ 40%
      const contactRoll = rand();
      let contactType: 'CD' | 'CI' | 'NC' = 'NC';
      let subContactType: any = 'NC_NO_CONTESTA';
      let typification = 'No contesta timbre de llamada';

      if (contactRoll < 0.38) {
        contactType = 'CD';
        if (rand() > 0.45) {
          subContactType = 'CD+';
          typification = 'Compromiso de Pago (PDP)';
        } else {
          subContactType = 'CD-';
          typification = 'Titular renuente / Alega falta de liquidez';
        }
      } else if (contactRoll < 0.60) {
        contactType = 'CI';
        subContactType = 'CI';
        typification = 'Contacto con cónyuge / Deja recado urgente';
      } else {
        contactType = 'NC';
        const ncSub = rand();
        if (ncSub < 0.4) {
          subContactType = 'NC_NO_CONTESTA';
          typification = 'Llamada no contestada';
        } else if (ncSub < 0.7) {
          subContactType = 'NC_BUZON';
          typification = 'Buzón de voz';
        } else {
          subContactType = 'NC_APAGADO';
          typification = 'Teléfono fuera de servicio / apagado';
        }
      }

      const interaction: Interaction = {
        id: intId,
        customerId: cust.id,
        customerName: cust.fullName,
        customerDoc: cust.documentNumber,
        advisorId: cust.assignedAdvisorId,
        advisorName: cust.assignedAdvisorName,
        portfolioId: cust.portfolioId,
        portfolioName: cust.portfolioName,
        accountId: cust.accounts[0]?.id,
        dateTime,
        contactType,
        subContactType,
        typification,
        notes: contactType === 'CD' ? 'Titular atendió comunicación en línea principal.' :
               contactType === 'CI' ? 'Tercero brindó referencia pero desconoce fecha exacta.' :
               'Sin respuesta tras 5 tonos.',
        channel: 'Llamada Saliente',
        durationSeconds: contactType === 'CD' ? 120 + Math.floor(rand() * 240) : 15 + Math.floor(rand() * 30),
        period: '202611',
      };
      interactions.push(interaction);

      // Si fue CD+ con tipificación Compromiso de Pago, generamos PaymentPromise
      if (subContactType === 'CD+') {
        const pId = `pdp-${promiseCounter++}`;
        const pAmount = Math.round((cust.totalDebt * (0.2 + rand() * 0.4)) / 10) * 10;
        
        // Estado de la promesa:
        // Distribuimos para probar todos los estados:
        // - 'vigente' (fecha 04/11 o 05/11)
        // - 'vence_hoy' (fecha 02/11)
        // - 'vencida' (fecha 31/10 o 01/11 sin pago)
        // - 'cumplida' (con pago vinculado)
        // - 'incumplida' (fecha pasada)
        const pStatusRoll = rand();
        let pStatus: any = 'vigente';
        let promiseDate = '2026-11-05';
        let hasPayment = false;

        if (pStatusRoll < 0.25) {
          pStatus = 'vence_hoy';
          promiseDate = '2026-11-02';
        } else if (pStatusRoll < 0.50) {
          pStatus = 'cumplida';
          promiseDate = '2026-11-01';
          hasPayment = true;
        } else if (pStatusRoll < 0.75) {
          pStatus = 'vencida';
          promiseDate = '2026-10-31';
        } else {
          pStatus = 'vigente';
          promiseDate = '2026-11-06';
        }

        let paymentObj: Payment | undefined = undefined;

        if (hasPayment) {
          const payId = `pay-${paymentCounter++}`;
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
            channel: ['BCP', 'BBVA', 'Interbank', 'Banco de la Nación'][Math.floor(rand() * 4)] as any,
            operationNumber: `OP-${800000 + paymentCounter}`,
            promiseId: pId,
            reconciled: true,
            period: '202611',
            advisorId: cust.assignedAdvisorId,
          };
          payments.push(paymentObj);
        }

        const promise: PaymentPromise = {
          id: pId,
          customerId: cust.id,
          customerName: cust.fullName,
          customerDoc: cust.documentNumber,
          advisorId: cust.assignedAdvisorId,
          advisorName: cust.assignedAdvisorName,
          portfolioId: cust.portfolioId,
          portfolioName: cust.portfolioName,
          accountId: cust.accounts[0]?.id || `acc-${cust.id}-1`,
          interactionId: intId,
          amount: pAmount,
          promiseDate,
          creationDate: '2026-11-01',
          status: pStatus,
          paymentId: paymentObj?.id,
          paidAmount: paymentObj ? pAmount : undefined,
          notes: `Compromiso de amortización pactado en Soles para la cuenta principal.`,
          period: '202611',
        };
        promises.push(promise);
      }
    }
  });

  // Agregamos algunos pagos adicionales directos (no vinculados a PDP)
  for (let p = 0; p < 18; p++) {
    const cust = customers[p * 7];
    if (cust) {
      const payId = `pay-direct-${paymentCounter++}`;
      const amount = 250 + Math.floor(rand() * 800);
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
        channel: 'BCP',
        operationNumber: `OP-DIR-${950000 + p}`,
        reconciled: false, // Conciliación pendiente demostrativa
        period: '202611',
        advisorId: cust.assignedAdvisorId,
      });
    }
  }

  // Lotes de Carga Demostrativos (ImportBatches)
  const importBatches: ImportBatch[] = [
    {
      id: 'bat-001',
      fileName: 'asignaciones_periodo_202611_oficial.csv',
      fileType: 'asignaciones',
      period: '202611',
      importedAt: '2026-11-01T08:00:00Z',
      importedBy: 'Karina Salazar (Analista)',
      totalRows: 240,
      validRows: 240,
      observedRows: 0,
      status: 'exitoso',
      sourceType: 'manual_csv',
      issues: [],
    },
    {
      id: 'bat-002',
      fileName: 'gestiones_corte_dia1_gesthor_staging.csv',
      fileType: 'gestiones',
      period: '202611',
      importedAt: '2026-11-01T21:15:00Z',
      importedBy: 'Karina Salazar (Analista)',
      totalRows: 380,
      validRows: 375,
      observedRows: 5,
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
          fieldValue: 'DOSCIENTOS',
          errorMessage: 'Formato numérico inválido en campo monto.',
          severity: 'error',
        },
        {
          row: 205,
          column: 'fecha_compromiso',
          fieldValue: '31/02/2026',
          errorMessage: 'Fecha calendario no existente.',
          severity: 'error',
        },
        {
          row: 279,
          column: 'dni_cliente',
          fieldValue: '482910',
          errorMessage: 'Longitud de DNI menor a 8 dígitos obligatorios.',
          severity: 'error',
        },
        {
          row: 334,
          column: 'codigo_asesor',
          fieldValue: 'ASE-999',
          errorMessage: 'Código de asesor no registrado en la cartera activa.',
          severity: 'error',
        },
      ],
    },
  ];

  // Alertas operativas demostrativas
  const alerts: OperationalAlert[] = [
    {
      id: 'alt-01',
      title: '43 Clientes Asignados Sin Gestión en Periodo 202611',
      description: 'Se han detectado 43 clientes asignados en las carteras activas sin ningún intento de contacto registrado.',
      category: 'sin_gestion',
      severity: 'critica',
      count: 43,
      details: 'Principalmente concentrado en Cartera B y Cartera C.',
      criteria: 'Clientes únicos asignados - Clientes únicos con >= 1 gestión en el periodo.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/clientes',
      targetParams: { filter: 'sin_gestion' },
      isAcknowledged: false,
    },
    {
      id: 'alt-02',
      title: 'Promesas de Pago Vencidas Sin Confirmación de Abono',
      description: '14 promesas de pago con fecha límite superada sin registro de pago conciliado.',
      category: 'pdp_vencida',
      severity: 'advertencia',
      count: 14,
      details: 'Monto total en riesgo: S/ 12,450.00.',
      criteria: 'Fecha de compromiso < Fecha actual y status no cumplido.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/promesas',
      targetParams: { tab: 'vencida' },
      isAcknowledged: false,
    },
    {
      id: 'alt-03',
      title: 'Lote de Gestiones con 5 Observaciones Pendientes',
      description: 'El lote "gestiones_corte_dia1_gesthor_staging.csv" contiene 4 errores de formato y 1 tipificación no homologada.',
      category: 'carga_observada',
      severity: 'advertencia',
      count: 5,
      details: 'Las 375 filas válidas fueron procesadas. Requiere descargar bitácora y reprocesar excepciones.',
      criteria: 'Importación en staging con validRows < totalRows.',
      createdAt: '2026-11-01 21:15',
      targetRoute: '/historial-cargas',
      targetParams: { batchId: 'bat-002' },
      isAcknowledged: false,
    },
    {
      id: 'alt-04',
      title: 'Asesor con Intensidad Diaria por Debajo del Umbral (1.2)',
      description: 'El asesor Manuel Pinedo (ASE-006) presenta intensidad de 1.2 gestiones/cliente frente al umbral mínimo de 2.0.',
      category: 'baja_intensidad',
      severity: 'informativa',
      count: 1,
      details: 'Cartera B — Préstamos Personales.',
      criteria: 'Intensidad asesor = Total gestiones / Clientes gestionados < 2.0.',
      createdAt: '2026-11-02 01:00',
      targetRoute: '/asesores',
      targetParams: { advisorId: 'adv-06' },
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
