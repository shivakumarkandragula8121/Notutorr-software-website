import {
  NotebookFolder,
  NotebookPage,
  NotebookBlock,
  NotebookAttachment,
  NotebookBookmark,
  NotebookRevision,
  StudyResourceItem,
  BlockType,
  PageLayoutSettings,
} from '../types/notebook';
import { apiClient } from './apiClient';

const FOLDERS_STORAGE_KEY = 'notutorr_notebook_folders_v4';
const PAGES_STORAGE_KEY = 'notutorr_notebook_pages_v4';
const BLOCKS_STORAGE_KEY = 'notutorr_notebook_blocks_v4';
const REVISIONS_STORAGE_KEY = 'notutorr_notebook_revisions_v4';
const RESOURCES_STORAGE_KEY = 'notutorr_notebook_resources_v4';

export const DEFAULT_LAYOUT_SETTINGS: PageLayoutSettings = {
  fontFamily: 'sans',
  baseFontSize: 'base',
  lineSpacing: 'normal',
  canvasWidth: 'normal',
  margins: 'normal',
  a4Simulation: false,
};

class NotebookStorageService {
  private syncTimer: ReturnType<typeof setTimeout> | null = null;

  async hydrateFromBackend(): Promise<void> {
    try {
      const res = await apiClient.get<{ success: boolean; data: any }>('/notebooks/bundle');
      const data = res?.data;
      if (!data) return;
      if (Array.isArray(data.folders) && data.folders.length > 0) {
        localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(data.folders));
      }
      if (Array.isArray(data.pages) && data.pages.length > 0) {
        localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(data.pages));
      }
      if (Array.isArray(data.blocks) && data.blocks.length > 0) {
        const blocksMap: Record<string, NotebookBlock[]> = {};
        for (const blk of data.blocks) {
          if (!blocksMap[blk.pageId]) blocksMap[blk.pageId] = [];
          blocksMap[blk.pageId].push(blk);
        }
        localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(blocksMap));
      }
      if (Array.isArray(data.resources) && data.resources.length > 0) {
        localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(data.resources));
      }
    } catch {
      // Backend optional in offline/local mode
    }
  }

  private scheduleSync(): void {
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      const blocksMap = this.getAllBlocksMap();
      const allBlocks = Object.values(blocksMap).flat();
      let resources: StudyResourceItem[] = [];
      try {
        const rawRes = localStorage.getItem(RESOURCES_STORAGE_KEY);
        if (rawRes) resources = JSON.parse(rawRes);
      } catch {}
      apiClient
        .put('/notebooks/sync', {
          folders: this.getFolders(),
          pages: this.getPages(),
          blocks: allBlocks,
          resources,
        })
        .catch(() => {});
    }, 600);
  }

  // ==================== FOLDERS ====================
  getFolders(): NotebookFolder[] {
    try {
      const raw = localStorage.getItem(FOLDERS_STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to load notebook folders', e);
      return [];
    }
  }

  saveFolders(folders: NotebookFolder[]): void {
    try {
      localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
      this.scheduleSync();
    } catch (e) {
      console.error('Failed to save notebook folders', e);
    }
  }

  createFolder(
    name: string,
    parentFolderId: string | null = null,
    icon: string = '📁',
    color?: string
  ): NotebookFolder {
    const folders = this.getFolders();
    const newFolder: NotebookFolder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: 'aspirant-current',
      parentFolderId,
      name: name.trim() || 'New Folder',
      position: folders.filter((f) => f.parentFolderId === parentFolderId).length,
      icon,
      color: color || '#2563EB',
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    folders.push(newFolder);
    this.saveFolders(folders);
    return newFolder;
  }

  updateFolder(id: string, updates: Partial<NotebookFolder>): NotebookFolder | null {
    const folders = this.getFolders();
    const idx = folders.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    folders[idx] = {
      ...folders[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveFolders(folders);
    return folders[idx];
  }

  deleteFolder(folderId: string): void {
    const folders = this.getFolders();
    // Recursively find all descendant folder IDs
    const toDeleteIds = new Set<string>([folderId]);
    let added = true;
    while (added) {
      added = false;
      folders.forEach((f) => {
        if (f.parentFolderId && toDeleteIds.has(f.parentFolderId) && !toDeleteIds.has(f.id)) {
          toDeleteIds.add(f.id);
          added = true;
        }
      });
    }

    const remainingFolders = folders.filter((f) => !toDeleteIds.has(f.id));
    this.saveFolders(remainingFolders);

    // Unassign or delete pages in these folders
    const pages = this.getPages();
    const updatedPages = pages.map((p) => {
      if (p.folderId && toDeleteIds.has(p.folderId)) {
        return { ...p, folderId: null, updatedAt: new Date().toISOString() };
      }
      return p;
    });
    this.savePages(updatedPages);
  }

  duplicateFolder(folderId: string): NotebookFolder | null {
    const folders = this.getFolders();
    const target = folders.find((f) => f.id === folderId);
    if (!target) return null;

    const newFolder: NotebookFolder = {
      ...target,
      id: `folder-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: `${target.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    folders.push(newFolder);
    this.saveFolders(folders);

    // Duplicate pages inside folder
    const pages = this.getPages();
    const pagesToDup = pages.filter((p) => p.folderId === folderId && !p.isTrash);
    pagesToDup.forEach((p) => {
      const dupPage = this.createPage(`${p.title} (Copy)`, newFolder.id);
      const blocks = this.getBlocks(p.id);
      this.saveBlocks(
        dupPage.id,
        blocks.map((b) => ({
          ...b,
          id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
          pageId: dupPage.id,
        }))
      );
    });

    return newFolder;
  }

  // ==================== PAGES / DOCUMENTS ====================
  getPages(): NotebookPage[] {
    try {
      const raw = localStorage.getItem(PAGES_STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to load notebook pages', e);
      return [];
    }
  }

  savePages(pages: NotebookPage[]): void {
    try {
      localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(pages));
      this.scheduleSync();
    } catch (e) {
      console.error('Failed to save notebook pages', e);
    }
  }

  getPageById(id: string): NotebookPage | null {
    const pages = this.getPages();
    return pages.find((p) => p.id === id) || null;
  }

  createPage(
    title: string = '',
    folderId: string | null = null,
    initialBlocks?: NotebookBlock[],
    importedSource?: NotebookPage['importedSource']
  ): NotebookPage {
    const pages = this.getPages();
    const now = new Date().toISOString();
    const newPage: NotebookPage = {
      id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: 'aspirant-current',
      folderId,
      title: title.trim(),
      tags: [],
      isFavorite: false,
      isPinned: false,
      isTrash: false,
      wordCount: 0,
      readingTimeMinutes: 0,
      layoutSettings: { ...DEFAULT_LAYOUT_SETTINGS },
      importedSource,
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    };

    pages.unshift(newPage);
    this.savePages(pages);

    // Initial blocks
    const startingBlocks: NotebookBlock[] =
      initialBlocks && initialBlocks.length > 0
        ? initialBlocks.map((b, idx) => ({ ...b, pageId: newPage.id, position: idx }))
        : [
            {
              id: `blk-${Date.now()}-init`,
              pageId: newPage.id,
              type: 'paragraph',
              content: '',
              position: 0,
              createdAt: now,
              updatedAt: now,
            },
          ];

    this.saveBlocks(newPage.id, startingBlocks);
    return newPage;
  }

  ensureInitialDocument(): NotebookPage {
    const pages = this.getPages().filter((p) => !p.isTrash);
    if (pages.length > 0) {
      return pages[0];
    }
    return this.createPage('');
  }

  updatePage(id: string, updates: Partial<NotebookPage>): NotebookPage | null {
    const pages = this.getPages();
    const idx = pages.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    pages[idx] = {
      ...pages[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.savePages(pages);
    return pages[idx];
  }

  duplicatePage(pageId: string): NotebookPage | null {
    const page = this.getPageById(pageId);
    if (!page) return null;

    const blocks = this.getBlocks(pageId);
    const newPage = this.createPage(
      page.title ? `${page.title} (Copy)` : 'Untitled (Copy)',
      page.folderId
    );

    const dupBlocks = blocks.map((b, idx) => ({
      ...b,
      id: `blk-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
      pageId: newPage.id,
      position: idx,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    this.saveBlocks(newPage.id, dupBlocks);
    this.updatePage(newPage.id, {
      icon: page.icon,
      cover: page.cover,
      tags: [...page.tags],
      wordCount: page.wordCount,
      layoutSettings: page.layoutSettings ? { ...page.layoutSettings } : undefined,
    });

    return this.getPageById(newPage.id);
  }

  moveToTrash(pageId: string): void {
    this.updatePage(pageId, {
      isTrash: true,
      deletedAt: new Date().toISOString(),
    });
  }

  restoreFromTrash(pageId: string): void {
    this.updatePage(pageId, {
      isTrash: false,
      deletedAt: null,
    });
  }

  deletePermanently(pageId: string): void {
    const pages = this.getPages();
    const filtered = pages.filter((p) => p.id !== pageId);
    this.savePages(filtered);

    // Delete blocks
    const allBlocks = this.getAllBlocksMap();
    delete allBlocks[pageId];
    localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(allBlocks));
  }

  emptyTrash(): void {
    const pages = this.getPages();
    const trashPages = pages.filter((p) => p.isTrash);
    const remaining = pages.filter((p) => !p.isTrash);
    this.savePages(remaining);

    const allBlocks = this.getAllBlocksMap();
    trashPages.forEach((p) => {
      delete allBlocks[p.id];
    });
    localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(allBlocks));
  }

  toggleFavoritePage(pageId: string): void {
    const p = this.getPageById(pageId);
    if (p) {
      this.updatePage(pageId, { isFavorite: !p.isFavorite });
    }
  }

  movePage(pageId: string, targetFolderId: string | null): void {
    this.updatePage(pageId, { folderId: targetFolderId });
  }

  // ==================== BLOCKS ====================
  private getAllBlocksMap(): Record<string, NotebookBlock[]> {
    try {
      const raw = localStorage.getItem(BLOCKS_STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse blocks map', e);
      return {};
    }
  }

  getBlocks(pageId: string): NotebookBlock[] {
    const map = this.getAllBlocksMap();
    const blocks = map[pageId];
    if (blocks && Array.isArray(blocks) && blocks.length > 0) {
      return blocks;
    }
    // Return single blank paragraph if none exist
    const blank: NotebookBlock = {
      id: `blk-${Date.now()}-init`,
      pageId,
      type: 'paragraph',
      content: '',
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return [blank];
  }

  saveBlocks(pageId: string, blocks: NotebookBlock[]): void {
    try {
      const map = this.getAllBlocksMap();
      map[pageId] = blocks;
      localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(map));

      // Calculate word count
      const totalWords = blocks.reduce((acc, b) => {
        const text = b.content || '';
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        return acc + words;
      }, 0);

      const readingTime = Math.max(1, Math.ceil(totalWords / 200));

      this.updatePage(pageId, {
        wordCount: totalWords,
        readingTimeMinutes: totalWords > 0 ? readingTime : 0,
      });
      this.scheduleSync();
    } catch (e) {
      console.error('Failed to save blocks for page', pageId, e);
    }
  }

  // ==================== REVISIONS ====================
  createRevisionSnapshot(pageId: string, summary: string = 'Autosaved version'): NotebookRevision {
    const page = this.getPageById(pageId);
    const blocks = this.getBlocks(pageId);
    const rev: NotebookRevision = {
      id: `rev-${Date.now()}`,
      pageId,
      userId: 'aspirant-current',
      pageTitle: page?.title || 'Untitled',
      blocksSnapshot: blocks,
      createdAt: new Date().toISOString(),
      summary,
    };

    try {
      const raw = localStorage.getItem(REVISIONS_STORAGE_KEY);
      const revs: NotebookRevision[] = raw ? JSON.parse(raw) : [];
      revs.unshift(rev);
      // Keep last 40 revisions
      localStorage.setItem(REVISIONS_STORAGE_KEY, JSON.stringify(revs.slice(0, 40)));
    } catch (e) {
      console.error('Failed to save revision', e);
    }

    return rev;
  }

  getRevisions(pageId: string): NotebookRevision[] {
    try {
      const raw = localStorage.getItem(REVISIONS_STORAGE_KEY);
      if (!raw) return [];
      const revs: NotebookRevision[] = JSON.parse(raw);
      return revs.filter((r) => r.pageId === pageId);
    } catch (e) {
      return [];
    }
  }

  // ==================== SEARCH ====================
  searchAll(query: string): {
    matchingPages: NotebookPage[];
    matchingFolders: NotebookFolder[];
    matchingBlocks: { page: NotebookPage; block: NotebookBlock }[];
  } {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { matchingPages: [], matchingFolders: [], matchingBlocks: [] };
    }

    const pages = this.getPages().filter((p) => !p.isTrash);
    const folders = this.getFolders();
    const blocksMap = this.getAllBlocksMap();

    const matchingFolders = folders.filter((f) => f.name.toLowerCase().includes(q));

    const matchingPages = pages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
    );

    const matchingBlocks: { page: NotebookPage; block: NotebookBlock }[] = [];
    pages.forEach((page) => {
      const blocks = blocksMap[page.id] || [];
      blocks.forEach((blk) => {
        if (blk.content && blk.content.toLowerCase().includes(q)) {
          matchingBlocks.push({ page, block: blk });
        }
      });
    });

    return { matchingPages, matchingFolders, matchingBlocks };
  }

  // ==================== EXPORT UTILITIES ====================
  exportPageAsMarkdown(pageId: string): string {
    const page = this.getPageById(pageId);
    const blocks = this.getBlocks(pageId);
    const lines: string[] = [];

    if (page?.title) {
      lines.push(`# ${page.title}\n`);
    }

    blocks.forEach((b) => {
      switch (b.type) {
        case 'heading_1':
          lines.push(`\n# ${b.content}\n`);
          break;
        case 'heading_2':
          lines.push(`\n## ${b.content}\n`);
          break;
        case 'heading_3':
          lines.push(`\n### ${b.content}\n`);
          break;
        case 'bullet_list':
          lines.push(`- ${b.content}`);
          break;
        case 'numbered_list':
          lines.push(`1. ${b.content}`);
          break;
        case 'multilevel_list':
          const indent = '  '.repeat(b.properties?.multilevelLevel || 0);
          lines.push(`${indent}- ${b.content}`);
          break;
        case 'todo_list':
          lines.push(`- [${b.properties?.checked ? 'x' : ' '}] ${b.content}`);
          break;
        case 'quote':
          lines.push(`> ${b.content}`);
          break;
        case 'code':
          lines.push(`\`\`\`${b.properties?.language || ''}\n${b.content}\n\`\`\``);
          break;
        case 'divider':
          lines.push('\n---\n');
          break;
        case 'image':
          lines.push(`![${b.properties?.imageCaption || 'Image'}](${b.properties?.imageUrl || ''})`);
          break;
        case 'bookmark':
          lines.push(`[${b.properties?.bookmarkTitle || b.properties?.bookmarkUrl}](${b.properties?.bookmarkUrl})`);
          break;
        case 'table':
          if (b.properties?.tableData?.rows) {
            const rows = b.properties.tableData.rows;
            if (rows.length > 0) {
              lines.push('\n' + rows[0].map((c) => `| ${c} `).join('') + '|');
              lines.push(rows[0].map(() => '| --- ').join('') + '|');
              rows.slice(1).forEach((r) => {
                lines.push(r.map((c) => `| ${c} `).join('') + '|');
              });
              lines.push('\n');
            }
          }
          break;
        case 'columns':
          if (b.properties?.columnsData) {
            lines.push(`\n${b.properties.columnsData.col1}\n\n${b.properties.columnsData.col2}\n`);
          }
          break;
        default:
          lines.push(b.content);
          break;
      }
    });

    return lines.join('\n');
  }

  exportPageAsText(pageId: string): string {
    const page = this.getPageById(pageId);
    const blocks = this.getBlocks(pageId);
    const lines: string[] = [];

    if (page?.title) {
      lines.push(`${page.title.toUpperCase()}\n${'='.repeat(page.title.length)}\n`);
    }

    blocks.forEach((b) => {
      if (b.type === 'divider') {
        lines.push('----------------------------------------');
      } else if (b.type === 'bullet_list') {
        lines.push(`• ${b.content}`);
      } else if (b.type === 'numbered_list') {
        lines.push(`  ${b.content}`);
      } else if (b.type === 'table' && b.properties?.tableData?.rows) {
        b.properties.tableData.rows.forEach((r) => lines.push(r.join(' \t| ')));
      } else if (b.type === 'columns' && b.properties?.columnsData) {
        lines.push(`[Col 1]: ${b.properties.columnsData.col1}`);
        lines.push(`[Col 2]: ${b.properties.columnsData.col2}`);
      } else {
        lines.push(b.content);
      }
    });

    return lines.join('\n\n');
  }

  exportPageAsDocxHtml(pageId: string): string {
    const page = this.getPageById(pageId);
    const blocks = this.getBlocks(pageId);
    const title = page?.title || 'Untitled Document';

    let bodyHtml = `<h1>${title}</h1>`;
    blocks.forEach((b) => {
      switch (b.type) {
        case 'heading_1':
          bodyHtml += `<h1>${b.content}</h1>`;
          break;
        case 'heading_2':
          bodyHtml += `<h2>${b.content}</h2>`;
          break;
        case 'heading_3':
          bodyHtml += `<h3>${b.content}</h3>`;
          break;
        case 'bullet_list':
        case 'multilevel_list':
          bodyHtml += `<ul><li>${b.content}</li></ul>`;
          break;
        case 'numbered_list':
          bodyHtml += `<ol><li>${b.content}</li></ol>`;
          break;
        case 'quote':
          bodyHtml += `<blockquote style="border-left: 3px solid #2563EB; padding-left: 12px; color: #475569;">${b.content}</blockquote>`;
          break;
        case 'code':
          bodyHtml += `<pre style="background: #F1F5F9; padding: 10px; border-radius: 6px;"><code>${b.content}</code></pre>`;
          break;
        case 'divider':
          bodyHtml += `<hr style="border: none; border-top: 1px solid #E2E8F0; margin: 20px 0;" />`;
          break;
        case 'table':
          if (b.properties?.tableData?.rows) {
            bodyHtml += `<table border="1" cellpadding="6" style="border-collapse: collapse; width: 100%;">`;
            b.properties.tableData.rows.forEach((r, ri) => {
              bodyHtml += `<tr>`;
              r.forEach((c) => {
                bodyHtml += ri === 0 ? `<th style="background: #F8FAFC;">${c}</th>` : `<td>${c}</td>`;
              });
              bodyHtml += `</tr>`;
            });
            bodyHtml += `</table>`;
          }
          break;
        default:
          bodyHtml += `<p style="line-height: 1.6; margin: 8px 0;">${b.content || '&nbsp;'}</p>`;
          break;
      }
    });

    return `
      <!DOCTYPE html>
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${title}</title>
        <style>
          body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #1E293B; margin: 40px; }
          h1 { font-size: 20pt; color: #0F172A; margin-top: 16pt; margin-bottom: 6pt; }
          h2 { font-size: 15pt; color: #1E293B; margin-top: 12pt; margin-bottom: 4pt; }
          h3 { font-size: 12pt; color: #334155; margin-top: 10pt; margin-bottom: 4pt; }
          p { margin: 6pt 0; line-height: 1.5; }
        </style>
      </head>
      <body>
        ${bodyHtml}
      </body>
      </html>
    `;
  }
}

export const notebookStorage = new NotebookStorageService();
