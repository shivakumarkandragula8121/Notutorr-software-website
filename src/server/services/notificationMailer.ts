import nodemailer from 'nodemailer';

export interface RegistrationNotificationPayload {
  registrationCode: string;
  name: string;
  email: string;
  phone?: string;
  username?: string;
  targetYear?: number;
  optionalSubject?: string;
  platform?: string;
  registeredAt: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: 'smtp' | 'resend' | 'none';
  recipient?: string;
  reason?: string;
}

function getFromAddress(): string {
  return (
    process.env.SMTP_FROM ||
    process.env.EMAIL_FROM ||
    (process.env.SMTP_USER ? `Notutorr <${process.env.SMTP_USER}>` : 'Notutorr <no-reply@notutorr.com>')
  );
}

function getAdminNotifyEmail(): string {
  return (
    process.env.ADMIN_NOTIFY_EMAIL ||
    process.env.ADMIN_EMAIL ||
    process.env.SMTP_USER ||
    'hello@notutorr.com'
  ).trim();
}

function isRealEmail(email: string): boolean {
  const trimmed = (email || '').trim().toLowerCase();
  return Boolean(
    trimmed &&
      trimmed.includes('@') &&
      !trimmed.endsWith('@mobile.notutorr.local')
  );
}

async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const to = options.to.trim();
  if (!isRealEmail(to)) {
    return { sent: false, provider: 'none', recipient: to, reason: 'Invalid or placeholder recipient email' };
  }

  const from = getFromAddress();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      const secure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === 'true'
          : port === 465;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
      });

      const attemptSend = async () =>
        transporter.sendMail({
          from,
          to,
          subject: options.subject,
          text: options.text,
          html: options.html,
        });

      try {
        await attemptSend();
      } catch (firstErr: any) {
        await new Promise((r) => setTimeout(r, 600));
        await attemptSend();
      } finally {
        transporter.close();
      }

      console.log(`[Mailer] ✅ Email sent via SMTP to ${to} (${options.subject})`);
      return { sent: true, provider: 'smtp', recipient: to };
    } catch (err: any) {
      console.error(`[Mailer] SMTP send failed to ${to}:`, err?.message || err);
      return { sent: false, provider: 'smtp', recipient: to, reason: err?.message || 'SMTP error' };
    }
  }

  if (resendKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
      });
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        return { sent: false, provider: 'resend', recipient: to, reason: `HTTP ${response.status} ${errText}` };
      }
      console.log(`[Mailer] ✅ Email sent via Resend to ${to} (${options.subject})`);
      return { sent: true, provider: 'resend', recipient: to };
    } catch (err: any) {
      console.error(`[Mailer] Resend send failed to ${to}:`, err?.message || err);
      return { sent: false, provider: 'resend', recipient: to, reason: err?.message || 'Resend error' };
    }
  }

  return {
    sent: false,
    provider: 'none',
    recipient: to,
    reason: 'SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY not configured',
  };
}

