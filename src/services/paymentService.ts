import { apiClient } from './apiClient';
import { PlanTier } from './subscriptionService';

export type BillingCycle = 'annual' | 'monthly';

export interface CreateOrderResponse {
  success: boolean;
  mode: 'razorpay' | 'test';
  orderId: string;
  providerOrderId: string;
  razorpayKeyId: string | null;
  amountInr: number;
  amountPaise: number;
  currency: string;
  plan: PlanTier;
  billingCycle: BillingCycle;
  message?: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  plan: PlanTier;
  billingCycle: BillingCycle;
  status: string;
  orderId: string;
  paymentId?: string;
  message?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, any>) => {
      open: () => void;
      on: (event: string, handler: (resp: any) => void) => void;
    };
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export interface CheckoutOptions {
  plan: PlanTier;
  planDisplayName: string;
  billingCycle: BillingCycle;
  customer: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

export const paymentService = {
  async getConfig(): Promise<{ mode: 'razorpay' | 'test'; keyIdConfigured: boolean }> {
    try {
      return await apiClient.get('/payments/config');
    } catch {
      return { mode: 'test', keyIdConfigured: false };
    }
  },

  async checkoutPlan(options: CheckoutOptions): Promise<VerifyPaymentResponse> {
    const { plan, planDisplayName, billingCycle, customer } = options;

    // 1. Create order on backend (also records in Supabase payment_orders)
    const order = await apiClient.post<CreateOrderResponse>('/payments/create-order', {
      plan,
      billingCycle,
      customer,
    });

    if (!order?.success) {
      throw new Error(order?.message || 'Unable to create payment order.');
    }

    // 2. If Razorpay keys are configured on backend, open official Razorpay Checkout
    if (order.mode === 'razorpay' && order.razorpayKeyId) {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout. Check your internet connection.');
      }

      return new Promise<VerifyPaymentResponse>((resolve, reject) => {
        const rzp = new window.Razorpay!({
          key: order.razorpayKeyId,
          amount: order.amountPaise,
          currency: order.currency || 'INR',
          name: 'Notutorr',
          description: `${planDisplayName} (${billingCycle === 'annual' ? 'Annual' : 'Monthly'})`,
          order_id: order.providerOrderId,
          prefill: {
            name: customer.name || '',
            email: customer.email || '',
            contact: customer.phone || '',
          },
          notes: {
            internal_order_id: order.orderId,
            plan,
            billing_cycle: billingCycle,
          },
          theme: {
            color: '#1677F8',
          },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const verified = await apiClient.post<VerifyPaymentResponse>('/payments/verify', {
                orderId: order.orderId,
                providerOrderId: response.razorpay_order_id,
                providerPaymentId: response.razorpay_payment_id,
                providerSignature: response.razorpay_signature,
                plan,
                billingCycle,
                customer,
              });
              if (!verified?.success) {
                reject(new Error(verified?.message || 'Payment verification failed.'));
                return;
              }
              resolve(verified);
            } catch (err: any) {
              reject(new Error(err?.message || 'Payment verification failed.'));
            }
          },
          modal: {
            ondismiss: () => {
              reject(new Error('Payment cancelled by user.'));
            },
          },
        });

        rzp.on('payment.failed', (resp: any) => {
          const reason = resp?.error?.description || resp?.error?.reason || 'Payment failed.';
          reject(new Error(reason));
        });

        try {
          rzp.open();
        } catch (openErr: any) {
          reject(new Error(openErr?.message || 'Unable to launch Razorpay checkout modal.'));
        }
      });
    }

    // 3. Test/sandbox mode when RAZORPAY_KEY_ID is not yet configured in .env
    const verified = await apiClient.post<VerifyPaymentResponse>('/payments/verify', {
      orderId: order.orderId,
      providerOrderId: order.providerOrderId,
      providerPaymentId: `test_pay_${Date.now()}`,
      providerSignature: 'test_signature',
      plan,
      billingCycle,
      customer,
    });

    if (!verified?.success) {
      throw new Error(verified?.message || 'Test payment verification failed.');
    }

    return verified;
  },
};
