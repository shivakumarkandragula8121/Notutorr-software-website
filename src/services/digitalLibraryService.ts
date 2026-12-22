import { ADMIN_TOKEN_KEY, apiClient, getApiBase, STUDENT_TOKEN_KEY } from './apiClient';
import {
  DigitalLibrarySettings,
  LibraryBook,
  LibraryCategory,
  LibraryFolder,
  LibraryOverviewResponse,
  LibraryShelf,
  LibraryShelfDrillResponse,
  LibraryTagItem,
} from '../types/downloads';

export const DIGITAL_LIBRARY_UPDATED_EVENT = 'notutorr:digital_library_updated';

const API_BASE = getApiBase();

function broadcastLibraryUpdate() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(DIGITAL_LIBRARY_UPDATED_EVENT));
  try {
    const ch = new BroadcastChannel('notutorr_admin_sync_channel');
    ch.postMessage({ type: 'digital_library_updated' });
    ch.close();
  } catch {
    // ignore BroadcastChannel unsupported
  }
}

export interface UploadBinaryResult {
  success: boolean;
  storageProvider: 'supabase' | 'local';
  filePath: string;
  coverUrl?: string;
  originalFilename: string;
  fileSizeBytes: number;
  fileSize: string;
  fileType: string;
  extractedMeta?: {
    title: string;
    year: number | null;
    month: number | null;
    language: string;
  } | null;
}

class DigitalLibraryService {
  // =========================================================================
  // STUDENT ENDPOINTS
  // =========================================================================

  async getOverview(): Promise<LibraryOverviewResponse> {
    return apiClient.get<LibraryOverviewResponse>('/downloads/library/overview');
  }

  async getShelfDrilldown(
    shelfId: string,
    opts?: { categoryId?: string | null; folderId?: string | null }
  ): Promise<LibraryShelfDrillResponse> {
    return apiClient.get<LibraryShelfDrillResponse>(
      `/downloads/library/shelf/${encodeURIComponent(shelfId)}`,
      {
        params: {
          ...(opts?.categoryId ? { categoryId: opts.categoryId } : {}),
          ...(opts?.folderId ? { folderId: opts.folderId } : {}),
        },
      }
    );
  }

  async searchBooks(params: {
    q?: string;
    shelfId?: string;
    subject?: string;
    year?: number | string;
    month?: number | string;
    language?: string;
    access?: string;
    fileType?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    success: boolean;
    books: LibraryBook[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    return apiClient.get('/downloads/library/search', { params });
  }

  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (typeof window !== 'undefined') {
      const adminToken = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      const stuToken = window.localStorage.getItem(STUDENT_TOKEN_KEY);
      const token = stuToken || adminToken;
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }

  getBookStreamUrl(bookId: string, trackView = false): string {
    const stuToken =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(STUDENT_TOKEN_KEY) || window.localStorage.getItem(ADMIN_TOKEN_KEY)
        : null;
    const qs = new URLSearchParams();
    if (trackView) qs.set('trackView', '1');
    if (stuToken) qs.set('token', stuToken);
    return `${API_BASE}/downloads/library/books/${encodeURIComponent(bookId)}/stream?${qs.toString()}`;
  }

  async downloadBook(book: LibraryBook): Promise<{ ok: boolean; error?: string }> {
    try {
      const resp = await fetch(
        `${API_BASE}/downloads/library/books/${encodeURIComponent(book.id)}/download`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
          credentials: 'include',
        }
      );
      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        return { ok: false, error: errJson?.message || `Download blocked (${resp.status}).` };
      }
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = book.originalFilename || `${book.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      broadcastLibraryUpdate();
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Unable to download file.' };
    }
  }

  async saveReadingProgress(bookId: string, lastPage: number, totalPages: number): Promise<void> {
    try {
      await apiClient.post(`/downloads/library/books/${encodeURIComponent(bookId)}/progress`, {
        lastPage,
        totalPages,
      });
    } catch {
      // silent progress sync
    }
  }

  // =========================================================================
  // ADMIN PANEL ENDPOINTS
  // =========================================================================

  async getAdminDashboard(): Promise<any> {
    return apiClient.get('/downloads/library/admin/dashboard');
  }

  async getAdminTree(): Promise<{
    success: boolean;
    shelves: LibraryShelf[];
    categories: LibraryCategory[];
    folders: LibraryFolder[];
    books: LibraryBook[];
    tags: LibraryTagItem[];
    settings: DigitalLibrarySettings;
  }> {
    return apiClient.get('/downloads/library/admin/tree');
  }

  async saveShelf(payload: Partial<LibraryShelf> & { name: string }): Promise<LibraryShelf> {
    const res = await apiClient.post<{ success: boolean; shelf: LibraryShelf }>(
      '/downloads/library/admin/shelves',
      payload
    );
    broadcastLibraryUpdate();
    return res.shelf;
  }

  async reorderShelves(orderedIds: string[]): Promise<void> {
    await apiClient.put('/downloads/library/admin/shelves/reorder', { orderedIds });
    broadcastLibraryUpdate();
  }

  async deleteShelf(id: string): Promise<void> {
    await apiClient.delete(`/downloads/library/admin/shelves/${encodeURIComponent(id)}`);
    broadcastLibraryUpdate();
  }

  async saveCategory(payload: Partial<LibraryCategory> & { shelfId: string; name: string }): Promise<LibraryCategory> {
    const res = await apiClient.post<{ success: boolean; category: LibraryCategory }>(
      '/downloads/library/admin/categories',
      payload
    );
    broadcastLibraryUpdate();
    return res.category;
  }

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/downloads/library/admin/categories/${encodeURIComponent(id)}`);
    broadcastLibraryUpdate();
  }

