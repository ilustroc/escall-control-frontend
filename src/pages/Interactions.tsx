import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFilters } from '../context/FilterContext';
import { storage } from '../services/storage';
import { Interaction } from '../types';
import { FilterBar } from '../components/ui/FilterBar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import {
  PhoneCall,
  Search,
  ExternalLink,
  Clock,
  Download,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { downloadCSV } from '../services/importer';

export const Interactions: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { filters } = useFilters();

  const paramAdvisorId = searchParams.get('advisorId');
  const [searchTerm, setSearchTerm] = useState('');
  const [contactTypeFilter, setContactTypeFilter] = useState<string>('todos');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const interactions = storage.getInteractions();

  // Filtrado
  const filteredInteractions = useMemo(() => {
    return interactions.filter(item => {
      // Filtros globales
      if (filters.period !== 'todos' && item.period !== filters.period) return false;
      if (filters.portfolioId !== 'todos' && item.portfolioId !== filters.portfolioId) return false;
      if (filters.advisorId !== 'todos' && item.advisorId !== filters.advisorId) return false;
      if (paramAdvisorId && item.advisorId !== paramAdvisorId) return false;

      // Filtro local tipo contacto
      if (contactTypeFilter !== 'todos' && item.contactType !== contactTypeFilter) return false;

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
  }, [interactions, filters, paramAdvisorId, contactTypeFilter, searchTerm]);

  // Paginación
  const totalPages = Math.ceil(filteredInteractions.length / pageSize) || 1;
  const paginatedInteractions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInteractions.slice(start, start + pageSize);
  }, [filteredInteractions, currentPage, pageSize]);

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
            Bitácora de Gestiones de Cobranza
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registro cronológico de contactos telefónicos, mensajes y tipificaciones operativas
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
          {paginatedInteractions.length === 0 ? (
            <EmptyState
              title="No se encontraron gestiones"
              description="No hay gestiones que coincidan con los filtros aplicados o término de búsqueda."
              actionLabel="Limpiar Criterios"
              onAction={() => {
                setSearchTerm('');
                setContactTypeFilter('todos');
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
                    <th className="py-3 px-4">Asesor</th>
                    <th className="py-3 px-4 text-center">Tipo Contacto</th>
                    <th className="py-3 px-4">Tipificación</th>
                    <th className="py-3 px-4">Canal / Duración</th>
                    <th className="py-3 px-4">Observaciones</th>
                    <th className="py-3 px-4 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedInteractions.map(item => (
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
                        <span className="block font-medium">{item.advisorName}</span>
                        <span className="text-[10px] text-slate-400">{item.portfolioName.split('—')[0]}</span>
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
          {filteredInteractions.length > pageSize && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div>
                Mostrando {(currentPage - 1) * pageSize + 1} a {Math.min(currentPage * pageSize, filteredInteractions.length)} de {filteredInteractions.length} gestiones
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
