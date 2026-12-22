import { getPool, isPostgresConfigured, setPostgresReachable } from '../database/pgAdapter';

export interface NotebookPlanFeatureFlags {
  notebookEnabled: boolean;
  richTextBasic: boolean;
  richTextFull: boolean;
  docxImport: boolean;
  pdfViewer: boolean;
  imageInsert: boolean;
  templates: boolean;
  advancedTemplates: boolean;
  premiumTemplates: boolean;
  advancedSearch: boolean;
  aiAssistanceBasic: boolean;
  aiAssistanceAdvanced: boolean;
}

export interface NotebookPlanConfigRow {
  tier: 'Free' | 'Basic' | 'Pro' | 'Premium';
  display_name: string;
  max_folders: number;
  max_pages: number;
  max_storage_bytes: number;
  max_files: number;
  max_file_size_bytes: number;
  max_video_links: number;
  features_json: NotebookPlanFeatureFlags;
  updated_at?: string;
}

export const DEFAULT_NOTEBOOK_PLANS: NotebookPlanConfigRow[] = [
  {
    tier: 'Free',
    display_name: 'Free Plan',
    max_folders: 5,
    max_pages: 20,
    max_storage_bytes: 100 * 1024 * 1024, // 100 MB
    max_files: 10,
    max_file_size_bytes: 10 * 1024 * 1024, // 10 MB
    max_video_links: 5,
    features_json: {
      notebookEnabled: true,
      richTextBasic: true,
      richTextFull: false,
      docxImport: false,
      pdfViewer: true,
      imageInsert: true,
      templates: false,
      advancedTemplates: false,
      premiumTemplates: false,
      advancedSearch: false,
      aiAssistanceBasic: false,
      aiAssistanceAdvanced: false,
    },
  },
  {
    tier: 'Basic',
    display_name: 'Essential Plan',
    max_folders: 50,
    max_pages: 500,
    max_storage_bytes: 2 * 1024 * 1024 * 1024, // 2 GB
    max_files: 200,
    max_file_size_bytes: 25 * 1024 * 1024, // 25 MB
    max_video_links: 100,
    features_json: {
      notebookEnabled: true,
      richTextBasic: true,
      richTextFull: true,
      docxImport: true,
      pdfViewer: true,
      imageInsert: true,
      templates: true,
      advancedTemplates: false,
      premiumTemplates: false,
      advancedSearch: false,
      aiAssistanceBasic: false,
      aiAssistanceAdvanced: false,
    },
  },
  {
    tier: 'Pro',
    display_name: 'Pro Scholar Plan',
    max_folders: 200,
    max_pages: 2000,
    max_storage_bytes: 10 * 1024 * 1024 * 1024, // 10 GB
    max_files: 1000,
    max_file_size_bytes: 50 * 1024 * 1024, // 50 MB
    max_video_links: 500,
    features_json: {
      notebookEnabled: true,
      richTextBasic: true,
      richTextFull: true,
      docxImport: true,
      pdfViewer: true,
      imageInsert: true,
      templates: true,
      advancedTemplates: true,
      premiumTemplates: false,
      advancedSearch: true,
      aiAssistanceBasic: true,
      aiAssistanceAdvanced: false,
    },
  },
  {
    tier: 'Premium',
    display_name: 'Premium Officer Plan',
    max_folders: 500,
    max_pages: 5000,
    max_storage_bytes: 25 * 1024 * 1024 * 1024, // 25 GB
    max_files: 2500,
    max_file_size_bytes: 100 * 1024 * 1024, // 100 MB
    max_video_links: 2000,
    features_json: {
      notebookEnabled: true,
      richTextBasic: true,
      richTextFull: true,
      docxImport: true,
      pdfViewer: true,
      imageInsert: true,
      templates: true,
      advancedTemplates: true,
      premiumTemplates: true,
      advancedSearch: true,
      aiAssistanceBasic: true,
      aiAssistanceAdvanced: true,
    },
  },
];

let schemaInitPromise: Promise<void> | null = null;

/**
 * Ensures Notebook PostgreSQL tables, columns, indexes, and default plan rows exist.
 * Idempotent and safe across concurrent requests.
 */
