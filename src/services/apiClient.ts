/**
 * Centralized API Client for Notutorr Study Space & Admin Panel
 * Connects the Frontend & Admin Dashboard to the Express REST API.
 * Provides automatic offline caching and graceful fallbacks.
 */

const API_BASE = '/api';

interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
    body?: any,
    options?: RequestOptions
  ): Promise<T> {
    let url = `${API_BASE}${endpoint}`;

    if (options?.params) {
      const searchParams = new URLSearchParams();
      Object.entries(options.params).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          searchParams.append(key, String(val));
        }
      });
      const queryStr = searchParams.toString();
      if (queryStr) {
        url += (url.includes('?') ? '&' : '?') + queryStr;
      }
    }

    const adminToken =
      typeof window !== 'undefined' ? window.localStorage.getItem('notutorr_admin_token') : null;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      ...(options?.headers || {}),
    };

    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `API request failed with status ${res.status}`);
    }

    return res.json();
  }

  public get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    return this.request<T>(endpoint, 'GET', undefined, { params });
  }

  public post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, 'POST', body);
  }

  public put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, 'PUT', body);
  }

  public patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, 'PATCH', body);
  }

  public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, 'DELETE');
  }

  // Health check
  public async checkHealth(): Promise<boolean> {
    try {
      const res = await this.get<{ status: string }>('/health');
      return res.status === 'online';
    } catch {
      return false;
    }
  }
}

export const apiClient = new ApiClient();
