export interface WhatsAppRegistrationPayload {
  registrationCode: string;
  name: string;
  phone?: string;
  email?: string;
  targetYear?: number;
  optionalSubject?: string;
}

export interface WhatsAppSendResult {
  sent: boolean;
  provider: 'meta-cloud' | 'webhook' | 'click-to-chat';
  recipient?: string;
  shareUrl?: string;
  reason?: string;
}

/**
 * Normalizes Indian / international phone numbers to digits-only E.164 (without +).
 * 10-digit Indian numbers automatically receive the '91' country code.
 */
export function normalizeWhatsAppPhone(raw?: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

export function buildUserWhatsAppMessage(payload: WhatsAppRegistrationPayload): string {
  const appUrl = (process.env.APP_URL || 'https://www.notutorr.com').replace(/\/+$/, '');
  return [
    `Welcome to *Notutorr Study Space*, ${payload.name}! 🎓`,
    '',
    `Your registration is confirmed.`,
    `Official Registration Code: *${payload.registrationCode}*`,
    `Target Attempt: UPSC CSE ${payload.targetYear || 2027}`,
    `Optional Subject: ${payload.optionalSubject || 'Geography Optional'}`,
    '',
    `Open Study Space: ${appUrl}/app`,
    '',
    '— Team Notutorr (hello@notutorr.com)',
  ].join('\n');
}

export function buildAdminWhatsAppMessage(payload: WhatsAppRegistrationPayload): string {
  return [
    `🔔 *New Notutorr Study Space Registration*`,
    `Code: *${payload.registrationCode}*`,
    `Name: ${payload.name}`,
    `Email: ${payload.email || 'Not provided'}`,
    `Phone: ${payload.phone || 'Not provided'}`,
    `Target: UPSC CSE ${payload.targetYear || 2027} (${payload.optionalSubject || 'Geography Optional'})`,
  ].join('\n');
}

export function buildWhatsAppShareUrl(phone: string | undefined, message: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  return normalized ? `https://wa.me/${normalized}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

async function sendViaMetaCloudApi(toPhone: string, text: string): Promise<WhatsAppSendResult> {
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  if (!phoneNumberId || !accessToken) {
    return {
      sent: false,
      provider: 'click-to-chat',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
      reason: 'WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN not configured',
    };
  }

  try {
    const version = (process.env.WHATSAPP_API_VERSION || 'v21.0').trim();
    const res = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toPhone,
        type: 'text',
        text: { preview_url: false, body: text },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[WhatsApp] Meta Cloud API failed for ${toPhone}: HTTP ${res.status} ${errText}`);
      return {
        sent: false,
        provider: 'meta-cloud',
        recipient: toPhone,
        shareUrl: buildWhatsAppShareUrl(toPhone, text),
        reason: `HTTP ${res.status}`,
      };
    }

    console.log(`[WhatsApp] ✅ Sent registration message via Meta Cloud API to ${toPhone}`);
    return {
      sent: true,
      provider: 'meta-cloud',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
    };
  } catch (err: any) {
    console.error(`[WhatsApp] Error sending to ${toPhone}:`, err?.message || err);
    return {
      sent: false,
      provider: 'meta-cloud',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
      reason: err?.message || 'Network error',
    };
  }
}

async function sendViaWebhook(toPhone: string, text: string, payload: WhatsAppRegistrationPayload): Promise<WhatsAppSendResult> {
  const webhookUrl = (process.env.WHATSAPP_WEBHOOK_URL || '').trim();
  if (!webhookUrl) {
    return {
      sent: false,
      provider: 'click-to-chat',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
      reason: 'WHATSAPP_WEBHOOK_URL not configured',
    };
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (process.env.WHATSAPP_WEBHOOK_TOKEN) {
      headers.Authorization = `Bearer ${process.env.WHATSAPP_WEBHOOK_TOKEN.trim()}`;
    }
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        phone: toPhone,
        message: text,
        registrationCode: payload.registrationCode,
        name: payload.name,
      }),
    });
    if (!res.ok) {
      return {
        sent: false,
        provider: 'webhook',
        recipient: toPhone,
        shareUrl: buildWhatsAppShareUrl(toPhone, text),
        reason: `HTTP ${res.status}`,
      };
    }
    console.log(`[WhatsApp] ✅ Sent registration message via webhook to ${toPhone}`);
    return {
      sent: true,
      provider: 'webhook',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
    };
  } catch (err: any) {
    return {
      sent: false,
      provider: 'webhook',
      recipient: toPhone,
      shareUrl: buildWhatsAppShareUrl(toPhone, text),
      reason: err?.message || 'Webhook error',
    };
  }
}

async function dispatchWhatsAppMessage(
  toPhone: string,
  text: string,
  payload: WhatsAppRegistrationPayload
): Promise<WhatsAppSendResult> {
  const normalized = normalizeWhatsAppPhone(toPhone);
  const shareUrl = buildWhatsAppShareUrl(normalized, text);
  if (!normalized) {
    return { sent: false, provider: 'click-to-chat', shareUrl, reason: 'No phone number provided' };
  }

  if (process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN) {
    return sendViaMetaCloudApi(normalized, text);
  }
  if (process.env.WHATSAPP_WEBHOOK_URL) {
    return sendViaWebhook(normalized, text, payload);
  }

  return {
    sent: false,
    provider: 'click-to-chat',
    recipient: normalized,
    shareUrl,
    reason: 'Direct click-to-chat link generated (configure WHATSAPP_PHONE_NUMBER_ID & WHATSAPP_ACCESS_TOKEN for automatic server-side dispatch)',
  };
}

export async function sendRegistrationWhatsAppNotifications(
  payload: WhatsAppRegistrationPayload
): Promise<{
  userWhatsApp: WhatsAppSendResult;
  adminWhatsApp: WhatsAppSendResult;
}> {
  const userMessage = buildUserWhatsAppMessage(payload);
  const adminMessage = buildAdminWhatsAppMessage(payload);
  const adminPhone = (process.env.WHATSAPP_ADMIN_PHONE || '').trim();

  const [userWhatsApp, adminWhatsApp] = await Promise.all([
    dispatchWhatsAppMessage(payload.phone || '', userMessage, payload),
    adminPhone
      ? dispatchWhatsAppMessage(adminPhone, adminMessage, payload)
      : Promise.resolve<WhatsAppSendResult>({
          sent: false,
          provider: 'click-to-chat',
          shareUrl: buildWhatsAppShareUrl(payload.phone, userMessage),
          reason: 'WHATSAPP_ADMIN_PHONE not configured',
        }),
  ]);

  return { userWhatsApp, adminWhatsApp };
}