export async function sendRegistrationNotifications(
  payload: RegistrationNotificationPayload
): Promise<{
  adminEmail: EmailSendResult;
  userEmail: EmailSendResult;
}> {
  const adminRecipient = getAdminNotifyEmail();
  const appUrl = (process.env.APP_URL || 'https://www.notutorr.com').replace(/\/+$/, '');

  const adminSubject = `[Notutorr] New Study Space Registration: ${payload.registrationCode} (${payload.name})`;
  const adminText = [
    'New Aspirant Registered in Notutorr Study Space',
    '',
    `Registration Code: ${payload.registrationCode}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || 'Not provided'}`,
    `Username: ${payload.username || 'N/A'}`,
    `Target Year: ${payload.targetYear || 2027}`,
    `Optional Subject: ${payload.optionalSubject || 'PSIR'}`,
    `Platform: ${payload.platform || 'Web App'}`,
    `Registered At: ${payload.registeredAt}`,
    '',
    `View in Admin Panel: ${appUrl}/admin`,
  ].join('\n');

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0b1120; color: #e2e8f0; border-radius: 16px; border: 1px solid #1e293b;">
      <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #1e293b; padding-bottom:16px; margin-bottom:20px;">
        <div>
          <p style="margin:0; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#38bdf8; font-weight:700;">Notutorr Study Space</p>
          <h2 style="margin:4px 0 0; font-size:20px; color:#ffffff;">New Aspirant Registration</h2>
        </div>
        <span style="background:#0f766e; color:#ccfbf1; padding:6px 12px; border-radius:999px; font-family:monospace; font-size:13px; font-weight:700;">${payload.registrationCode}</span>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr><td style="padding:8px 0; color:#94a3b8; width:140px;">Registration Code</td><td style="padding:8px 0; color:#38bdf8; font-family:monospace; font-weight:700;">${payload.registrationCode}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Full Name</td><td style="padding:8px 0; color:#f8fafc; font-weight:600;">${payload.name}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Email</td><td style="padding:8px 0; color:#f8fafc;">${payload.email}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Mobile</td><td style="padding:8px 0; color:#f8fafc;">${payload.phone || 'Not provided'}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Target Year</td><td style="padding:8px 0; color:#f8fafc;">UPSC CSE ${payload.targetYear || 2027}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Optional Subject</td><td style="padding:8px 0; color:#f8fafc;">${payload.optionalSubject || 'PSIR'}</td></tr>
        <tr><td style="padding:8px 0; color:#94a3b8;">Platform</td><td style="padding:8px 0; color:#f8fafc;">${payload.platform || 'Web App'}</td></tr>
      </table>
      <div style="margin-top:20px; padding-top:16px; border-top:1px solid #1e293b; font-size:12px; color:#64748b;">
        Manage this aspirant in <a href="${appUrl}/admin" style="color:#38bdf8;">Notutorr Admin Panel → User Management</a>.
      </div>
    </div>
  `;

  const userSubject = `Welcome to Notutorr Study Space — Your Registration Code: ${payload.registrationCode}`;
  const userText = [
    `Welcome to Notutorr, ${payload.name}!`,
    '',
    'Your Notutorr Study Space account has been successfully registered.',
    `Your Official Registration Code: ${payload.registrationCode}`,
    '',
    `Target Exam: UPSC CSE ${payload.targetYear || 2027}`,
    `Optional Subject: ${payload.optionalSubject || 'PSIR'}`,
    '',
    `Open Study Space: ${appUrl}/app`,
    '',
    'Best wishes for your UPSC preparation,',
    'Team Notutorr',
  ].join('\n');

  const userHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #0b1120; color: #e2e8f0; border-radius: 16px; border: 1px solid #1e293b;">
      <p style="margin:0; font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#2dd4bf; font-weight:700;">NOTUTORR • THE LEARNING ECOSYSTEM</p>
      <h1 style="margin:8px 0 12px; font-size:22px; color:#ffffff;">Welcome to Notutorr Study Space, ${payload.name}!</h1>
      <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#cbd5e1;">
        Your registration is complete. Keep your unique Notutorr Registration Code safe for mentorship, support, and academic records.
      </p>
      <div style="background:#0f172a; border:1px solid #1e3a5f; border-radius:12px; padding:18px; text-align:center; margin-bottom:22px;">
        <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8; margin-bottom:6px;">Your Registration Code</div>
        <div style="font-family:monospace; font-size:24px; font-weight:800; letter-spacing:0.08em; color:#38bdf8;">${payload.registrationCode}</div>
      </div>
      <div style="font-size:13px; color:#94a3b8; margin-bottom:22px;">
        <div><strong style="color:#e2e8f0;">Target Attempt:</strong> UPSC CSE ${payload.targetYear || 2027}</div>
        <div style="margin-top:4px;"><strong style="color:#e2e8f0;">Optional Subject:</strong> ${payload.optionalSubject || 'PSIR'}</div>
      </div>
      <a href="${appUrl}/app" style="display:inline-block; background:#0d9488; color:#ffffff; text-decoration:none; padding:12px 22px; border-radius:10px; font-weight:600; font-size:14px;">Launch Notutorr Study Space</a>
      <p style="margin:22px 0 0; font-size:12px; color:#64748b;">
        If you did not create this account, please contact Notutorr support.
      </p>
    </div>
  `;

  // Send sequentially (not Promise.all) so Hostinger SMTP never drops a concurrent connection from the same mailbox
  const userEmail = await sendEmail({
    to: payload.email,
    subject: userSubject,
    html: userHtml,
    text: userText,
  });

  const adminEmail = adminRecipient
    ? await sendEmail({
        to: adminRecipient,
        subject: adminSubject,
        html: adminHtml,
        text: adminText,
      })
    : ({
        sent: false,
        provider: 'none',
        reason: 'ADMIN_NOTIFY_EMAIL not configured',
      } as EmailSendResult);

  if (!adminEmail.sent || !userEmail.sent) {
    console.log(
      `[Registration Mailer] Code=${payload.registrationCode} | Admin=${adminEmail.sent ? 'sent' : adminEmail.reason} | User=${userEmail.sent ? 'sent' : userEmail.reason}`
    );
  }

  return { adminEmail, userEmail };
}

