import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';

const DATA_DIR =
  process.env.NOTUTORR_DATA_DIR ||
  (process.cwd().includes('hbuilds') ? path.join(os.tmpdir(), 'notutorr-data') : path.resolve(process.cwd(), 'data'));
const SECRETS_FILE = path.join(DATA_DIR, '.notutorr_token_secrets.json');

interface PersistedHostSecrets {
  adminSecret: string;
  studentSecret: string;
}

let cachedSecrets: PersistedHostSecrets | null = null;

function loadOrCreateHostSecrets(): PersistedHostSecrets {
  if (cachedSecrets) return cachedSecrets;

  try {
    if (fs.existsSync(SECRETS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf-8'));
      if (parsed?.adminSecret && parsed?.studentSecret) {
        cachedSecrets = {
          adminSecret: String(parsed.adminSecret),
          studentSecret: String(parsed.studentSecret),
        };
        return cachedSecrets;
      }
    }
  } catch {
    // Re-generate below if unreadable
  }

  const generated: PersistedHostSecrets = {
    adminSecret: crypto.randomBytes(32).toString('hex'),
    studentSecret: crypto.randomBytes(32).toString('hex'),
  };

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const fd = fs.openSync(SECRETS_FILE, 'wx', 0o600);
    try {
      fs.writeSync(fd, JSON.stringify(generated, null, 2), 0, 'utf-8');
    } finally {
      fs.closeSync(fd);
    }
    cachedSecrets = generated;
    return cachedSecrets;
  } catch {
    // Another worker may have just created SECRETS_FILE concurrently
    try {
      const parsed = JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf-8'));
      if (parsed?.adminSecret && parsed?.studentSecret) {
        cachedSecrets = {
          adminSecret: String(parsed.adminSecret),
          studentSecret: String(parsed.studentSecret),
        };
        return cachedSecrets;
      }
    } catch {
      // Fallback to in-process secret if disk is read-only
    }
  }

  cachedSecrets = generated;
  return cachedSecrets;
}

export function getHostAdminSigningSecret(): string {
  const envAdmin = (process.env.ADMIN_TOKEN_SECRET || '').trim();
  if (envAdmin) return envAdmin;
  return loadOrCreateHostSecrets().adminSecret;
}

export function getHostStudentSigningSecret(): string {
  const envStudent = (process.env.STUDENT_TOKEN_SECRET || '').trim();
  if (envStudent) return envStudent;
  const envAdmin = (process.env.ADMIN_TOKEN_SECRET || '').trim();
  const base = envAdmin || loadOrCreateHostSecrets().studentSecret;
  return crypto.createHmac('sha256', base).update('notutorr-student-token-domain-v1').digest('hex');
}