export async function ensureNotebookSchema(): Promise<boolean> {
  if (!isPostgresConfigured()) return false;
  if (schemaInitPromise) {
    try {
      await schemaInitPromise;
      return true;
    } catch {
      return false;
    }
  }

  schemaInitPromise = (async () => {
    const p = getPool();
    await p.query('SELECT 1');
    setPostgresReachable(true);
    await p.query(`
      ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS last_edited_device TEXT NOT NULL DEFAULT '';
      ALTER TABLE notebook_documents ADD COLUMN IF NOT EXISTS attachment_id TEXT NOT NULL DEFAULT '';
      ALTER TABLE notebook_document_versions ADD COLUMN IF NOT EXISTS word_count INTEGER NOT NULL DEFAULT 0;

      CREATE TABLE IF NOT EXISTS notebook_plans (
        tier TEXT PRIMARY KEY,
        display_name TEXT NOT NULL,
        max_folders INTEGER NOT NULL,
        max_pages INTEGER NOT NULL,
        max_storage_bytes BIGINT NOT NULL,
        max_files INTEGER NOT NULL,
        max_file_size_bytes BIGINT NOT NULL,
        max_video_links INTEGER NOT NULL,
        features_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notebook_attachments (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        page_id TEXT,
        file_name TEXT NOT NULL,
        mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
        file_size_bytes BIGINT NOT NULL DEFAULT 0,
        storage_provider TEXT NOT NULL DEFAULT 'local',
        storage_key TEXT NOT NULL,
        is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notebook_links (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        folder_id TEXT REFERENCES notebook_explorer_folders(id) ON DELETE SET NULL,
        page_id TEXT,
        url TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        platform TEXT NOT NULL DEFAULT 'web',
        thumbnail_url TEXT NOT NULL DEFAULT '',
        is_starred BOOLEAN NOT NULL DEFAULT FALSE,
        is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
        deleted_at TIMESTAMPTZ,
        last_opened_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notebook_usage (
        user_id TEXT PRIMARY KEY,
        folders_count INTEGER NOT NULL DEFAULT 0,
        pages_count INTEGER NOT NULL DEFAULT 0,
        files_count INTEGER NOT NULL DEFAULT 0,
        links_count INTEGER NOT NULL DEFAULT 0,
        storage_used_bytes BIGINT NOT NULL DEFAULT 0,
        failed_uploads_count INTEGER NOT NULL DEFAULT 0,
        save_errors_count INTEGER NOT NULL DEFAULT 0,
        last_error_message TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS notebook_error_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        target_name TEXT NOT NULL DEFAULT '',
        error_message TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_nb_folders_user_parent ON notebook_explorer_folders(user_id, is_deleted, parent_id, sort_order);
      CREATE INDEX IF NOT EXISTS idx_nb_docs_user_folder ON notebook_documents(user_id, is_deleted, folder_id, updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_nb_attachments_user ON notebook_attachments(user_id, is_deleted, page_id);
      CREATE INDEX IF NOT EXISTS idx_nb_links_user ON notebook_links(user_id, is_deleted, folder_id, updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_nb_versions_doc ON notebook_document_versions(document_id, user_id, version_number DESC);
      CREATE INDEX IF NOT EXISTS idx_nb_errors_created ON notebook_error_logs(created_at DESC);
    `);

    for (const plan of DEFAULT_NOTEBOOK_PLANS) {
      await p.query(
        `INSERT INTO notebook_plans (
           tier, display_name, max_folders, max_pages, max_storage_bytes,
           max_files, max_file_size_bytes, max_video_links, features_json
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
         ON CONFLICT (tier) DO NOTHING`,
        [
          plan.tier,
          plan.display_name,
          plan.max_folders,
          plan.max_pages,
          plan.max_storage_bytes,
          plan.max_files,
          plan.max_file_size_bytes,
          plan.max_video_links,
          JSON.stringify(plan.features_json),
        ]
      );
    }
  })().catch((err) => {
    schemaInitPromise = null;
    setPostgresReachable(false);
    throw err;
  });

  try {
    await schemaInitPromise;
    return true;
  } catch {
    return false;
  }
}
