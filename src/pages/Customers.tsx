import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { isApiEnabled, clientsApi } from '../services/api';
import { Customer } from '../types';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPEN } from '../services/metrics';
import {
  UserCheck,
  UserX,
  Search,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Download,
  AlertCircle,
  X,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

export const Customers: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters } = useFilters();
  const { role, currentUser } = useAuth();
  const isAsesor = role === 'asesor';

  const filterParam = searchParams.get('filter'); // 'sin_gestion'
  const advisorParam = searchParams.get('advisorId');

  const [searchTerm, setSearchTerm] = useState('');
  const [managementFilter, setManagementFilter] = useState<string>(filterParam === 'sin_gestion' ? 'sin_gestion' : 'todos');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Estado para datos desde API Laravel
  const [apiCustomers, setApiCustomers] = useState<Customer[] | null>(null);
  const [apiTotal, setApiTotal] = useState<number>(0);
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(false);

  // Si cambia el URL param, sincronizar
  useEffect(() => {
    if (filterParam === 'sin_gestion') {
      setManagementFilter('sin_gestion');
    }
  }, [filterParam]);

  // Carga desde API Laravel si está habilitada
  useEffect(() => {
    if (!isApiEnabled()) return;

    setIsLoadingApi(true);
    clientsApi.getClients({
      search: searchTerm,
      portfolio_id: filters.portfolioId !== 'todos' ? filters.portfolioId : undefined,
      status: managementFilter !== 'todos' ? managementFilter : undefined,
      advisor_id: isAsesor ? currentUser?.advisorId : (filters.advisorId !== 'todos' ? filters.advisorId : undefined),
      period: filters.period !== 'todos' ? filters.period : undefined,
      page: currentPage,
      per_page: pageSize,
    }).then(res => {
      setApiCustomers(res.data);
      setApiTotal(res.meta?.total ?? res.data.length);
      setIsLoadingApi(false);
    }).catch(() => {
      setIsLoadingApi(false);
    });
  }, [searchTerm, filters.portfolioId, filters.advisorId, filters.period, managementFilter, currentPage, isAsesor, currentUser?.advisorId]);

  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();

  // Calcular cuáles clientes tienen al menos 1 gestión en el periodo actual (modo local)
  const managedCustomerIds = useMemo(() => {
    const ids = new Set<string>();
    interactions.forEach(i => {
      if (filters.period === 'todos' || i.period === filters.period) {
        ids.add(i.customerId);
      }
    });
    return ids;
  }, [interactions, filters.period]);

  // Filtrado principal con aislamiento estricto para Asesor (modo local)
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Regla de aislamiento para Asesor: únicamente sus clientes asignados
      if (isAsesor) {
        const myAdvisorId = currentUser?.advisorId || 'adv-01';
        if (c.assignedAdvisorId !== myAdvisorId) return false;
      } else {
        if (filters.advisorId !== 'todos' && c.assignedAdvisorId !== filters.advisorId) return false;
        if (advisorParam && c.assignedAdvisorId !== advisorParam) return false;
      }

      // Filtros globales
      if (filters.period !== 'todos' && c.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && c.portfolioId !== filters.portfolioId) return false;

      // Filtro de gestión (Gestionado vs Sin Gestión)
      const isManaged = managedCustomerIds.has(c.id);
      if (managementFilter === 'sin_gestion' && isManaged) return false;
      if (managementFilter === 'gestionado' && !isManaged) return false;

      // Buscador
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          c.fullName.toLowerCase().includes(term) ||
          c.documentNumber.includes(term) ||
          c.phone.includes(term) ||
          c.assignedAdvisorName.toLowerCase().includes(term) ||
          c.city.toLowerCase().includes(term)
        );
      }

      return true;
    });
  }, [customers, filters, advisorParam, isAsesor, currentUser?.advisorId, managementFilter, searchTerm, managedCustomerIds]);

  // Paginación local
  const totalPagesLocal = Math.ceil(filteredCustomers.length / pageSize) || 1;
  const paginatedCustomersLocal = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, currentPage, pageSize]);

  // Datos finales a mostrar: API o Local
  const activeCustomers = (isApiEnabled() && apiCustomers !== null) ? apiCustomers : paginatedCustomersLocal;
  const activeTotalCount = (isApiEnabled() && apiCustomers !== null) ? apiTotal : filteredCustomers.length;
  const activeTotalPages = (isApiEnabled() && apiCustomers !== null) ? (Math.ceil(apiTotal / pageSize) || 1) : totalPagesLocal;

  const handleExportCSV = () => {
    let csv = 'dni,nombre_completo,telefono,ciudad,direccion,cartera,asesor_asignado,deuda_total_pen,estado_gestion\n';
    const listToExport = (isApiEnabled() && apiCustomers !== null) ? apiCustomers : filteredCustomers;
    listToExport.forEach(c => {
      const isManaged = (c as any).managementStatus === 'gestionado' || managedCustomerIds.has(c.id);
      csv += `"${c.documentNumber}","${c.fullName}","${c.phone}","${c.city}","${c.address}","${c.portfolioName}","${c.assignedAdvisorName}",${c.totalDebt},"${isManaged ? 'Gestionado' : 'Sin Gestion'}"\n`;
    });
    downloadCSV(`clientes_${managementFilter}_${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isAsesor ? 'Mis clientes' : 'Clientes'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? 'Cartera asignada y estado de gestión'
              : 'Directorio de deudores y estado de gestión'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          className="text-xs self-start sm:self-auto gap-2"
        >
          <Download className="w-3.5 h-3.5" />
          Exportar Lista ({activeTotalCount})
        </Button>
      </div>

      {/* Filter Bar */}
      <FilterBar />

      {/* Active Advisor Filter Pill (si viene de Monitor) */}
      {advisorParam && !isAsesor && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
          <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="font-medium">
            Filtrando cartera del asesor:{' '}
            <strong>
              {storage.getAdvisors().find(a => a.id === advisorParam)?.name || advisorParam}
            </strong>
          </span>
          <button
            onClick={() => {
              const newParams = new URLSearchParams(searchParams);
              newParams.delete('advisorId');
              setSearchParams(newParams);
            }}
            className="ml-auto p-1 hover:bg-blue-100 rounded text-blue-600 transition-colors"
            title="Quitar filtro de asesor"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Management Status Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => {
            setManagementFilter('todos');
            setCurrentPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            managementFilter === 'todos'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Todos los Clientes
        </button>

        <button
          onClick={() => {
            setManagementFilter('sin_gestion');
            setCurrentPage(1);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            managementFilter === 'sin_gestion'
              ? 'bg-red-600 text-white'
              : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
          }`}
        >
          <UserX className="w-3.5 h-3.5" />
          Sin Gestión
        </button>

        <button
          onClick={() => {
            setManagementFilter('gestionado');
            setCurrentPage(1);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            managementFilter === 'gestionado'
              ? 'bg-emerald-600 text-white'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Gestionados
        </button>
      </div>

      {/* Main Table Card */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Listado de Deudores</CardTitle>
              <CardDescription>
                Mostrando {activeCustomers.length} de {activeTotalCount} clientes
                {managementFilter === 'sin_gestion' && ' pendientes de gestión'}
                {managementFilter === 'gestionado' && ' con al menos una gestión'}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-full sm:w-64">
                <Input
                  placeholder="Buscar por DNI, nombre, teléfono o ciudad..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  leftIcon={<Search className="w-4 h-4" />}
                  className="py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {activeCustomers.length === 0 ? (
            <EmptyState
              title="No se encontraron clientes"
              description="No hay clientes que coincidan con los filtros y término de búsqueda."
              actionLabel="Ver Todos los Clientes"
              onAction={() => {
                setSearchTerm('');
                setManagementFilter('todos');
                setCurrentPage(1);
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">DNI / Documento</th>
                    <th className="py-3 px-4">Nombre Completo</th>
                    <th className="py-3 px-4">Teléfono / Ciudad</th>
                    <th className="py-3 px-4">Cartera</th>
                    <th className="py-3 px-4">Asesor Asignado</th>
                    <th className="py-3 px-4 text-right">Deuda Total</th>
                    <th className="py-3 px-4 text-center">Estado de Gestión</th>
                    <th className="py-3 px-4 text-center">Ficha 360°</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeCustomers.map(customer => {
                    const isManaged = (customer as any).managementStatus === 'gestionado' || managedCustomerIds.has(customer.id);

                    return (
                      <tr
                        key={customer.id}
                        onClick={() => navigate(`/clientes/${customer.id}`)}
                        className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          {customer.documentNumber}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-900 block">{customer.fullName}</span>
                          <span className="text-[10px] text-slate-400">{customer.address}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          <span className="font-mono block font-medium">{customer.phone}</span>
                          <span className="text-[10px] text-slate-400">{customer.city}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <span className="text-[11px] font-medium block truncate max-w-[130px]">
                            {customer.portfolioName.split('—')[0]}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-800 font-medium">
                          {customer.assignedAdvisorName}
                        </td>
                        <td className="py-3 px-4 text-right font-bold font-mono text-slate-900">
                          {formatPEN(customer.totalDebt)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isManaged ? (
                            <Badge variant="success" size="sm">
                              Gestionado
                            </Badge>
                          ) : (
                            <Badge variant="danger" size="sm">
                              Sin Gestión
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-blue-600 hover:text-blue-800 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/clientes/${customer.id}`);
                            }}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {activeTotalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Página {currentPage} de {activeTotalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1 h-7 w-7"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(activeTotalPages, p + 1))}
                  disabled={currentPage === activeTotalPages}
                  className="p-1 h-7 w-7"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
