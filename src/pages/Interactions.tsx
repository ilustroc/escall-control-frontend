import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { isApiEnabled, interactionsApi } from '../services/api';
import { Interaction } from '../types';
import { FilterBar } from '../components/ui/FilterBar';
import { KpiCard } from '../components/ui/KpiCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPercent } from '../services/metrics';
import {
  PhoneCall,
  Search,
  ExternalLink,
  Clock,
  Download,
  ChevronLeft,
  ChevronRight,
  Activity,
  Target,
  UserCheck,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

export const Interactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { filters } = useFilters();
  const { role, currentUser } = useAuth();
  const isAsesor = role === 'asesor';

  const paramAdvisorId = searchParams.get('advisorId');
  const [searchTerm, setSearchTerm] = useState('');
  const [contactTypeFilter, setContactTypeFilter] = useState<string>('todos');
  const [dateFilter, setDateFilter] = useState<string>('todos');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const [apiInteractions, setApiInteractions] = useState<Interaction[] | null>(null);
  const [apiTotal, setApiTotal] = useState<number>(0);
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(false);

  useEffect(() => {
    if (!isApiEnabled()) return;

    setIsLoadingApi(true);
    interactionsApi.getInteractions({
      search: searchTerm,
      portfolio_id: filters.portfolioId !== 'todos' ? filters.portfolioId : undefined,
      advisor_id: isAsesor ? currentUser?.advisorId : (filters.advisorId !== 'todos' ? filters.advisorId : undefined),
      contact_type: contactTypeFilter !== 'todos' ? contactTypeFilter : undefined,
      page: currentPage,
      per_page: pageSize,
    }).then(res => {
      setApiInteractions(res.data);
      setApiTotal(res.meta?.total ?? res.data.length);
      setIsLoadingApi(false);
    }).catch(() => {
      setIsLoadingApi(false);
    });
  }, [searchTerm, filters.portfolioId, filters.advisorId, contactTypeFilter, currentPage, isAsesor, currentUser?.advisorId]);

  const interactions = storage.getInteractions();

  // Gestiones base del asesor (para indicadores de productividad individual)
  const advisorBaseInteractions = useMemo(() => {
    if (!isAsesor) return [];
    const myAdvisorId = currentUser?.advisorId || 'adv-01';
    return interactions.filter(i => {
      if (filters.period !== 'todos' && i.period !== filters.period) return false;
      return i.advisorId === myAdvisorId;
    });
  }, [interactions, isAsesor, currentUser?.advisorId, filters.period]);

  // Indicadores de productividad individual del asesor
  const individualKpis = useMemo(() => {
    if (!isAsesor) return null;
    const total = advisorBaseInteractions.length;
    let cd = 0;
    let ci = 0;
    let nc = 0;
    advisorBaseInteractions.forEach(i => {
      if (i.contactType === 'CD') cd++;
      else if (i.contactType === 'CI') ci++;
      else if (i.contactType === 'NC') nc++;
    });
    const contactability = total > 0 ? Number((((cd + ci) / total) * 100).toFixed(1)) : 0;
    return {
      total,
      cd,
      ci,
      nc,
      cdPercent: total > 0 ? ((cd / total) * 100).toFixed(1) : '0.0',
      contactability,
    };
  }, [isAsesor, advisorBaseInteractions]);

  // Filtrado de la tabla con aislamiento estricto
  const filteredInteractions = useMemo(() => {
    return interactions.filter(item => {
      // Regla de aislamiento para Asesor: únicamente sus propias gestiones
      if (isAsesor) {
        const myAdvisorId = currentUser?.advisorId || 'adv-01';
        if (item.advisorId !== myAdvisorId) return false;
      } else {
        if (filters.advisorId !== 'todos' && item.advisorId !== filters.advisorId) return false;
        if (paramAdvisorId && item.advisorId !== paramAdvisorId) return false;
      }

      // Filtros globales
      if (filters.period !== 'todos' && item.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && item.portfolioId !== filters.portfolioId) return false;

      // Filtro local tipo contacto
      if (contactTypeFilter !== 'todos' && item.contactType !== contactTypeFilter) return false;

      // Filtro local de fecha
      if (dateFilter !== 'todos' && !item.dateTime.startsWith(dateFilter)) return false;

      // Buscador
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        return (
          item.customerName.toLowerCase().includes(term) ||
          item.customerDoc.includes(term) ||
          item.advisorName.toLowerCase().includes(term) ||
          item.typification.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [interactions, filters, isAsesor, currentUser?.advisorId, paramAdvisorId, contactTypeFilter, dateFilter, searchTerm]);

  // Paginación
  const totalPages = Math.ceil(filteredInteractions.length / pageSize) || 1;
  const paginatedInteractions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInteractions.slice(start, start + pageSize);
  }, [filteredInteractions, currentPage, pageSize]);

  const activeInteractions = (isApiEnabled() && apiInteractions !== null) ? apiInteractions : paginatedInteractions;
  const activeTotalCount = (isApiEnabled() && apiInteractions !== null) ? apiTotal : filteredInteractions.length;
  const activeTotalPages = (isApiEnabled() && apiInteractions !== null) ? (Math.ceil(apiTotal / pageSize) || 1) : totalPages;

  const handleExportCSV = () => {
    let csv = 'id_gestion,dni_cliente,cliente_nombre,asesor,cartera,fecha_hora,tipo_contacto,tipificacion,canal,duracion_seg,notas\n';
    filteredInteractions.forEach(i => {
      csv += `"${i.id}","${i.customerDoc}","${i.customerName}","${i.advisorName}","${i.portfolioName}","${i.dateTime}","${i.contactType}","${i.typification}","${i.channel}",${i.durationSeconds},"${i.notes.replace(/"/g, '""')}"\n`;
    });
    downloadCSV(`gestiones_filtradas_${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isAsesor ? 'Mis gestiones' : 'Gestiones'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAsesor
              ? 'Historial de llamadas y tipificaciones'
              : 'Registro cronológico de contactos y tipificaciones'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          leftIcon={<Download className="w-4 h-4" />}
        >
          Exportar CSV
        </Button>
      </div>

      {/* Indicadores de Productividad Individual (Solo para Asesor) */}
      {isAsesor && individualKpis && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Gestiones Realizadas"
            value={individualKpis.total.toString()}
            subtitle="Comunicaciones registradas en el periodo"
            icon={<Activity className="w-5 h-5" />}
            accentColor="blue"
          />
          <KpiCard
            title="Contactos Directos (CD)"
            value={individualKpis.cd.toString()}
            subtitle={`${individualKpis.cdPercent}% de efectividad titular`}
            icon={<PhoneCall className="w-5 h-5" />}
            accentColor="emerald"
          />
          <KpiCard
            title="Contactos Indirectos (CI)"
            value={individualKpis.ci.toString()}
            subtitle="Recados con terceros y cónyuges"
            icon={<UserCheck className="w-5 h-5" />}
            accentColor="amber"
          />
          <KpiCard
            title="Contactabilidad Individual"
            value={formatPercent(individualKpis.contactability)}
            subtitle="Meta esperada: 35.0%"
            icon={<Target className="w-5 h-5" />}
            badge={{
              text: individualKpis.contactability >= 35 ? 'En Meta' : 'Bajo Meta',
              variant: individualKpis.contactability >= 35 ? 'success' : 'warning',
            }}
            accentColor={individualKpis.contactability >= 35 ? 'emerald' : 'amber'}
          />
        </div>
      )}

      {/* Filter Bar */}
      <FilterBar />

      {/* Search and Secondary Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
            <div>
              <CardTitle>Historial de Gestiones ({filteredInteractions.length} registros)</CardTitle>
              <CardDescription>
                Página {currentPage} de {totalPages}
              </CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              {/* Filtro por fecha */}
              <div className="w-full sm:w-44">
                <Select
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="py-1.5 text-xs"
                >
                  <option value="todos">Todas las fechas</option>
                  <option value="2026-11-02">02/11/2026 (Hoy)</option>
                  <option value="2026-11-01">01/11/2026 (Ayer)</option>
                </Select>
              </div>

              {/* Filtro por resultado de contacto */}
              <div className="w-full sm:w-48">
                <Select
                  value={contactTypeFilter}
                  onChange={(e) => {
                    setContactTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="py-1.5 text-xs"
                >
                  <option value="todos">Todos los Contactos</option>
                  <option value="CD">Solo CD (Contacto Directo)</option>
                  <option value="CI">Solo CI (Contacto Indirecto)</option>
                  <option value="NC">Solo NC (No Contacto)</option>
                </Select>
              </div>

              <div className="w-full sm:w-64">
                <Input
                  placeholder="Buscar por DNI, cliente o tipificación..."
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
          {activeInteractions.length === 0 ? (
            <EmptyState
              title="No se encontraron gestiones"
              description="No hay gestiones que coincidan con los filtros aplicados o término de búsqueda."
              actionLabel="Limpiar Criterios"
              onAction={() => {
                setSearchTerm('');
                setContactTypeFilter('todos');
                setDateFilter('todos');
                setCurrentPage(1);
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Fecha y Hora</th>
                    <th className="py-3 px-4">Cliente / DNI</th>
                    <th className="py-3 px-4">{isAsesor ? 'Cartera' : 'Asesor'}</th>
                    <th className="py-3 px-4 text-center">Tipo Contacto</th>
                    <th className="py-3 px-4">Tipificación</th>
                    <th className="py-3 px-4">Canal / Duración</th>
                    <th className="py-3 px-4">Observaciones</th>
                    <th className="py-3 px-4 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeInteractions.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.dateTime.replace('T', ' ').slice(0, 16)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block">{item.customerName}</span>
                        <span className="text-[10px] font-mono text-slate-500">DNI: {item.customerDoc}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {isAsesor ? (
                          <span className="block font-medium">{item.portfolioName.split(/[-—]/)[0].trim()}</span>
                        ) : (
                          <>
                            <span className="block font-medium">{item.advisorName}</span>
                            <span className="text-[10px] text-slate-400">{item.portfolioName.split(/[-—]/)[0].trim()}</span>
                          </>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.contactType === 'CD' ? (
                          <Badge variant="default" size="sm">CD (Directo)</Badge>
                        ) : item.contactType === 'CI' ? (
                          <Badge variant="warning" size="sm">CI (Indirecto)</Badge>
                        ) : (
                          <Badge variant="neutral" size="sm">NC (No Contacto)</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {item.typification}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <span className="block">{item.channel}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{item.durationSeconds} seg.</span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-xs truncate" title={item.notes}>
                        {item.notes}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/clientes/${item.customerId}`)}
                          className="text-xs text-blue-600 hover:text-blue-800"
                          title="Abrir ficha 360° del cliente"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination controls */}
          {activeTotalCount > pageSize && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div>
                Mostrando {(currentPage - 1) * pageSize + 1} a {Math.min(currentPage * pageSize, activeTotalCount)} de {activeTotalCount} gestiones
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
                  {currentPage} / {activeTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === activeTotalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, activeTotalPages))}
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
