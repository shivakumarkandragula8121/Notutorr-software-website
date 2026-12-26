import { ApiError, apiClient, STUDENT_TOKEN_KEY } from './apiClient';
import { AspirantProfile } from '../types';
import type { ExamId } from '../types/examination';
import { NOTUTORR_LOGO_FALLBACK } from '../assets';

const LAST_ACTIVE_KEY = 'notutorr_last_active_at';
const PROFILE_STORAGE_KEY = 'notutorr_user_profile';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthResponse {
  success: boolean;
  token: string;
  expiresAt: number;
  mustChangePassword?: boolean;
  student: any;
  registrationCode?: string;
  notification?: {
    title: string;
    message: string;
    registrationCode: string;
    adminEmailSent?: boolean;
    userEmailSent?: boolean;
  };
  message?: string;
}

export function mapStudentToProfile(student: any): AspirantProfile {
  const details = student?.upscCseDetails || {};
  const targetYear = details.targetYear || details.yearOfAppearing || 2027;
  const rawOpt = String(details.optionalSubject || '').trim();
  const normalizedOpt =
    !rawOpt
      ? 'Geography Optional'
      : rawOpt.toUpperCase() === 'PSIR'
      ? 'Political Science & IR (PSIR)'
      : rawOpt;
  const hasExplicitPref = Boolean(
    student?.examPreferences?.activeExam ||
      (details.targetExam && String(details.targetExam).trim().length > 0)
  );
  const needsExamSelection =
    typeof student?.needsExamSelection === 'boolean'
      ? student.needsExamSelection
      : !hasExplicitPref;
  return {
    name: student?.name || 'Aspirant',
    avatarUrl: student?.avatarUrl || NOTUTORR_LOGO_FALLBACK,
    email: student?.email || '',
    phone: student?.phone || '',
    examTarget: details.examTarget || `${details.targetExam || 'UPSC'} CSE ${targetYear}`,
    targetExam: details.targetExam || '',
    needsExamSelection,
    examPreferences: student?.examPreferences || undefined,
    mustChangePassword: Boolean(student?.mustChangePassword),
    optionalSubject: normalizedOpt,
    aspirantId: student?.id || 'aspirant-current',
    registrationCode: student?.registrationCode || student?.uniqueUserCode || undefined,
    attemptTarget: details.attemptTarget || '1st Attempt',
    mentorName: details.mentorName || 'Notutorr AI & Mentorship',
    medium: details.medium || 'English',
    category: details.category || 'General',
    state: details.state || 'Telangana',
    currentStreakDays: student?.studyProgress?.streakDays || 1,
    planName: student?.membership?.plan || 'Free',
  };
}

class StudentAuthService {
  private lastTouchMs = 0;

  /**
   * Checks whether a valid student session exists AND has been active within the last 7 days.
   * If inactive > 7 days, automatically clears the session and returns { valid: false, expiredByInactivity: true }.
   */
  checkSession(): { valid: boolean; expiredByInactivity: boolean } {
    const token = localStorage.getItem(STUDENT_TOKEN_KEY);
    if (!token) {
      return { valid: false, expiredByInactivity: false };
    }

    const lastActiveRaw = localStorage.getItem(LAST_ACTIVE_KEY);
    if (lastActiveRaw) {
      const lastActive = Number(lastActiveRaw);
      if (Number.isFinite(lastActive) && Date.now() - lastActive > SEVEN_DAYS_MS) {
        this.logout();
        return { valid: false, expiredByInactivity: true };
      }
    }

    return { valid: true, expiredByInactivity: false };
  }

  touchActivity(): void {
    const now = Date.now();
    if (now - this.lastTouchMs < 30_000) return; // throttle writes to every 30s
    this.lastTouchMs = now;
    if (localStorage.getItem(STUDENT_TOKEN_KEY)) {
      localStorage.setItem(LAST_ACTIVE_KEY, String(now));
    }
  }

  private persistSession(token: string, student: any): AspirantProfile {
    const profile = mapStudentToProfile(student);
    localStorage.setItem(STUDENT_TOKEN_KEY, token);
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    return profile;
  }

  async register(params: {
    name: string;
    email?: string;
    phone?: string;
    username?: string;
    password: string;
    targetYear?: number;
    targetExam?: string;
  }): Promise<AspirantProfile> {
    const res = await apiClient.post<AuthResponse>('/student/register', params);
    if (!res.success || !res.token) {
      throw new Error(res.message || 'Registration failed.');
    }
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      fetch('https://www.notutorr.com/api/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      }).catch(() => {});
    }
    return this.persistSession(res.token, res.student);
  }

