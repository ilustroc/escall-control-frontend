import { apiDownloadBlob, apiFetch } from './apiConfig';
import type { DocumentTemplateRecord, GeneratedDocumentRecord } from '../types/domain';

export const DOCUMENT_ENDPOINTS = [
  { method: 'GET', path: '/api/admin/templates', description: 'Listar plantillas Word' },
  { method: 'POST', path: '/api/admin/templates', description: 'Cargar plantilla DOCX' },
  { method: 'POST', path: '/api/admin/templates/{id}', description: 'Actualizar DOCX y versión' },
  { method: 'POST', path: '/api/documents/generate', description: 'Generar DOCX o PDF' },
  { method: 'GET', path: '/api/documents/{id}/download', description: 'Descarga autenticada' },
] as const;

export const documentService = {
  async saveTemplate(input: {
    id?: string;
    code: string;
    name: string;
    description: string;
    documentType: string;
    file?: File;
  }): Promise<DocumentTemplateRecord> {
    const form = new FormData();
    if (!input.id) form.append('code', input.code);
    form.append('name', input.name);
    form.append('description', input.description);
    form.append('documentType', input.documentType);
    if (input.file) form.append('file', input.file);
    if (input.id) form.append('_method', 'PUT');
    const endpoint = input.id
      ? `/api/admin/templates/${encodeURIComponent(input.id)}`
      : '/api/admin/templates';
    const response = await apiFetch<{ data: DocumentTemplateRecord }>(endpoint, {
      method: 'POST', body: form, timeoutMs: 60000,
    });
    return response.data;
  },

  async generate(templateId: string, format: 'DOCX' | 'PDF', clientId?: string, synthetic = false): Promise<GeneratedDocumentRecord> {
    const response = await apiFetch<{ data: GeneratedDocumentRecord }>('/api/documents/generate', {
      method: 'POST',
      body: JSON.stringify({ templateId: Number(templateId), clientId: synthetic ? undefined : Number(clientId), format, synthetic }),
      timeoutMs: 120000,
    });
    return response.data;
  },

  download(documentId: string, format?: 'DOCX' | 'PDF'): Promise<Blob> {
    const suffix = format ? `?format=${format.toLowerCase()}` : '';
    return apiDownloadBlob(`/api/documents/${encodeURIComponent(documentId)}/download${suffix}`);
  },

  downloadTemplate(templateId: string): Promise<Blob> {
    return apiDownloadBlob(`/api/admin/templates/${encodeURIComponent(templateId)}/download`);
  },
};
