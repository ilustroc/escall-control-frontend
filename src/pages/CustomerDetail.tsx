import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { isApiEnabled, clientsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AccessDenied } from './AccessDenied';
import { formatPEN } from '../services/metrics';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { Interaction, PaymentPromise, ContactType } from '../types';

interface TipItem {
  id: number;
  contactType: ContactType;
  code: string;
  label: string;
}
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Building,
  CreditCard,
  PhoneCall,
  CalendarClock,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  PlusCircle,
} from 'lucide-react';

const TIPIFICACIONES_DISPONIBLES: TipItem[] = [
  { id: 1, contactType: 'CD', code: 'CANCELACION', label: 'CD - CANCELACION' },
  { id: 2, contactType: 'CD', code: 'PAGO_PARCIAL', label: 'CD - PAGO PARCIAL' },
  { id: 3, contactType: 'CD', code: 'CONVENIO_PAGO', label: 'CD - CONVENIO DE PAGO' },
  { id: 4, contactType: 'CD', code: 'PROMESA_PAGO', label: 'CD - PROMESA DE PAGO (Genera PDP)' },
  { id: 5, contactType: 'CD', code: 'NEGOCIACION', label: 'CD - NEGOCIACION' },
  { id: 6, contactType: 'CD', code: 'RECORDATORIO_PAGO', label: 'CD - RECORDATORIO DE PAGO' },
  { id: 7, contactType: 'CD', code: 'SEGUIMIENTO', label: 'CD - SEGUIMIENTO' },
  { id: 8, contactType: 'CD', code: 'SOLICITA_LLAMAR', label: 'CD - TITULAR SOLICITA VOLVER A LLAMAR' },
  { id: 9, contactType: 'CD', code: 'RECLAMO', label: 'CD - RECLAMO' },
  { id: 10, contactType: 'CI', code: 'ENCARGO_DOMICILIO', label: 'CI - ENCARGO EN DOMICILIO' },
  { id: 11, contactType: 'NC', code: 'ILOCALIZADO', label: 'NC - ILOCALIZADO' },
  { id: 12, contactType: 'NC', code: 'NUMERO_EQUIVOCADO', label: 'NC - NUMERO EQUIVOCADO' },
  { id: 13, contactType: 'NC', code: 'FALLECIDO', label: 'NC - FALLECIDO' },
  { id: 14, contactType: 'NC', code: 'BUZON_VOZ', label: 'NC - BUZON DE VOZ' },
  { id: 15, contactType: 'NC', code: 'NO_CONTESTA', label: 'NC - NO CONTESTA' },
];

