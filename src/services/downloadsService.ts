import { apiClient } from './apiClient';
import {
  DownloadCategory,
  DownloadResource,
  DownloadsBundleResponse,
} from '../types/downloads';

export const DOWNLOADS_UPDATED_EVENT = 'notutorr:downloads_updated';

class DownloadsService {
  private notify() {
    window.dispatchEvent(new CustomEvent(DOWNLOADS_UPDATED_EVENT));
  }

  async fetchStudentDownloads(): Promise<{
    categories: DownloadCategory[];
    resources: DownloadResource[];
  }> {
    const res = await apiClient.get<DownloadsBundleResponse>('/downloads');
    return {
      categories: res.categories || [],
      resources: res.resources || [],
    };
  }

  async fetchAdminDownloads(): Promise<{
    categories: DownloadCategory[];
    resources: DownloadResource[];
    totalDownloads: number;
    trackedEvents: number;
  }> {
    const res = await apiClient.get<DownloadsBundleResponse>('/downloads/admin');
    return {
      categories: res.categories || [],
      resources: res.resources || [],
      totalDownloads: res.totalDownloads || 0,
      trackedEvents: res.trackedEvents || 0,
    };
  }

  async uploadFile(file: File): Promise<{ fileUrl: string; fileSize: string }> {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    const res = await apiClient.post<{ success: boolean; fileUrl: string; fileSize: string }>(
      '/downloads/upload',
      {
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        base64Data,
      }
    );
    return { fileUrl: res.fileUrl, fileSize: res.fileSize };
  }

  async createCategory(data: Partial<DownloadCategory>): Promise<DownloadCategory> {
    const res = await apiClient.post<{ success: boolean; category: DownloadCategory }>(
      '/downloads/categories',
      data
    );
    this.notify();
    return res.category;
  }

  async updateCategory(id: string, data: Partial<DownloadCategory>): Promise<DownloadCategory> {
    const res = await apiClient.put<{ success: boolean; category: DownloadCategory }>(
      `/downloads/categories/${encodeURIComponent(id)}`,
      data
    );
    this.notify();
    return res.category;
  }

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/downloads/categories/${encodeURIComponent(id)}`);
    this.notify();
  }

  async reorderCategories(orderedIds: string[]): Promise<void> {
    await apiClient.put('/downloads/categories/reorder', { orderedIds });
    this.notify();
  }

  async createResource(data: Partial<DownloadResource>): Promise<DownloadResource> {
    const res = await apiClient.post<{ success: boolean; resource: DownloadResource }>(
      '/downloads/resources',
      data
    );
    this.notify();
    return res.resource;
  }

  async updateResource(id: string, data: Partial<DownloadResource>): Promise<DownloadResource> {
    const res = await apiClient.put<{ success: boolean; resource: DownloadResource }>(
      `/downloads/resources/${encodeURIComponent(id)}`,
      data
    );
    this.notify();
    return res.resource;
  }

  async deleteResource(id: string): Promise<void> {
    await apiClient.delete(`/downloads/resources/${encodeURIComponent(id)}`);
    this.notify();
  }

  async reorderResources(orderedIds: string[]): Promise<void> {
    await apiClient.put('/downloads/resources/reorder', { orderedIds });
    this.notify();
  }

  async trackDownload(resourceId: string): Promise<void> {
    try {
      await apiClient.post(`/downloads/resources/${encodeURIComponent(resourceId)}/track`, {});
    } catch {
      // Non-blocking analytics
    }
  }
}

export const downloadsService = new DownloadsService();
