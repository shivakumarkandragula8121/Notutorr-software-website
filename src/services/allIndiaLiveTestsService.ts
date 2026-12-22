import { apiClient, getApiBase } from './apiClient';
import type {
  LiveTestAttempt,
  LiveTestEvent,
  LiveTestLeaderboardEntry,
  LiveTestQuestionItem,
  LiveTestRegistration,
  LiveTestResult,
  LiveTestSeriesProgramConfig,
  LiveTestsDashboardBundle,
} from '../types/allIndiaLiveTests';

function ensureRazorpayLoaded(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const allIndiaLiveTestsService = {
  async getDashboard(examId?: string): Promise<LiveTestsDashboardBundle> {
    const q = examId ? `?examId=${encodeURIComponent(examId)}` : '';
    const res = await apiClient.get<{ success: boolean; data: LiveTestsDashboardBundle }>(`/live-tests/dashboard${q}`);
    return res.data;
  },

  async getTestDetail(testId: string): Promise<{ test: LiveTestEvent; registration: LiveTestRegistration | null }> {
    const res = await apiClient.get<{ success: boolean; test: LiveTestEvent; registration: LiveTestRegistration | null }>(
      `/live-tests/tests/${encodeURIComponent(testId)}`
    );
    return { test: res.test, registration: res.registration };
  },

  async registerAndPay(params: {
    test: LiveTestEvent;
    candidateName: string;
    candidateEmail: string;
    state: string;
    district: string;
    pinCode: string;
    phone?: string;
  }): Promise<{ registration: LiveTestRegistration; message: string }> {
    const { test, candidateName, candidateEmail, state, district, pinCode, phone } = params;

    const order = await apiClient.post<{
      success: boolean;
      mode: 'razorpay' | 'test' | 'free';
      orderId: string;
      providerOrderId?: string;
      razorpayKeyId?: string | null;
      amountInr: number;
      amountPaise?: number;
      currency?: string;
      registration?: LiveTestRegistration;
      message?: string;
    }>(`/live-tests/tests/${encodeURIComponent(test.id)}/register-order`, {
      candidateName,
      candidateEmail,
      state,
      district,
      pinCode,
    });

    if (order.mode === 'free' && order.registration) {
      return { registration: order.registration, message: 'Registration confirmed successfully.' };
    }

    if (order.mode === 'razorpay' && order.razorpayKeyId) {
      const ok = await ensureRazorpayLoaded();
      if (!ok || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout. Check your internet connection and retry.');
      }

      return new Promise((resolve, reject) => {
        const rzp = new window.Razorpay!({
          key: order.razorpayKeyId,
          amount: order.amountPaise,
          currency: order.currency || 'INR',
          name: 'Notutorr',
          description: `${test.title} — All India Live Test`,
          order_id: order.providerOrderId,
          prefill: { name: candidateName, email: candidateEmail, contact: phone || '' },
          theme: { color: '#1677F8' },
          modal: {
            ondismiss: async () => {
              await apiClient.post(`/live-tests/tests/${encodeURIComponent(test.id)}/payment-failed`, {
                orderId: order.orderId,
                reason: 'Checkout dismissed by user',
              }).catch(() => {});
              reject(new Error('Payment cancelled. You can retry registration anytime before deadline.'));
            },
          },
          handler: async (resp: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verified = await apiClient.post<{
                success: boolean;
                registration: LiveTestRegistration;
                message: string;
              }>(`/live-tests/tests/${encodeURIComponent(test.id)}/verify-payment`, {
                orderId: order.orderId,
                providerOrderId: resp.razorpay_order_id,
                providerPaymentId: resp.razorpay_payment_id,
                providerSignature: resp.razorpay_signature,
                candidateName,
                candidateEmail,
                state,
                district,
                pinCode,
              });
              resolve({ registration: verified.registration, message: verified.message });
            } catch (err: any) {
              reject(err);
            }
          },
        });
        rzp.on('payment.failed', async (ev: any) => {
          await apiClient.post(`/live-tests/tests/${encodeURIComponent(test.id)}/payment-failed`, {
            orderId: order.orderId,
            reason: ev?.error?.description || 'Payment failed',
          }).catch(() => {});
          reject(new Error(ev?.error?.description || 'Payment failed at gateway.'));
        });
        try {
          rzp.open();
        } catch (openErr: any) {
          reject(new Error(openErr?.message || 'Unable to open Razorpay payment window.'));
        }
      });
    }

    // Backend test-mode verification (when Razorpay credentials are not yet configured)
    const verified = await apiClient.post<{
      success: boolean;
      registration: LiveTestRegistration;
      message: string;
    }>(`/live-tests/tests/${encodeURIComponent(test.id)}/verify-payment`, {
      orderId: order.orderId,
      providerOrderId: order.providerOrderId,
      providerPaymentId: `test_pay_${Date.now()}`,
      candidateName,
      candidateEmail,
      state,
      district,
      pinCode,
    });
    return { registration: verified.registration, message: verified.message };
  },

  async startTest(testId: string): Promise<{
    test: LiveTestEvent;
    attempt: LiveTestAttempt;
    questions: LiveTestQuestionItem[];
  }> {
    return apiClient.post(`/live-tests/tests/${encodeURIComponent(testId)}/start`, {});
  },

  async submitAttempt(
    attemptId: string,
    payload: {
      prelimsResponses?: Record<number, 'A' | 'B' | 'C' | 'D'>;
      mainsAnswers?: Record<number, any>;
      timeTakenSeconds: number;
      autoSubmitted?: boolean;
    }
  ): Promise<{ attempt: LiveTestAttempt; result: LiveTestResult; resultsPublished: boolean }> {
    return apiClient.post(`/live-tests/attempts/${encodeURIComponent(attemptId)}/submit`, payload);
  },

  async getLeaderboard(testId: string): Promise<{ published: boolean; entries: LiveTestLeaderboardEntry[]; message?: string }> {
    return apiClient.get(`/live-tests/tests/${encodeURIComponent(testId)}/leaderboard`);
  },

  // ---------------- ADMIN ----------------

  async adminGetOverview(): Promise<{
    tests: LiveTestEvent[];
    programConfig: LiveTestSeriesProgramConfig;
    registrations: LiveTestRegistration[];
    payments: any[];
  }> {
    const res = await apiClient.get<{ success: boolean; data: any }>('/live-tests/admin/overview');
    return res.data;
  },

  async adminSaveTest(test: Partial<LiveTestEvent>): Promise<LiveTestEvent> {
    if (test.id) {
      const res = await apiClient.put<{ success: boolean; test: LiveTestEvent }>(
        `/live-tests/admin/tests/${encodeURIComponent(test.id)}`,
        test
      );
      return res.test;
    }
    const res = await apiClient.post<{ success: boolean; test: LiveTestEvent }>('/live-tests/admin/tests', test);
    return res.test;
  },

  async adminDeleteTest(id: string): Promise<void> {
    await apiClient.delete(`/live-tests/admin/tests/${encodeURIComponent(id)}`);
  },

  async adminGetQuestions(testId: string): Promise<LiveTestQuestionItem[]> {
    const res = await apiClient.get<{ success: boolean; questions: LiveTestQuestionItem[] }>(
      `/live-tests/admin/tests/${encodeURIComponent(testId)}/questions`
    );
    return res.questions;
  },

  async adminSaveQuestions(testId: string, questions: LiveTestQuestionItem[]): Promise<LiveTestQuestionItem[]> {
    const res = await apiClient.put<{ success: boolean; questions: LiveTestQuestionItem[] }>(
      `/live-tests/admin/tests/${encodeURIComponent(testId)}/questions`,
      { questions }
    );
    return res.questions;
  },

  async adminSaveProgramConfig(patch: Partial<LiveTestSeriesProgramConfig>): Promise<LiveTestSeriesProgramConfig> {
    const res = await apiClient.put<{ success: boolean; programConfig: LiveTestSeriesProgramConfig }>(
      '/live-tests/admin/program-config',
      patch
    );
    return res.programConfig;
  },

  async adminPublishResults(testId: string, resultsPublished: boolean): Promise<LiveTestEvent> {
    const res = await apiClient.post<{ success: boolean; test: LiveTestEvent }>(
      `/live-tests/admin/tests/${encodeURIComponent(testId)}/publish-results`,
      { resultsPublished }
    );
    return res.test;
  },

  async adminGetLeaderboard(testId: string): Promise<LiveTestLeaderboardEntry[]> {
    const res = await apiClient.get<{ success: boolean; entries: LiveTestLeaderboardEntry[] }>(
      `/live-tests/admin/tests/${encodeURIComponent(testId)}/leaderboard`
    );
    return res.entries;
  },

  getAdminExportCsvUrl(testId: string): string {
    return `${getApiBase()}/live-tests/admin/tests/${encodeURIComponent(testId)}/export`;
  },
};
