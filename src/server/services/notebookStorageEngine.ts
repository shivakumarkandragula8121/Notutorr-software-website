import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';

const EPHEMERAL_URL_SECRET = crypto.randomBytes(32).toString('hex');

function getUrlSigningSecret(): string {
  return (
    process.env.NOTEBOOK_URL_SECRET ||
    process.env.STUDENT_TOKEN_SECRET ||
    process.env.ADMIN_TOKEN_SECRET ||
    EPHEMERAL_URL_SECRET
  );
}

/**
 * Persistent private file storage outside Hostinger versioned hbuilds folders so deploys never wipe student uploads.
 */
export function getNotebookStorageRoot(): string {
  const baseDir =
    process.env.NOTUTORR_DATA_DIR ||
    (process.cwd().includes('hbuilds')
      ? path.join(os.tmpdir(), 'notutorr-data')
      : path.resolve(process.cwd(), 'data'));
  const root = path.join(baseDir, 'notebook-private');
  fs.mkdirSync(root, { recursive: true });
  return root;
}

export const NOTEBOOK_MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export function validateNotebookFile(
  fileName: string,
  buffer: Buffer,
  declaredMime?: string
): { ok: true; ext: string; cleanName: string; mimeType: string; kind: 'pdf' | 'docx' | 'image' } | { ok: false; message: string } {
  const cleanName = path.basename(String(fileName || 'file')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = cleanName.split('.').pop()?.toLowerCase() || '';

  if (!NOTEBOOK_MIME_BY_EXT[ext]) {
    return {
      ok: false,
      message: `Unsupported file format (.${ext || 'unknown'}). Allowed: PDF, DOCX, DOC, PNG, JPG, JPEG, WEBP.`,
    };
  }
  if (!buffer || buffer.length === 0) {
    return { ok: false, message: 'Uploaded file is empty.' };
  }

  // Magic-byte verification so executable or spoofed files cannot slip past extension checks
  if (ext === 'pdf') {
    const head = buffer.subarray(0, 5).toString('ascii');
    if (head !== '%PDF-') {
      return { ok: false, message: 'Invalid PDF file header.' };
    }
    return { ok: true, ext, cleanName, mimeType: 'application/pdf', kind: 'pdf' };
  }

  if (ext === 'png') {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47;
    if (!isPng) return { ok: false, message: 'Invalid PNG image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/png', kind: 'image' };
  }

  if (ext === 'jpg' || ext === 'jpeg') {
    const isJpg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!isJpg) return { ok: false, message: 'Invalid JPEG image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/jpeg', kind: 'image' };
  }

  if (ext === 'webp') {
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp) return { ok: false, message: 'Invalid WEBP image signature.' };
    return { ok: true, ext, cleanName, mimeType: 'image/webp', kind: 'image' };
  }

  if (ext === 'docx') {
    const isZip = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b;
    if (!isZip) return { ok: false, message: 'Invalid DOCX archive signature.' };
    return {
      ok: true,
      ext,
      cleanName,
      mimeType: NOTEBOOK_MIME_BY_EXT.docx,
      kind: 'docx',
    };
  }

  // Legacy .doc OLE compound binary
  const isOle =
    buffer.length >= 4 &&
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0;
  if (!isOle) {
    return { ok: false, message: 'Invalid DOC binary signature.' };
  }
  return {
    ok: true,
    ext,
    cleanName,
    mimeType: declaredMime || NOTEBOOK_MIME_BY_EXT.doc,
    kind: 'docx',
  };
}

export async function storeNotebookPrivateFile(
  userId: string,
  attachmentId: string,
  cleanName: string,
  buffer: Buffer,
  mimeType: string
): Promise<{ storageProvider: 'supabase' | 'local'; storageKey: string }> {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const storageKey = `${safeUser}/${attachmentId}-${cleanName}`;

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const bucket = process.env.SUPABASE_NOTEBOOK_BUCKET || 'notebook-private';
    try {
      const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          'Content-Type': mimeType,
          'x-upsert': 'true',
        },
        body: new Uint8Array(buffer),
      });
      if (uploadRes.ok) {
        return { storageProvider: 'supabase', storageKey };
      }
    } catch {
      // Fallback safely to persistent private disk storage
    }
  }

  const root = getNotebookStorageRoot();
  const targetPath = path.resolve(root, storageKey);
  if (!targetPath.startsWith(root)) {
    throw new Error('Invalid storage path.');
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, buffer);
  return { storageProvider: 'local', storageKey };
}

export async function readNotebookPrivateFile(
  storageProvider: string,
  storageKey: string
): Promise<Buffer | null> {
  if (storageProvider === 'supabase') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const bucket = process.env.SUPABASE_NOTEBOOK_BUCKET || 'notebook-private';
      const resp = await fetch(`${supabaseUrl}/storage/v1/object/authenticated/${bucket}/${storageKey}`, {
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      });
      if (resp.ok) {
        const arr = await resp.arrayBuffer();
        return Buffer.from(arr);
      }
    }
  }

  const root = getNotebookStorageRoot();
  const targetPath = path.resolve(root, storageKey);
  if (!targetPath.startsWith(root) || !fs.existsSync(targetPath)) {
    return null;
  }
  return fs.readFileSync(targetPath);
}

export async function deleteNotebookPrivateFile(storageProvider: string, storageKey: string): Promise<void> {
  if (!storageKey) return;
  if (storageProvider === 'supabase') {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const bucket = process.env.SUPABASE_NOTEBOOK_BUCKET || 'notebook-private';
      await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${storageKey}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
        },
      }).catch(() => {});
      return;
    }
  }

  const root = getNotebookStorageRoot();
  const targetPath = path.resolve(root, storageKey);
  if (targetPath.startsWith(root) && fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

export function createSignedAttachmentToken(attachmentId: string, userId: string, ttlSeconds = 6 * 3600): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ aid: attachmentId, uid: userId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', getUrlSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySignedAttachmentToken(token: string, expectedAttachmentId: string): { uid: string } | null {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', getUrlSigningSecret()).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      !decoded ||
      decoded.aid !== expectedAttachmentId ||
      typeof decoded.uid !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { uid: decoded.uid };
  } catch {
    return null;
  }
}

export function buildSignedAttachmentUrl(attachmentId: string, userId: string, download = false): string {
  const token = createSignedAttachmentToken(attachmentId, userId);
  return `/api/notebook-system/attachments/${encodeURIComponent(attachmentId)}/file?token=${encodeURIComponent(token)}${download ? '&download=1' : ''}`;
}