export async function sendPasswordRecoveryEmail(payload: {
  to: string;
  name: string;
  tempCredential: string;
  expiresMinutes: number;
}): Promise<EmailSendResult> {
  const appUrl = (process.env.APP_URL || 'https://www.notutorr.com').replace(/\/+$/, '');
  const subject = 'Notutorr Password Recovery — Single-Use Login Credential';
  const text = [
    `Hello ${payload.name || 'Aspirant'},`,
    '',
    'We received a request to recover access to your Notutorr Study Space account.',
    `Single-Use Temporary Credential: ${payload.tempCredential}`,
    `Valid For: ${payload.expiresMinutes} minutes (single use only)`,
    '',
    `Sign in at ${appUrl}/app using this temporary credential. You will be required to set a new password immediately after signing in.`,
    '',
    'If you did not request this, you can safely ignore this email—your existing password remains unchanged until this credential is used.',
    '',
    'Team Notutorr',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #081226; color: #e2e8f0; border-radius: 16px; border: 1px solid #1e3a5f;">
      <p style="margin:0; font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#38bdf8; font-weight:700;">NOTUTORR SECURITY</p>
      <h2 style="margin:8px 0 12px; font-size:20px; color:#ffffff;">Single-Use Temporary Login Credential</h2>
      <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#cbd5e1;">
        Hello ${payload.name || 'Aspirant'}, use the single-use credential below to sign in to your Notutorr account. It expires in <strong>${payload.expiresMinutes} minutes</strong> and works only once.
      </p>
      <div style="background:#0f172a; border:1px solid #2563eb; border-radius:12px; padding:16px; text-align:center; margin-bottom:18px;">
        <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8; margin-bottom:6px;">Temporary Login Credential</div>
        <div style="font-family:monospace; font-size:22px; font-weight:800; letter-spacing:0.08em; color:#38bdf8;">${payload.tempCredential}</div>
      </div>
      <p style="margin:0 0 18px; font-size:13px; line-height:1.6; color:#fbbf24;">
        For your account protection, you will be required to set a new password immediately after signing in.
      </p>
      <a href="${appUrl}/app" style="display:inline-block; background:#1677F8; color:#ffffff; text-decoration:none; padding:11px 20px; border-radius:10px; font-weight:600; font-size:13px;">Sign In to Notutorr</a>
      <p style="margin:20px 0 0; font-size:12px; color:#64748b;">
        If you did not request password recovery, you can ignore this email safely.
      </p>
    </div>
  `;

  return sendEmail({
    to: payload.to,
    subject,
    html,
    text,
  });
}

export async function sendGmailLoginOtpEmail(payload: {
  to: string;
  otp: string;
  expiresMinutes: number;
  isExistingUser: boolean;
}): Promise<EmailSendResult> {
  const actionLabel = payload.isExistingUser ? 'Sign In' : 'Create Your Account';
  const subject = `${payload.otp} is your Notutorr Gmail Verification OTP`;

  const text = [
    'Hello Aspirant,',
    '',
    `Your Notutorr verification OTP to ${actionLabel.toLowerCase()} is: ${payload.otp}`,
    `This code expires in ${payload.expiresMinutes} minutes and can only be used once.`,
    '',
    'Never share this OTP with anyone. If you did not request this code, you can ignore this email safely.',
    '',
    'Team Notutorr',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #081226; color: #e2e8f0; border-radius: 16px; border: 1px solid #1e3a5f;">
      <p style="margin:0; font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#38bdf8; font-weight:700;">NOTUTORR · GMAIL VERIFICATION</p>
      <h2 style="margin:8px 0 12px; font-size:20px; color:#ffffff;">${actionLabel} with Gmail</h2>
      <p style="margin:0 0 18px; font-size:14px; line-height:1.6; color:#cbd5e1;">
        Enter the 6-digit verification code below on Notutorr. This code is valid for <strong>${payload.expiresMinutes} minutes</strong> and works only once.
      </p>
      <div style="background:#0f172a; border:1px solid #2563eb; border-radius:12px; padding:18px; text-align:center; margin-bottom:18px;">
        <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#94a3b8; margin-bottom:6px;">Your 6-Digit OTP</div>
        <div style="font-family:monospace; font-size:30px; font-weight:800; letter-spacing:0.25em; color:#38bdf8;">${payload.otp}</div>
      </div>
      <p style="margin:0; font-size:12px; color:#64748b;">
        For your security, never share this OTP with anyone. If you did not request this login, simply ignore this email.
      </p>
    </div>
  `;

  return sendEmail({
    to: payload.to,
    subject,
    html,
    text,
  });
}
