import { apiFetch, isDemoMode } from './apiConfig';
import type { DocumentTemplateRecord, GeneratedDocumentRecord } from '../types/domain';

/**
 * DocumentService — Arquitectura REST para Gestión Documental (PHPWord + iLovePDF API).
 *
 * En producción (backend Laravel):
 * 1. PHPWord procesa la plantilla .docx y reemplaza variables autorizadas.
 * 2. Laravel envía el DOCX al servicio externo iLovePDF API (https://developer.ilovepdf.com/)
 *    usando credenciales privadas del servidor (NUNCA expuestas en React/VITE_).
 * 3. Laravel descarga el PDF resultante y registra el historial documental.
 *
 * En este prototipo local (sin credenciales ni backend):
 * - El adaptador iLovePDF permanece preparado en estado "Pendiente de configuración".
 * - Se ofrece un motor local demostrativo (JSZip DOCX + jsPDF) claramente diferenciado.
 */
export const DOCUMENT_ENDPOINTS = [
  { method: 'GET', path: '/api/admin/templates', description: 'Listar plantillas Word' },
  { method: 'POST', path: '/api/admin/templates', description: 'Registrar nueva plantilla .docx' },
  { method: 'PUT', path: '/api/admin/templates/{id}', description: 'Actualizar metadatos o versión' },
  { method: 'GET', path: '/api/admin/templates/{id}/versions', description: 'Consultar historial de versiones' },
  { method: 'POST', path: '/api/documents/preview', description: 'Vista previa de variables reemplazadas' },
  { method: 'POST', path: '/api/documents/generate', description: 'Generar Word / convertir PDF vía iLovePDF' },
  { method: 'GET', path: '/api/documents', description: 'Historial documental generado' },
  { method: 'GET', path: '/api/documents/{id}/download', description: 'Descargar archivo generado' },
  { method: 'GET', path: '/api/documents/{id}/status', description: 'Consultar estado de conversión' },
] as const;

export const documentService = {
  isILovePdfAvailable(): boolean {
    // Las credenciales de iLovePDF deben residir exclusivamente en el backend Laravel.
    return !isDemoMode();
  },

  async listTemplates(demoItems: DocumentTemplateRecord[]): Promise<DocumentTemplateRecord[]> {
    if (!isDemoMode()) {
      return apiFetch<DocumentTemplateRecord[]>('/api/admin/templates');
    }
    return demoItems;
  },

  async listDocuments(demoItems: GeneratedDocumentRecord[]): Promise<GeneratedDocumentRecord[]> {
    if (!isDemoMode()) {
      return apiFetch<GeneratedDocumentRecord[]>('/api/documents');
    }
    return demoItems;
  },

  async requestILovePdfConversion(documentId: string): Promise<{ ok: boolean; message: string }> {
    if (!isDemoMode()) {
      return apiFetch(`/api/documents/generate`, {
        method: 'POST',
        body: JSON.stringify({ documentId, engine: 'ilovepdf' }),
      });
    }
    return {
      ok: false,
      message:
        'iLovePDF API se encuentra en estado "Pendiente de configuración" (requiere backend Laravel y credenciales seguras en servidor). Utilice el motor local demostrativo (jsPDF) para descargar un PDF real con datos ficticios.',
    };
  },
};
