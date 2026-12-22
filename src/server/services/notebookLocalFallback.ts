import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  DEFAULT_NOTEBOOK_PLANS,
  NotebookPlanConfigRow,
} from './notebookSchema';

export interface NotebookLocalStoreData {
  plans: NotebookPlanConfigRow[];
  folders: any[];
  documents: any[];
  versions: any[];
  links: any[];
  attachments: any[];
  annotations: any[];
  templates: any[];
  usageByUser: Record<string, {
    user_id: string;
    folders_count: number;
    pages_count: number;
    files_count: number;
    links_count: number;
    storage_used_bytes: number;
    failed_uploads_count: number;
    save_errors_count: number;
    last_error_message: string;
    updated_at: string;
  }>;
  errorLogs: any[];
}

function getLocalStorePath(): string {
  const baseDir =
    process.env.NOTUTORR_DATA_DIR ||
    (process.cwd().includes('hbuilds')
      ? path.join(os.tmpdir(), 'notutorr-data')
      : path.resolve(process.cwd(), 'data'));
  fs.mkdirSync(baseDir, { recursive: true });
  return path.join(baseDir, 'notebook_local_store.json');
}

function createInitialStore(): NotebookLocalStoreData {
  return {
    plans: JSON.parse(JSON.stringify(DEFAULT_NOTEBOOK_PLANS)),
    folders: [],
    documents: [],
    versions: [],
    links: [],
    attachments: [],
    annotations: [],
    templates: [
      {
        id: 'nbtmpl-gs-answer',
        title: 'UPSC Mains GS Answer Framework (Intro · Body · Conclusion)',
        category: 'Mains Answer Writing',
        description: 'Structured 150/250-word template with context intro, multi-dimensional body headings, committees/articles, and way forward.',
        html_content:
          '<h2>Question / Topic</h2><p></p><h3>1. Introduction (Context / Data / Constitutional Basis)</h3><p></p><h3>2. Core Dimensions (Political · Economic · Social · Ethical)</h3><ul><li><p></p></li></ul><h3>3. Challenges &amp; Way Forward</h3><p></p><h3>4. Balanced Conclusion</h3><p></p>',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 'nbtmpl-ca-note',
        title: 'Current Affairs Syllabus Linkage Note',
        category: 'Current Affairs',
        description: 'Map daily news to GS Paper, Prelims facts, Mains arguments, and PYQ trends.',
        html_content:
          '<h2>News Headline &amp; Source</h2><p></p><h3>UPSC Syllabus Mapping (GS Paper &amp; Topic)</h3><p></p><h3>Key Prelims Facts</h3><ul><li><p></p></li></ul><h3>Mains Analysis (Pros / Cons / Committees)</h3><p></p>',
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ],
    usageByUser: {},
    errorLogs: [],
  };
}

class NotebookLocalFallbackStore {
  private cache: NotebookLocalStoreData | null = null;

  private load(): NotebookLocalStoreData {
    if (this.cache) return this.cache;
    const file = getLocalStorePath();
    if (fs.existsSync(file)) {
      try {
        const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
        const parsed = JSON.parse(raw);
        const initial = createInitialStore();
        this.cache = {
          ...initial,
          ...parsed,
          plans: Array.isArray(parsed.plans) && parsed.plans.length === 4 ? parsed.plans : initial.plans,
        };
        return this.cache!;
      } catch {
        // fall through to fresh store
      }
    }
    this.cache = createInitialStore();
    this.save(this.cache);
    return this.cache;
  }

  private save(data: NotebookLocalStoreData): void {
    this.cache = data;
    const file = getLocalStorePath();
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, file);
  }

  public read<T>(fn: (data: NotebookLocalStoreData) => T): T {
    return fn(this.load());
  }

  public write<T>(fn: (data: NotebookLocalStoreData) => T): T {
    const data = this.load();
    const result = fn(data);
    this.save(data);
    return result;
  }
}

export const notebookLocalStore = new NotebookLocalFallbackStore();