  async saveFolder(payload: Partial<LibraryFolder> & { shelfId: string; name: string }): Promise<LibraryFolder> {
    const res = await apiClient.post<{ success: boolean; folder: LibraryFolder }>(
      '/downloads/library/admin/folders',
      payload
    );
    broadcastLibraryUpdate();
    return res.folder;
  }

  async deleteFolder(id: string): Promise<void> {
    await apiClient.delete(`/downloads/library/admin/folders/${encodeURIComponent(id)}`);
    broadcastLibraryUpdate();
  }

  uploadBinaryFile(
    file: File,
    opts: { kind: 'pdf' | 'cover'; shelfSlug?: string; onProgress?: (pct: number) => void }
  ): Promise<UploadBinaryResult> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/downloads/library/admin/upload-binary`, true);
      xhr.withCredentials = true;
      const adminToken = typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
      if (adminToken) xhr.setRequestHeader('Authorization', `Bearer ${adminToken}`);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name));
      xhr.setRequestHeader('X-Upload-Kind', opts.kind);
      xhr.setRequestHeader('X-Shelf-Slug', opts.shelfSlug || 'general');

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && opts.onProgress) {
          opts.onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (xhr.status >= 200 && xhr.status < 300 && parsed.success) {
            resolve(parsed);
          } else {
            reject(new Error(parsed.message || `Upload failed (${xhr.status})`));
          }
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during file upload.'));
      xhr.send(file);
    });
  }

  async saveBook(payload: any): Promise<LibraryBook> {
    const res = payload.id
      ? await apiClient.put<{ success: boolean; book: LibraryBook }>(
          `/downloads/library/admin/books/${encodeURIComponent(payload.id)}`,
          payload
        )
      : await apiClient.post<{ success: boolean; book: LibraryBook }>('/downloads/library/admin/books', payload);
    broadcastLibraryUpdate();
    return res.book;
  }

  async saveBulkBooks(items: any[]): Promise<{ count: number; books: LibraryBook[] }> {
    const res = await apiClient.post<{ success: boolean; count: number; books: LibraryBook[] }>(
      '/downloads/library/admin/books/bulk',
      { items }
    );
    broadcastLibraryUpdate();
    return res;
  }

  async deleteBook(id: string): Promise<void> {
    await apiClient.delete(`/downloads/library/admin/books/${encodeURIComponent(id)}`);
    broadcastLibraryUpdate();
  }

  async saveTag(payload: { id?: string; name: string; kind: 'subject' | 'tag'; color: string }): Promise<LibraryTagItem> {
    const res = await apiClient.post<{ success: boolean; tag: LibraryTagItem }>(
      '/downloads/library/admin/tags',
      payload
    );
    broadcastLibraryUpdate();
    return res.tag;
  }

  async deleteTag(id: string): Promise<void> {
    await apiClient.delete(`/downloads/library/admin/tags/${encodeURIComponent(id)}`);
    broadcastLibraryUpdate();
  }

  async getRecycleBin(): Promise<any[]> {
    const res = await apiClient.get<{ success: boolean; items: any[] }>('/downloads/library/admin/recycle-bin');
    return res.items || [];
  }

  async restoreRecycleBinItem(entityType: string, id: string): Promise<void> {
    await apiClient.post('/downloads/library/admin/recycle-bin/restore', { entityType, id });
    broadcastLibraryUpdate();
  }

  async permanentDeleteRecycleBinItem(
    entityType: string,
    id: string,
    forceDeleteChildren = false
  ): Promise<void> {
    const qs = new URLSearchParams({
      entityType,
      id,
      confirm: 'true',
      ...(forceDeleteChildren ? { forceDeleteChildren: 'true' } : {}),
    });
    await apiClient.delete(`/downloads/library/admin/recycle-bin/permanent?${qs.toString()}`);
    broadcastLibraryUpdate();
  }

  async saveSettings(settings: Partial<DigitalLibrarySettings>): Promise<DigitalLibrarySettings> {
    const res = await apiClient.put<{ success: boolean; settings: DigitalLibrarySettings }>(
      '/downloads/library/admin/settings',
      settings
    );
    broadcastLibraryUpdate();
    return res.settings;
  }

  async seedSuggestedShelves(): Promise<number> {
    const res = await apiClient.post<{ success: boolean; added: number }>(
      '/downloads/library/admin/seed-suggested-shelves',
      {}
    );
    broadcastLibraryUpdate();
    return res.added || 0;
  }
}

export const digitalLibraryService = new DigitalLibraryService();