export const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'gestiones' | 'promesas' | 'pagos' | 'cuentas'>('gestiones');
  const [apiCustomer, setApiCustomer] = useState<any | null>(null);
  const [isForbiddenApi, setIsForbiddenApi] = useState(false);
  const [, setIsLoadingApi] = useState(false);
  const [localVersion, setLocalVersion] = useState(0);

  // Estados para Modal de Registro de Gestión
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contactType, setContactType] = useState<'CD' | 'CI' | 'NC'>('CD');
  const [selectedTipId, setSelectedTipId] = useState<number>(4); // Default: PROMESA_PAGO
  const [promiseAmount, setPromiseAmount] = useState<string>('500.00');
  const [promiseDate, setPromiseDate] = useState<string>('2026-11-06');
  const [notes, setNotes] = useState<string>('Titular contactado en línea principal. Confirma compromiso de pago formal.');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isApiEnabled() || !id) return;

    setIsLoadingApi(true);
    clientsApi.getClientById(id)
      .then(cust => {
        setApiCustomer(cust);
        setIsLoadingApi(false);
      })
      .catch((err: any) => {
        if (err.status === 403) {
          setIsForbiddenApi(true);
        }
        setIsLoadingApi(false);
      });
  }, [id]);

  const customer = (isApiEnabled() && apiCustomer) ? apiCustomer : storage.getCustomerById(id || '');
  const allInteractions = useMemo(() => storage.getInteractions(), [localVersion]);
  const allPromises = useMemo(() => storage.getPromises(), [localVersion]);
  const allPayments = useMemo(() => storage.getPayments(), [localVersion]);

  // Validación de acceso
  if (isForbiddenApi) return <AccessDenied />;

  // Filtrar datos específicos de este cliente
  const customerInteractions = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.interactions) return apiCustomer.interactions;
    return allInteractions.filter(i => i.customerId === customer?.id || i.customerDoc === customer?.documentNumber);
  }, [allInteractions, customer, apiCustomer]);

  const customerPromises = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.promises) return apiCustomer.promises;
    return allPromises.filter(p => p.customerId === customer?.id || p.customerDoc === customer?.documentNumber);
  }, [allPromises, customer, apiCustomer]);

  const customerPayments = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.payments) return apiCustomer.payments;
    return allPayments.filter(p => p.customerId === customer?.id || p.customerDoc === customer?.documentNumber);
  }, [allPayments, customer, apiCustomer]);

  if (!customer) {
    return (
      <div className="space-y-6">
        <Button variant="outline" size="sm" onClick={() => navigate('/clientes')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Volver a Clientes
        </Button>
        <EmptyState
          title="Cliente no encontrado"
          description={`No se encontró ningún registro para el identificador "${id}".`}
          actionLabel="Regresar al Directorio"
          onAction={() => navigate('/clientes')}
        />
      </div>
    );
  }

  const isManaged = customerInteractions.length > 0;

  const handleContactTypeChange = (ct: 'CD' | 'CI' | 'NC') => {
    setContactType(ct);
    const available = TIPIFICACIONES_DISPONIBLES.filter(t => t.contactType === ct);
    if (available.length > 0) {
      setSelectedTipId(available[0].id);
    }
  };

  const handleSaveInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    const tip = TIPIFICACIONES_DISPONIBLES.find(t => t.id === selectedTipId) || TIPIFICACIONES_DISPONIBLES[3];
    const now = new Date();
    const intId = `int-${Date.now()}`;

    const newInt: Interaction = {
      id: intId,
      customerId: customer.id,
      customerName: customer.fullName,
      customerDoc: customer.documentNumber,
      advisorId: currentUser?.advisorId || 'adv-01',
      advisorName: currentUser?.name || 'Ana Mendoza Chávez',
      portfolioId: customer.portfolioId,
      portfolioName: customer.portfolioName,
      accountId: customer.accounts[0]?.id || `acc-${customer.id}-1`,
      dateTime: now.toISOString().slice(0, 19),
      contactType: tip.contactType,
      subContactType: tip.contactType === 'CD' ? 'CD+' : (tip.contactType === 'CI' ? 'CI' : 'NC_NO_CONTESTA'),
      typification: tip.code.replace(/_/g, ' '),
      notes: notes || 'Gestión telefónica registrada desde Ficha 360°.',
      channel: 'Llamada Saliente',
      durationSeconds: tip.contactType === 'CD' ? 180 : 25,
      period: customer.period || '202611',
    };

    storage.addInteractions([newInt]);

    // Si tipificación es PROMESA DE PAGO (ID 4)
    if (tip.id === 4) {
      const pAmount = parseFloat(promiseAmount) || 500;
      const newPromise: PaymentPromise = {
        id: `pdp-${Date.now()}`,
        customerId: customer.id,
        customerName: customer.fullName,
        customerDoc: customer.documentNumber,
        advisorId: currentUser?.advisorId || 'adv-01',
        advisorName: currentUser?.name || 'Ana Mendoza Chávez',
        portfolioId: customer.portfolioId,
        portfolioName: customer.portfolioName,
        accountId: customer.accounts[0]?.id || `acc-${customer.id}-1`,
        interactionId: intId,
        amount: pAmount,
        promiseDate: promiseDate || '2026-11-06',
        creationDate: now.toISOString().slice(0, 10),
        status: 'vigente',
        notes: `Promesa de S/ ${pAmount.toFixed(2)} registrada en Ficha 360° para ${customer.portfolioName}.`,
        period: customer.period || '202611',
      };
      storage.savePromise(newPromise);
    }

    setLocalVersion(v => v + 1);
    setIsModalOpen(false);
    setFeedback('Gestión registrada exitosamente. Estado de cliente e indicadores actualizados.');
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top back button and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Volver a la Lista Anterior
        </Button>

        <div className="flex items-center gap-2">
          {isManaged ? (
            <Badge variant="success">Cliente Gestionado ({customerInteractions.length} contactos)</Badge>
          ) : (
            <Badge variant="danger">Sin Gestión en Periodo Actual</Badge>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
          >
            Registrar Gestión
          </Button>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 font-medium animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main 360 Header Card */}
      <Card className="border-l-4 border-l-blue-600">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-extrabold text-xl shrink-0">
                {customer.fullName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {customer.fullName}
                  </h1>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    DNI: {customer.documentNumber}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{customer.portfolioName}</span>
                </p>

                {/* Contact data pills */}
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    <span>{customer.phone}</span>
                  </span>
                  {customer.altPhone && (
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>Fijo: {customer.altPhone}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{customer.email}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{customer.address}, {customer.city}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Financial Summary Box */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 min-w-[240px] text-right lg:text-right flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Deuda Total Exigible
                </span>
                <span className="text-2xl font-black text-slate-900 font-mono block mt-0.5">
                  {formatPEN(customer.totalDebt)}
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-200 text-xs">
                <span className="text-slate-500">Asesor a cargo:</span>{' '}
                <span className="font-bold text-slate-800">{customer.assignedAdvisorName}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('gestiones')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'gestiones'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          <span>Gestiones Cronológicas ({customerInteractions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('promesas')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'promesas'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          <span>Promesas de Pago ({customerPromises.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pagos')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'pagos'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Pagos Registrados ({customerPayments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('cuentas')}
          className={`py-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'cuentas'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Cuentas Asignadas ({customer.accounts?.length || 1})</span>
        </button>
      </div>

      {/* Tab 1: Gestiones */}
      {activeTab === 'gestiones' && (
        <Card>
          <CardHeader>
            <CardTitle>Historial Cronológico de Contactos</CardTitle>
            <CardDescription>
              Llamadas salientes, compromisos y derivaciones registradas para este titular
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {customerInteractions.length === 0 ? (
              <EmptyState
                title="Sin gestiones registradas"
                description="Este cliente aún no registra intentos de contacto en el periodo actual."
                actionLabel="Registrar Primera Gestión"
                onAction={() => setIsModalOpen(true)}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Fecha y Hora</th>
                      <th className="py-3 px-4">Canal</th>
                      <th className="py-3 px-4">Asesor</th>
                      <th className="py-3 px-4 text-center">Tipo Contacto</th>
                      <th className="py-3 px-4">Tipificación</th>
                      <th className="py-3 px-4">Notas / Bitácora</th>
                      <th className="py-3 px-4 text-right">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerInteractions.map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                          {item.dateTime?.replace('T', ' ')}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{item.channel || 'Llamada Saliente'}</td>
                        <td className="py-3 px-4 font-medium text-slate-800">{item.advisorName}</td>
                        <td className="py-3 px-4 text-center">
                          <Badge
                            variant={item.contactType === 'CD' ? 'success' : item.contactType === 'CI' ? 'warning' : 'neutral'}
                            size="sm"
                          >
                            {item.contactType}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{item.typification}</td>
                        <td className="py-3 px-4 text-slate-500 max-w-sm truncate" title={item.notes}>
                          {item.notes}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-600">
                          {Math.floor((item.durationSeconds || 0) / 60)}m {(item.durationSeconds || 0) % 60}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Promesas */}
      {activeTab === 'promesas' && (
        <Card>
          <CardHeader>
            <CardTitle>Compromisos de Pago Pactados</CardTitle>
            <CardDescription>Promesas de amortización formal acordadas con el deudor</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {customerPromises.length === 0 ? (
              <EmptyState
                title="Sin promesas registradas"
                description="Este cliente no registra compromisos de pago en el corte actual."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Fecha Promesa</th>
                      <th className="py-3 px-4">Asesor</th>
                      <th className="py-3 px-4 text-right">Monto Pactado</th>
                      <th className="py-3 px-4 text-center">Estado</th>
                      <th className="py-3 px-4 text-right">Monto Pagado</th>
                      <th className="py-3 px-4">Observaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerPromises.map((pdp: any) => (
                      <tr key={pdp.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{pdp.promiseDate}</td>
                        <td className="py-3 px-4 text-slate-700">{pdp.advisorName}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatPEN(pdp.amount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {pdp.status === 'cumplida' ? (
                            <Badge variant="success" size="sm">Cumplida</Badge>
                          ) : pdp.status === 'vencida' ? (
                            <Badge variant="danger" size="sm">Vencida</Badge>
                          ) : pdp.status === 'vence_hoy' ? (
                            <Badge variant="warning" size="sm">Vence Hoy</Badge>
                          ) : (
                            <Badge variant="info" size="sm">Vigente</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                          {pdp.paidAmount ? formatPEN(pdp.paidAmount) : ' - '}
                        </td>
                        <td className="py-3 px-4 text-slate-500 max-w-sm truncate" title={pdp.notes}>
                          {pdp.notes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Pagos */}
      {activeTab === 'pagos' && (
        <Card>
          <CardHeader>
            <CardTitle>Pagos Registrados y Conciliados</CardTitle>
            <CardDescription>Abonos bancarios ingresados para este cliente</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {customerPayments.length === 0 ? (
              <EmptyState
                title="Sin pagos registrados"
                description="Aún no se registran depósitos bancarios para este cliente en el periodo."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Fecha de Pago</th>
                      <th className="py-3 px-4">Canal Bancario</th>
                      <th className="py-3 px-4">N° Operación</th>
                      <th className="py-3 px-4 text-right">Monto Pagado</th>
                      <th className="py-3 px-4 text-center">Asociación PDP</th>
                      <th className="py-3 px-4 text-center">Conciliado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerPayments.map((pay: any) => (
                      <tr key={pay.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono text-slate-800">{pay.paymentDate}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{pay.channel}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{pay.operationNumber}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                          {formatPEN(pay.amount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {pay.promiseId ? (
                            <Badge variant="success" size="sm">Vinculado a PDP</Badge>
                          ) : (
                            <Badge variant="neutral" size="sm">Abono Directo</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {pay.reconciled ? (
                            <Badge variant="success" size="sm">Conciliado</Badge>
                          ) : (
                            <Badge variant="warning" size="sm">Pendiente</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Cuentas */}
      {activeTab === 'cuentas' && (
        <Card>
          <CardHeader>
            <CardTitle>Cuentas y Créditos en Cartera</CardTitle>
            <CardDescription>Detalle de productos financieros asignados a este deudor</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Número de Cuenta</th>
                    <th className="py-3 px-4">Cartera</th>
                    <th className="py-3 px-4 text-right">Deuda Capital</th>
                    <th className="py-3 px-4 text-right">Deuda Total</th>
                    <th className="py-3 px-4 text-right">Tramo de Mora</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customer.accounts?.map((acc: any) => (
                    <tr key={acc.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{acc.accountNumber}</td>
                      <td className="py-3 px-4 text-slate-700">{acc.portfolioName}</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">{formatPEN(acc.capitalDebt)}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{formatPEN(acc.totalDebt)}</td>
                      <td className="py-3 px-4 text-right font-semibold text-rose-600">{acc.daysPastDue} días</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={acc.status === 'activo' ? 'info' : 'danger'} size="sm">
                          {acc.status.toUpperCase()}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal: Registrar Gestión */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Registrar Gestión Telefónica"
        description={`Registrar llamada para el cliente ${customer.fullName} (${customer.documentNumber})`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveInteraction} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Tipo de Contacto General
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['CD', 'CI', 'NC'] as const).map(ct => (
                <button
                  type="button"
                  key={ct}
                  onClick={() => handleContactTypeChange(ct)}
                  className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                    contactType === ct
                      ? 'border-blue-600 bg-blue-50 text-[#0035C8] ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {ct === 'CD' ? 'Contacto Directo' : ct === 'CI' ? 'Contacto Indirecto' : 'No Contacto'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Select
              label="Tipificación Oficial ESCALL"
              value={selectedTipId.toString()}
              onChange={(e) => setSelectedTipId(Number(e.target.value))}
            >
              {TIPIFICACIONES_DISPONIBLES.filter(t => t.contactType === contactType).map(t => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>

          {/* Campos condicionales si es PROMESA DE PAGO */}
          {selectedTipId === 4 && (
            <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3">
              <span className="text-xs font-bold text-[#0035C8] block">
                Datos del Compromiso de Pago (PDP)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Monto Acordado (S/)"
                  type="number"
                  step="10"
                  value={promiseAmount}
                  onChange={(e) => setPromiseAmount(e.target.value)}
                  required
                />
                <Input
                  label="Fecha Límite de Pago"
                  type="date"
                  value={promiseDate}
                  onChange={(e) => setPromiseDate(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Observaciones de la Gestión
            </label>
            <textarea
              rows={3}
              className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0035C8]/20 focus:border-[#0035C8]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ingrese detalles relevantes de la conversación..."
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
            >
              Guardar Gestión
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
