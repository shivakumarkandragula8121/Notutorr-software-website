import { ADMIN_TOKEN_KEY, apiClient, getApiBase } from './apiClient';
import {
  ExamResultStatus,
  TopperCandidate,
  TopperExamYear,
  ToppersAdminPayload,
  ToppersPublicPayload,
  ToppersSearchResult,
  UpscDocumentType,
  UpscResultDocument,
} from '../types/toppers';

const API_BASE = getApiBase();

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function getAuthTokenHeader(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

class ToppersService {
  async fetchPublishedToppers(): Promise<ToppersPublicPayload> {
    return apiClient.get<ToppersPublicPayload>('/toppers');
  }

  async searchToppers(query: string): Promise<ToppersSearchResult> {
    return apiClient.get<ToppersSearchResult>('/toppers/search', {
      params: { q: query },
    });
  }

  async fetchAdminToppers(): Promise<ToppersAdminPayload> {
    return apiClient.get<ToppersAdminPayload>('/toppers/admin');
  }

  async seedDefaultYears(startYear = 2015, endYear = 2026, isPublished = true): Promise<{ success: boolean; created: number[] }> {
    return apiClient.post('/toppers/admin/seed-years', { startYear, endYear, isPublished });
  }

  async createYear(yearData: {
    year: number;
    title?: string;
    resultStatus?: ExamResultStatus;
    isDefault?: boolean;
    isPublished?: boolean;
    rankersPdfUrl?: string;
    rankersPdfTitle?: string;
  }): Promise<{ success: boolean; id: string; yearRecord: TopperExamYear }> {
    return apiClient.post('/toppers/years', yearData);
  }

  async updateYear(
    id: string,
    payload: Partial<Pick<TopperExamYear, 'title' | 'resultStatus' | 'isDefault' | 'isPublished' | 'rankersPdfUrl' | 'rankersPdfTitle'>>,
  ): Promise<{ success: boolean; yearRecord: TopperExamYear }> {
    return apiClient.put(`/toppers/years/${encodeURIComponent(id)}`, payload);
  }

  async deleteYear(id: string): Promise<{ success: boolean }> {
    return apiClient.delete(`/toppers/years/${encodeURIComponent(id)}`);
  }

  async saveCandidate(
    candidate: Partial<TopperCandidate> & { id?: string },
  ): Promise<{ success: boolean; id?: string }> {
    if (candidate.id) {
      return apiClient.put(`/toppers/candidates/${encodeURIComponent(candidate.id)}`, candidate);
    }
    return apiClient.post('/toppers/candidates', candidate);
  }

  async deleteCandidate(id: string): Promise<{ success: boolean }> {
    return apiClient.delete(`/toppers/candidates/${encodeURIComponent(id)}`);
  }

  async uploadPhoto(
    file: File,
    replaceStorageKey?: string,
    replaceStorageProvider?: string,
  ): Promise<{
    url: string;
    storageKey: string;
    storageProvider: 'supabase' | 'local';
    fileSizeBytes: number;
    fileSize: string;
  }> {
    const base64Data = await readFileAsBase64(file);
    return apiClient.post('/toppers/upload', {
      fileName: file.name,
      base64Data,
      kind: 'photo',
      replaceStorageKey,
      replaceStorageProvider,
    });
  }

  uploadResultDocumentBinary(options: {
    examYearId: string;
    documentType: UpscDocumentType;
    documentTitle?: string;
    file: File;
    isPublished?: boolean;
    onProgress?: (percent: number) => void;
  }): Promise<{ success: boolean; document: UpscResultDocument }> {
    return new Promise((resolve, reject) => {
      const params = new URLSearchParams({
        examYearId: options.examYearId,
        documentType: options.documentType,
        documentTitle: options.documentTitle || '',
        fileName: options.file.name,
        isPublished: String(options.isPublished !== false),
      });
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/toppers/documents/upload-binary?${params.toString()}`, true);
      xhr.withCredentials = true;

      const authHeaders = getAuthTokenHeader();
      if (authHeaders.Authorization) {
        xhr.setRequestHeader('Authorization', authHeaders.Authorization);
      }
      xhr.setRequestHeader('Content-Type', 'application/pdf');
      xhr.setRequestHeader('X-File-Name', encodeURIComponent(options.file.name));

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && options.onProgress) {
          options.onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
        }
      };

      xhr.onload = () => {
        try {
          const parsed = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          if (xhr.status >= 200 && xhr.status < 300) {
            options.onProgress?.(100);
            resolve(parsed);
          } else {
            reject(new Error(parsed.error || parsed.message || `Upload failed (${xhr.status})`));
          }
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error during PDF upload'));
      xhr.send(options.file);
    });
  }

  async updateResultDocument(
    docId: string,
    payload: { documentTitle?: string; isPublished?: boolean },
  ): Promise<{ success: boolean; document: UpscResultDocument }> {
    return apiClient.put(`/toppers/documents/${encodeURIComponent(docId)}`, payload);
  }

  async deleteResultDocument(docId: string): Promise<{ success: boolean }> {
    return apiClient.delete(`/toppers/documents/${encodeURIComponent(docId)}`);
  }

  getDocumentStreamUrl(docId: string, includeAdminPreview = false): string {
    const base = `${API_BASE}/toppers/documents/${encodeURIComponent(docId)}/stream`;
    if (includeAdminPreview && typeof window !== 'undefined') {
      const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      if (token) return `${base}?adminToken=${encodeURIComponent(token)}`;
    }
    return base;
  }

  getDocumentDownloadUrl(docId: string, includeAdminPreview = false): string {
    const base = `${API_BASE}/toppers/documents/${encodeURIComponent(docId)}/download`;
    if (includeAdminPreview && typeof window !== 'undefined') {
      const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      if (token) return `${base}?adminToken=${encodeURIComponent(token)}`;
    }
    return base;
  }

  async triggerDocumentDownload(doc: UpscResultDocument, includeAdminPreview = false): Promise<void> {
    const url = this.getDocumentDownloadUrl(doc.id, includeAdminPreview);
    const resp = await fetch(url, { credentials: 'include' });
    if (!resp.ok) {
      throw new Error('Document download unavailable');
    }
    const blob = await resp.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = doc.originalFilename || `${doc.documentTitle || doc.documentType}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
}

export const toppersService = new ToppersService();
