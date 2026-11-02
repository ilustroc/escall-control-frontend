import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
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

  // Si cambia el URL param, sincronizar
  useEffect(() => {
    if (filterParam === 'sin_gestion') {
      setManagementFilter('sin_gestion');
    }
  }, [filterParam]);

  const customers = storage.getCustomers();
  const interactions = storage.getInteractions();

  // Calcular cuáles clientes tienen al menos 1 gestión en el periodo actual
  const managedCustomerIds = useMemo(() => {
    const ids = new Set<string>();
    interactions.forEach(i => {
      if (filters.period === 'todos' || i.period === filters.period) {
        ids.add(i.customerId);
      }
    });
    return ids;
  }, [interactions, filters.period]);

  // Filtrado principal con aislamiento estricto para Asesor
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

  // Paginación
  const totalPages = Math.ceil(filteredCustomers.length / pageSize) || 1;
  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, currentPage, pageSize]);

  const handleExportCSV = () => {
    let csv = 'dni,nombre_completo,telefono,ciudad,direccion,cartera,asesor_asignado,deuda_total_pen,estado_gestion\n';
    filteredCustomers.forEach(c => {
      const isManaged = managedCustomerIds.has(c.id);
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
            {isAsesor ? 'Mis Clientes Asignados' : 'Directorio de Clientes de Cobranza'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? 'Listado de deudores asignados a tu cartera, búsqueda por DNI/nombre y estado de atención'
              : 'Buscador consolidado, asignaciones vigentes y trazabilidad de contacto'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          leftIcon={<Download className="w-4 h-4" />}
        >
          Exportar Lista (CSV)
        </Button>
      </div>

      {/* Flujo A Alert: banner si viene filtrado por Sin Gestión */}
      {managementFilter === 'sin_gestion' && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-900 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <UserX className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <span className="font-bold text-rose-950 block">
                Filtro Activo de Flujo A: Clientes Asignados Sin Gestión
              </span>
              <span>
                Mostrando {filteredCustomers.length} clientes que no registran ningún intento de contacto en el periodo {filters.period}.
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setManagementFilter('todos');
              searchParams.delete('filter');
              setSearchParams(searchParams);
            }}
            className="p-1 rounded-md text-rose-600 hover:bg-rose-100 flex items-center gap-1 font-semibold text-xs"
          >
            <X className="w-4 h-4" />
            <span>Quitar filtro</span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <FilterBar />

      {/* Search and Secondary Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
            <div>
              <CardTitle>Cartera de Deudores ({filteredCustomers.length} clientes)</CardTitle>
              <CardDescription>
                Página {currentPage} de {totalPages}
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <div className="w-full sm:w-52">
                <Select
                  value={managementFilter}
                  onChange={(e) => {
                    setManagementFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="py-1.5 text-xs font-medium"
                >
                  <option value="todos">Todos los Clientes</option>
                  <option value="sin_gestion">Sin Gestión (Desatendidos)</option>
                  <option value="gestionado">Gestionados con Contacto</option>
                </Select>
              </div>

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
          {paginatedCustomers.length === 0 ? (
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
                  {paginatedCustomers.map(customer => {
                    const isManaged = managedCustomerIds.has(customer.id);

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
          {filteredCustomers.length > pageSize && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div>
                Mostrando {(currentPage - 1) * pageSize + 1} a {Math.min(currentPage * pageSize, filteredCustomers.length)} de {filteredCustomers.length} clientes
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
                >
                  Anterior
                </Button>
                <span className="font-semibold px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
