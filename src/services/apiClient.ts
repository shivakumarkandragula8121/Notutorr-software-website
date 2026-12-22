/**
 * Centralized API Client for Notutorr Study Space & Admin Panel
 * Connects the Frontend & Admin Dashboard to the Express REST API.
 * Provides automatic offline caching and graceful fallbacks.
 */

export function isNativeMobilePlatform(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as any).Capacitor;
  return Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
}

export function getApiBase(): string {
  const envBase =
    typeof import.meta !== 'undefined' ? (import.meta as any).env?.VITE_API_BASE_URL : '';
  if (envBase) return String(envBase).replace(/\/$/, '');
  if (isNativeMobilePlatform()) {
    return 'https://www.notutorr.com/api';
  }
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'http://127.0.0.1:3031/api';
  }
  return '/api';
}

export function resolveApiUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:') || pathOrUrl.startsWith('blob:')) {
    return pathOrUrl;
  }
  if (pathOrUrl.startsWith('/api/')) {
    return `${getApiBase()}${pathOrUrl.slice(4)}`;
  }
  return pathOrUrl;
}

const API_BASE = getApiBase();

export const STUDENT_TOKEN_KEY = 'notutorr_student_token';
export const ADMIN_TOKEN_KEY = 'notutorr_admin_token';

interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  data: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = data?.code;
    this.data = data || {};
  }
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
      typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
    const studentToken =
      typeof window !== 'undefined' ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
    const ADMIN_MUTATION_PREFIXES = [
      '/pyqs',
      '/test-series',
      '/current-affairs',
      '/home',
      '/downloads',
      '/toppers',
      '/notifications',
      '/software-updates',
      '/aspirants',
      '/website',
      '/subscriptions',
      '/practice-cms',
      '/learning-space/cms',
      '/study-plans',
      '/courses',
    ];
    const isAdminMutation =
      method !== 'GET' &&
      endpoint !== '/software-updates/feedback' &&
      endpoint !== '/courses/progress' &&
      endpoint !== '/website/contact' &&
      ADMIN_MUTATION_PREFIXES.some((prefix) => endpoint.startsWith(prefix));

    const inAdminUi =
      typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

    const isAdminEndpoint =
      isAdminMutation ||
      endpoint.startsWith('/aspirants') ||
      endpoint.startsWith('/admin') ||
      endpoint.startsWith('/user-management') ||
      endpoint.includes('/admin/') ||
      endpoint.endsWith('/admin') ||
      endpoint.includes('/cms/') ||
      endpoint.startsWith('/website/inquiries') ||
      (endpoint.includes('/sync') && endpoint.startsWith('/courses'));
    const token =
      isAdminEndpoint || (inAdminUi && Boolean(adminToken))
        ? adminToken
        : studentToken || adminToken;

    const adminRole =
      typeof window !== 'undefined' && isAdminEndpoint
        ? window.localStorage.getItem('notutorr_admin_role') || 'Super Admin'
        : null;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(adminRole ? { 'X-Admin-Role': adminRole } : {}),
      ...(options?.headers || {}),
    };

    const res = await fetch(url, {
      method,
      headers,
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      cache: method === 'GET' ? 'no-store' : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new ApiError(
        errData.message || `API request failed with status ${res.status}`,
        res.status,
        errData
      );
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
