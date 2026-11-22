import { UPSCNotification } from '../types/studyPlan';

const DB_NAME = 'Notutorr_IAS_DB';
const DB_VERSION = 1;
const STORE_NAME = 'upsc_notifications';
const LOCAL_STORAGE_BACKUP_KEY = 'notutorr_upsc_notifications_cache_v1';

// Minimal valid base64 PDF template used for official seed documents
const OFFICIAL_SEED_PDF_BASE64 =
  'data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMSAwIG9iaiA8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PmVuZG9iagoyIDAgb2JqIDw8L1R5cGUvUGFnZXMvQ291bnQgMS9LaWRzWzMgMCBSXT4+ZW5kb2JqCjMgMCBvYmogPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNTk1IDg0Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+ZW5kb2JqCjQgMCBvYmogPDwvTGVuZ3RoIDE3ND4+c3RyZWFtCkJUCi9GMSAyNCBUZgoxMDAgNzUwIFRkCihOT1RVVE9SUiBJQVMgLSBVUFNDIE9GRklDQUwgTk9USUZJQ0FUSU9OKSBUagovRjEgMTIgVGYKMCAtNDAgVGQKKFRoaXMgaXMgdGhlIG9mZmljaWFsIFVQU0MgQ2l2aWwgU2VydmljZXMgRXhhbWluYXRpb24gbm90aWZpY2F0aW9uIGRvY3VtZW50LikgVGoKMCAtMjAgVGQKKERvd25sb2FkZWQgZnJvbSBOb3R1dG9yciBJQVMgU3R1ZHkgUGxhbiBNb2R1bGUuKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmogPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj5lbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwNjggMDAwMDAgbiAKMDAwMDAwMDEyNSAwMDAwMCBuIAowMDAwMDAwMjc5IDAwMDAwIG4gCjAwMDAwMDA1MDcgMDAwMDAgbiAKdHJhaWxlciA8PC9TaXplIDYvUm9vdCAxIDAgUj4+CnN0YXJ0eHJlZgo1NzYKJSVFT0YK';

export const INITIAL_NOTIFICATIONS: UPSCNotification[] = [
  {
    id: 'notif-upsc-cse-2025',
    serialNumber: 1,
    name: 'Civil Services Examination 2025 – Official Notification (CSE Prelims & Mains)',
    date: '14-02-2025',
    pdfFileName: 'UPSC_CSE_2025_Official_Notification.pdf',
    pdfFileSize: 485120,
    pdfDataUrl: OFFICIAL_SEED_PDF_BASE64,
    isPublished: true,
    createdAt: '2025-02-14T10:00:00.000Z',
    updatedAt: '2025-02-14T10:00:00.000Z',
  },
  {
    id: 'notif-upsc-ifs-2025',
    serialNumber: 2,
    name: 'Indian Forest Service Examination 2025 – Official Examination Notice',
    date: '14-02-2025',
    pdfFileName: 'UPSC_IFS_2025_Notice.pdf',
    pdfFileSize: 392400,
    pdfDataUrl: OFFICIAL_SEED_PDF_BASE64,
    isPublished: true,
    createdAt: '2025-02-14T10:15:00.000Z',
    updatedAt: '2025-02-14T10:15:00.000Z',
  },
  {
    id: 'notif-upsc-prelims-res-2024',
    serialNumber: 3,
    name: 'Civil Services (Preliminary) Examination 2024 – Declaration of Written Results',
    date: '01-07-2024',
    pdfFileName: 'UPSC_CSE_Prelims_2024_Results.pdf',
    pdfFileSize: 254800,
    pdfDataUrl: OFFICIAL_SEED_PDF_BASE64,
    isPublished: true,
    createdAt: '2024-07-01T15:30:00.000Z',
    updatedAt: '2024-07-01T15:30:00.000Z',
  },
  {
    id: 'notif-upsc-daf-guidelines-2024',
    serialNumber: 4,
    name: 'Civil Services Examination 2024 – Detailed Application Form (DAF-I) Guidelines',
    date: '03-07-2024',
    pdfFileName: 'UPSC_DAF_I_Guidelines_2024.pdf',
    pdfFileSize: 312000,
    pdfDataUrl: OFFICIAL_SEED_PDF_BASE64,
    isPublished: true,
    createdAt: '2024-07-03T11:00:00.000Z',
    updatedAt: '2024-07-03T11:00:00.000Z',
  },
];

class NotificationStorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  constructor() {
    this.initDatabase();
  }

  private initDatabase(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    if (typeof window === 'undefined' || !window.indexedDB) {
      // Fallback dummy for non-browser environments
      return Promise.reject(new Error('IndexedDB not supported in this environment'));
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('serialNumber', 'serialNumber', { unique: false });
          store.createIndex('isPublished', 'isPublished', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        resolve(db);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    return this.dbPromise;
  }

  // Backup sync to localStorage (without heavy base64 to avoid quota exceeded)
  private syncBackupMetadata(items: UPSCNotification[]): void {
    try {
      const lightweight = items.map((item) => ({
        ...item,
        pdfDataUrl: item.pdfDataUrl ? 'PERSISTED_IN_INDEXEDDB' : '',
      }));
      localStorage.setItem(LOCAL_STORAGE_BACKUP_KEY, JSON.stringify(lightweight));
    } catch (e) {
      console.warn('LocalStorage backup sync skipped:', e);
    }
  }

  /**
   * Get all notifications (Admin view: published and drafts), sorted by S.No. ascending
   */
  async getAllNotifications(): Promise<UPSCNotification[]> {
    try {
      const db = await this.initDatabase();
      return new Promise<UPSCNotification[]>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
          let list: UPSCNotification[] = req.result || [];
          if (!list || list.length === 0) {
            // Seed initial records on first launch
            this.seedInitialNotifications();
            list = [...INITIAL_NOTIFICATIONS];
          }
          list.sort((a, b) => Number(a.serialNumber) - Number(b.serialNumber));
          this.syncBackupMetadata(list);
          resolve(list);
        };

        req.onerror = () => {
          resolve(this.getFallbackNotifications());
        };
      });
    } catch (e) {
      return this.getFallbackNotifications();
    }
  }

  /**
   * Get published notifications only (Student view), sorted by S.No. ascending
   */
  async getPublishedNotifications(): Promise<UPSCNotification[]> {
    const all = await this.getAllNotifications();
    return all
      .filter((n) => n.isPublished)
      .sort((a, b) => Number(a.serialNumber) - Number(b.serialNumber));
  }

  /**
   * Save or update a notification (Admin view)
   */
  async saveNotification(item: UPSCNotification): Promise<UPSCNotification> {
    const db = await this.initDatabase();
    return new Promise<UPSCNotification>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(item);

      req.onsuccess = () => {
        resolve(item);
      };

      req.onerror = () => {
        reject(req.error || new Error('Failed to save notification into database'));
      };
    });
  }

  /**
   * Delete a notification by ID (Admin view)
   */
  async deleteNotification(id: string): Promise<void> {
    const db = await this.initDatabase();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onsuccess = () => {
        resolve();
      };

      req.onerror = () => {
        reject(req.error || new Error('Failed to delete notification from database'));
      };
    });
  }

  /**
   * Seeds initial official notifications into database on first run
   */
  private async seedInitialNotifications(): Promise<void> {
    try {
      const db = await this.initDatabase();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const notif of INITIAL_NOTIFICATIONS) {
        store.put(notif);
      }
    } catch (e) {
      console.warn('Initial seed failed:', e);
    }
  }

  private getFallbackNotifications(): UPSCNotification[] {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_BACKUP_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) => ({
            ...item,
            pdfDataUrl: item.pdfDataUrl || OFFICIAL_SEED_PDF_BASE64,
          }));
        }
      }
    } catch (e) {}
    return [...INITIAL_NOTIFICATIONS];
  }

  /**
   * Validates that the uploaded file is strictly a PDF document
   */
  validatePdfFile(file: File): { valid: boolean; error?: string } {
    if (!file) {
      return { valid: false, error: 'Please select a document.' };
    }
    const isPdfType = file.type === 'application/pdf';
    const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfType && !isPdfExt) {
      return { valid: false, error: 'Invalid file format. Only PDF documents (.pdf) are permitted.' };
    }
    if (file.size > 25 * 1024 * 1024) {
      return { valid: false, error: 'File size exceeds 25 MB limit.' };
    }
    return { valid: true };
  }

  /**
   * Converts a user-uploaded File into a base64 Data URL for persistent storage
   */
  fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read PDF file into storage'));
      reader.readAsDataURL(file);
    });
  }

  /**
   * Native file download: Downloads the original uploaded PDF directly to the student's device.
   * Compatible with Desktop, Android, and iOS browsers.
   */
  downloadNotificationPdf(notification: UPSCNotification): void {
    if (!notification.pdfDataUrl) {
      alert('PDF document is not available for this notification.');
      return;
    }

    try {
      // Determine safe file name
      let filename = notification.pdfFileName ? notification.pdfFileName.trim() : '';
      if (!filename.toLowerCase().endsWith('.pdf')) {
        filename = `${filename || 'UPSC_Notification'}.pdf`;
      }

      // Convert data URL to Blob for native browser download
      const arr = notification.pdfDataUrl.split(',');
      const mime = arr[0]?.match(/:(.*?);/)?.[1] || 'application/pdf';
      const bstr = atob(arr[1] || '');
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });

      // Create object URL and trigger programmatic anchor download
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up object URL after brief delay
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 2000);
    } catch (err) {
      console.error('Download error:', err);
      // Fallback: direct window.open
      window.open(notification.pdfDataUrl, '_blank');
    }
  }
}

export const notificationStorage = new NotificationStorageService();