  async login(identifier: string, password: string): Promise<AspirantProfile> {
    const res = await apiClient.post<AuthResponse>('/student/login', { identifier, password });
    if (!res.success || !res.token) {
      throw new Error(res.message || 'Invalid credentials.');
    }
    return this.persistSession(res.token, {
      ...(res.student || {}),
      mustChangePassword: Boolean(res.mustChangePassword ?? res.student?.mustChangePassword),
    });
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; emailSent?: boolean }> {
    return apiClient.post<{ success: boolean; message: string; emailSent?: boolean }>('/student/forgot-password', {
      email,
    });
  }

  async changePassword(params: { currentPassword?: string; newPassword: string }): Promise<{ success: boolean; mustChangePassword?: boolean }> {
    const res = await apiClient.post<{ success: boolean; mustChangePassword?: boolean; student?: any }>(
      '/student/change-password',
      params
    );
    try {
      const storedRaw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (storedRaw) {
        const stored = JSON.parse(storedRaw);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...stored, mustChangePassword: false }));
      }
    } catch {
      // ignore storage failure
    }
    return res;
  }

  async getGoogleConfig(): Promise<{ configured: boolean; clientId: string }> {
    try {
      const res = await apiClient.get<{ success: boolean; configured?: boolean; clientId?: string }>(
        '/student/google/config'
      );
      const clientId = String(res?.clientId || '').trim();
      return { configured: Boolean(clientId), clientId };
    } catch {
      const envId = String((import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '').trim();
      return { configured: Boolean(envId), clientId: envId };
    }
  }

  async sendGmailOtp(email: string): Promise<{
    success: boolean;
    email: string;
    isExistingUser: boolean;
    expiresMinutes: number;
    message: string;
  }> {
    return apiClient.post('/student/gmail-otp/send', { email });
  }

  async verifyGmailOtp(params: {
    email: string;
    otp: string;
    name?: string;
  }): Promise<{ profile: AspirantProfile; isNewAccount: boolean }> {
    const res = await apiClient.post<AuthResponse & { isNewAccount?: boolean }>(
      '/student/gmail-otp/verify',
      params
    );
    if (!res.success || !res.token) {
      throw new Error(res.message || 'OTP verification failed.');
    }
    return {
      profile: this.persistSession(res.token, res.student),
      isNewAccount: Boolean(res.isNewAccount),
    };
  }

  async loginWithGoogle(payload: {
    idToken?: string;
    accessToken?: string;
    email?: string;
    name?: string;
    avatarUrl?: string;
  }): Promise<AspirantProfile> {
    const res = await apiClient.post<AuthResponse>('/student/google', payload);
    if (!res.success || !res.token) {
      throw new Error(res.message || 'Google sign-in failed.');
    }
    return this.persistSession(res.token, res.student);
  }

  async refreshProfile(): Promise<AspirantProfile | null> {
    try {
      const res = await apiClient.get<{ success: boolean; authenticated: boolean; student: any }>('/student/me');
      if (res.authenticated && res.student) {
        const profile = mapStudentToProfile(res.student);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
        return profile;
      }
      return null;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        this.logout();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('notutorr:student_auth_invalid'));
        }
      }
      return null;
    }
  }

  async updateExamPreference(
    activeExam: ExamId
  ): Promise<AspirantProfile | null> {
    const res = await apiClient.put<{
      success: boolean;
      examPreferences: any;
      student?: any;
      message?: string;
    }>('/student/exam-preferences', { activeExam, prepMode: 'single' });
    if (!res?.success) {
      throw new Error(res?.message || 'Failed to save examination preference.');
    }
    try {
      const nextContext = {
        activeExam: res.examPreferences?.activeExam || activeExam,
        prepMode: 'single',
        enrolledExams: [res.examPreferences?.activeExam || activeExam],
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('notutorr_exam_context_v1', JSON.stringify(nextContext));
      window.dispatchEvent(new CustomEvent('notutorr:exam_changed', { detail: nextContext }));
    } catch {}
    if (res.student) {
      const mapped = mapStudentToProfile({ ...res.student, needsExamSelection: false });
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(mapped));
      return mapped;
    }
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const targetShort =
          activeExam === 'APPSC_GROUP_1' ? 'APPSC' : activeExam === 'TGPSC_GROUP_1' ? 'TGPSC' : 'UPSC';
        const updated = {
          ...parsed,
          targetExam: targetShort,
          needsExamSelection: false,
          examPreferences: res.examPreferences,
        };
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      }
    } catch {}
    return null;
  }

  logout(): void {
    localStorage.removeItem(STUDENT_TOKEN_KEY);
    localStorage.removeItem(LAST_ACTIVE_KEY);
    localStorage.removeItem('notutorr_exam_context_v1');
  }
}

export const studentAuthService = new StudentAuthService();
