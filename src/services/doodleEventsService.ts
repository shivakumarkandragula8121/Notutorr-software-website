import { ADMIN_TOKEN_KEY, isNativeMobilePlatform, resolveApiUrl } from './apiClient';
import type { DoodleEvent } from '../types/doodleEvents';

function getAdminHeaders(): Record<string, string> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem(ADMIN_TOKEN_KEY) ||
        sessionStorage.getItem('admin_token') ||
        localStorage.getItem('admin_token') ||
        ''
      : '';
  const role = typeof window !== 'undefined' ? localStorage.getItem('notutorr_admin_role') || 'Super Admin' : 'Super Admin';
  return {
    'Content-Type': 'application/json',
    'X-Admin-Role': role,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

let cachedActive: { fetchedAt: number; event: DoodleEvent | null } | null = null;
const CLIENT_CACHE_TTL_MS = 60_000;

export function clearDoodleClientCache() {
  cachedActive = null;
}

export const doodleEventsService = {
  async getActiveEvent(force = false): Promise<DoodleEvent | null> {
    if (!force && cachedActive && Date.now() - cachedActive.fetchedAt < CLIENT_CACHE_TTL_MS) {
      return cachedActive.event;
    }
    try {
      const res = await fetch(resolveApiUrl('/api/doodle-events/active'), {
        credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      });
      if (!res.ok) return null;
      const json = await res.json();
      const ev = json?.success ? (json.data as DoodleEvent | null) : null;
      cachedActive = { fetchedAt: Date.now(), event: ev };
      return ev;
    } catch {
      return null;
    }
  },

  async adminList(): Promise<{ events: DoodleEvent[]; istNow: string }> {
    const res = await fetch(resolveApiUrl('/api/doodle-events/admin/list'), {
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      headers: getAdminHeaders(),
      cache: 'no-store',
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Failed to load doodle events');
    return { events: json.data || [], istNow: json.istNow || '' };
  },

  async adminSave(event: Partial<DoodleEvent>): Promise<DoodleEvent> {
    const res = await fetch(resolveApiUrl('/api/doodle-events/admin'), {
      method: 'POST',
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      headers: getAdminHeaders(),
      body: JSON.stringify(event),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Failed to save doodle event');
    clearDoodleClientCache();
    return json.data;
  },

  async adminToggle(id: string, isEnabled: boolean): Promise<void> {
    const res = await fetch(resolveApiUrl(`/api/doodle-events/admin/${encodeURIComponent(id)}/toggle`), {
      method: 'POST',
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      headers: getAdminHeaders(),
      body: JSON.stringify({ isEnabled }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Failed to toggle doodle event');
    clearDoodleClientCache();
  },

  async adminDelete(id: string): Promise<void> {
    const res = await fetch(resolveApiUrl(`/api/doodle-events/admin/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      headers: getAdminHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Failed to delete doodle event');
    clearDoodleClientCache();
  },

  async adminUploadAsset(file: File): Promise<string> {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    const res = await fetch(resolveApiUrl('/api/doodle-events/admin/upload'), {
      method: 'POST',
      credentials: isNativeMobilePlatform() ? 'omit' : 'include',
      headers: getAdminHeaders(),
      body: JSON.stringify({ fileName: file.name, base64Data }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Upload failed');
    return json.url;
  },
};
