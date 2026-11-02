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
import { EmptyState } from '../components/ui/EmptyState';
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
} from 'lucide-react';

export const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role, currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'gestiones' | 'promesas' | 'pagos' | 'cuentas'>('gestiones');

  const [apiCustomer, setApiCustomer] = useState<any | null>(null);
  const [isForbiddenApi, setIsForbiddenApi] = useState(false);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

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
  const allInteractions = storage.getInteractions();
  const allPromises = storage.getPromises();
  const allPayments = storage.getPayments();

  // Validación estricta de aislamiento de cartera para rol Asesor
  if (isForbiddenApi) return <AccessDenied />;
  if (!isApiEnabled() && customer && role === 'asesor') {
    const myAdvisorId = currentUser?.advisorId || 'adv-01';
    if (customer.assignedAdvisorId !== myAdvisorId) {
      return <AccessDenied />;
    }
  }

  // Filtrar datos específicos de este cliente
  const customerInteractions = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.interactions) return apiCustomer.interactions;
    return allInteractions.filter(i => i.customerId === customer?.id || i.customerDoc === customer?.documentNumber);
  }, [allInteractions, customer]);

  const customerPromises = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.promises) return apiCustomer.promises;
    return allPromises.filter(p => p.customerId === customer?.id || p.customerDoc === customer?.documentNumber);
  }, [allPromises, customer]);

  const customerPayments = useMemo(() => {
    if (isApiEnabled() && apiCustomer && apiCustomer.payments) return apiCustomer.payments;
    return allPayments.filter(p => p.customerId === customer?.id || p.customerDoc === customer?.documentNumber);
  }, [allPayments, customer]);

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
        </div>
      </div>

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
                description="Este cliente aún no ha sido contactado por el asesor asignado en el periodo actual."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Fecha y Hora</th>
                      <th className="py-3 px-4">Tipo Contacto</th>
                      <th className="py-3 px-4">Tipificación</th>
                      <th className="py-3 px-4">Canal</th>
                      <th className="py-3 px-4">Asesor</th>
                      <th className="py-3 px-4">Notas de la Gestión</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerInteractions.map((i: any) => (
                      <tr key={i.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                          {i.dateTime.replace('T', ' ').slice(0, 16)}
                        </td>
                        <td className="py-3 px-4">
                          {i.contactType === 'CD' ? (
                            <Badge variant="default" size="sm">CD (Directo)</Badge>
                          ) : i.contactType === 'CI' ? (
                            <Badge variant="warning" size="sm">CI (Indirecto)</Badge>
                          ) : (
                            <Badge variant="neutral" size="sm">NC (No Contacto)</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{i.typification}</td>
                        <td className="py-3 px-4 text-slate-600">{i.channel}</td>
                        <td className="py-3 px-4 text-slate-700">{i.advisorName}</td>
                        <td className="py-3 px-4 text-slate-600 max-w-sm">{i.notes}</td>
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
            <CardTitle>Promesas de Pago (PDP)</CardTitle>
            <CardDescription>Compromisos pactados y estado de cumplimiento con recaudación</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {customerPromises.length === 0 ? (
              <EmptyState
                title="Sin compromisos de pago"
                description="No existen promesas de pago registradas para este deudor."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Fecha Compromiso</th>
                      <th className="py-3 px-4 text-right">Monto Acordado</th>
                      <th className="py-3 px-4 text-center">Estado PDP</th>
                      <th className="py-3 px-4 text-right">Monto Pagado</th>
                      <th className="py-3 px-4">Asesor</th>
                      <th className="py-3 px-4">Observaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerPromises.map((p: any) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono font-medium text-slate-800">{p.promiseDate}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {formatPEN(p.amount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {p.status === 'cumplida' ? (
                            <Badge variant="success" size="sm">Cumplida</Badge>
                          ) : p.status === 'vencida' ? (
                            <Badge variant="danger" size="sm">Vencida</Badge>
                          ) : p.status === 'vence_hoy' ? (
                            <Badge variant="warning" size="sm">Vence Hoy</Badge>
                          ) : (
                            <Badge variant="info" size="sm">Vigente</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-emerald-700 font-semibold">
                          {p.paidAmount ? formatPEN(p.paidAmount) : '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-700">{p.advisorName}</td>
                        <td className="py-3 px-4 text-slate-500">{p.notes}</td>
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
    </div>
  );
};
