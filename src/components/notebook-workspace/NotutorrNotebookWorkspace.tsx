import React, { useState, useEffect, useCallback } from 'react';
import { Folder, X, ArrowLeft, Download, Star, Columns, Plus } from 'lucide-react';
import {
  NotebookDocItem,
  NotebookFolderItem,
  NotebookLinkItem,
  NotebookQuotaBundle,
  notebookSystemService,
} from '../../services/notebookSystemService';
import { NotebookSidebarNav, NotebookSmartView } from './NotebookSidebarNav';
import { NotebookExplorerPane } from './NotebookExplorerPane';
import { NotebookRichEditor } from './NotebookRichEditor';
import { NotebookPdfViewer } from './NotebookPdfViewer';
import { DocxImportModal } from './DocxImportModal';
import { VideoLinkModal, NotebookLinkViewer } from './VideoLinkModal';
import { NotebookQuotaModal, QuotaModalInfo } from './NotebookQuotaModal';

interface NotutorrNotebookWorkspaceProps {
  onOpenUpgradeModal: () => void;
}

export const NotutorrNotebookWorkspace: React.FC<NotutorrNotebookWorkspaceProps> = ({
  onOpenUpgradeModal,
}) => {
  const [folders, setFolders] = useState<NotebookFolderItem[]>([]);
  const [documents, setDocuments] = useState<NotebookDocItem[]>([]);
  const [links, setLinks] = useState<NotebookLinkItem[]>([]);
  const [deletedFolders, setDeletedFolders] = useState<NotebookFolderItem[]>([]);
  const [deletedDocuments, setDeletedDocuments] = useState<NotebookDocItem[]>([]);
  const [deletedLinks, setDeletedLinks] = useState<NotebookLinkItem[]>([]);
  const [quota, setQuota] = useState<NotebookQuotaBundle | null>(null);
  const [officialTemplates, setOfficialTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Navigation State
  const [smartView, setSmartView] = useState<NotebookSmartView>('all');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active Item State (replaces center explorer so editor gets maximum space inside Notebook)
  const [activeDoc, setActiveDoc] = useState<NotebookDocItem | null>(null);
  const [activeLink, setActiveLink] = useState<NotebookLinkItem | null>(null);
  const [splitNoteDoc, setSplitNoteDoc] = useState<NotebookDocItem | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const handleOpenOrCreateSplitNote = async (folderId: string | null, sourceTitle: string) => {
    try {
      const existing = documents.find(
        (d) => (d.doc_type === 'note' || !d.doc_type) && d.title === `Notes: ${sourceTitle}`
      );
      if (existing) {
        setSplitNoteDoc(existing);
        return;
      }
      const res = await notebookSystemService.saveDocument({
        docType: 'note',
        folderId,
        title: `Notes: ${sourceTitle}`,
        htmlContent: `<h3>Study Notes — ${sourceTitle}</h3><p></p>`,
        plainText: `Study Notes — ${sourceTitle}`,
      });
      await loadTree();
      if (res.document) setSplitNoteDoc(res.document);
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  // Modals & Prompts
  const [quotaModal, setQuotaModal] = useState<QuotaModalInfo | null>(null);
  const [showDocxModal, setShowDocxModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [moveModal, setMoveModal] = useState<{ kind: 'folder' | 'document' | 'link'; item: any } | null>(null);
  const [namePrompt, setNamePrompt] = useState<{
    title: string;
    label: string;
    defaultValue: string;
    submitLabel: string;
    onConfirm: (val: string) => Promise<void>;
  } | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [toast, setToast] = useState<{ msg: string; tone?: 'info' | 'error' } | null>(null);

  const notify = (msg: string, tone: 'info' | 'error' = 'info') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 3200);
  };

  const handleQuotaOrFeatureError = useCallback((err: any) => {
    if (err?.status === 403 || err?.code === 'QUOTA_EXCEEDED' || err?.code === 'FEATURE_LOCKED') {
      const data = err.data || {};
      setQuotaModal({
        title:
          err.code === 'FEATURE_LOCKED'
            ? 'Upgrade Required for This Feature'
            : 'Notebook Plan Limit Reached',
        message: err.message || 'You have reached a limit on your current plan.',
        metric: data.metric,
        current: data.current,
        limit: data.limit,
        requiredPlanDisplay: data.requiredPlanDisplay || 'Essential Plan',
      });
      return;
    }
    notify(err?.message || 'Operation failed.', 'error');
  }, []);

  useEffect(() => {
    const onQuotaEvent = (e: Event) => {
      handleQuotaOrFeatureError((e as CustomEvent).detail);
    };
    window.addEventListener('notutorr:nb-quota-error', onQuotaEvent);
    return () => window.removeEventListener('notutorr:nb-quota-error', onQuotaEvent);
  }, [handleQuotaOrFeatureError]);

  const loadTree = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notebookSystemService.getExplorerTree();
      if (data) {
        setFolders(data.folders || []);
        setDocuments(data.documents || []);
        setLinks(data.links || []);
        setDeletedFolders(data.deletedFolders || []);
        setDeletedDocuments(data.deletedDocuments || []);
        setDeletedLinks(data.deletedLinks || []);
        if (data.quota) setQuota(data.quota);
        setOfficialTemplates(data.officialTemplates || []);
      }
    } catch (err: any) {
      notify(err?.message || 'Failed to load Notebook workspace.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  const openNameDialog = (
    title: string,
    label: string,
    defaultValue: string,
    submitLabel: string,
    onConfirm: (val: string) => Promise<void>
  ) => {
    setNameInput(defaultValue);
    setNamePrompt({ title, label, defaultValue, submitLabel, onConfirm });
  };

  // Folder Operations
  const handleCreateFolder = (parentId: string | null = smartView === 'all' ? selectedFolderId : null) => {
    openNameDialog('New Folder', 'Folder Name', '', 'Create Folder', async (val) => {
      try {
        await notebookSystemService.saveExplorerFolder({ parentId, name: val });
        notify(`Folder "${val}" created`);
        await loadTree();
      } catch (err: any) {
        handleQuotaOrFeatureError(err);
      }
    });
  };

  const handleRenameFolder = (folder: NotebookFolderItem) => {
    openNameDialog('Rename Folder', 'Folder Name', folder.name, 'Save Name', async (val) => {
      try {
        await notebookSystemService.saveExplorerFolder({
          id: folder.id,
          parentId: folder.parent_id,
          name: val,
          icon: folder.icon,
          color: folder.color,
          isStarred: folder.is_starred,
        });
        notify('Folder renamed');
        await loadTree();
      } catch (err: any) {
        handleQuotaOrFeatureError(err);
      }
    });
  };

  const handleDuplicateFolder = async (folder: NotebookFolderItem) => {
    try {
      await notebookSystemService.duplicateExplorerFolder(folder.id);
      notify(`Duplicated "${folder.name}"`);
      await loadTree();
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const handleToggleStarFolder = async (folder: NotebookFolderItem) => {
    try {
      await notebookSystemService.saveExplorerFolder({
        id: folder.id,
        parentId: folder.parent_id,
        name: folder.name,
        color: folder.color,
        isStarred: !folder.is_starred,
      });
      await loadTree();
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const handleDeleteFolder = async (folder: NotebookFolderItem, permanent = false) => {
    if (permanent && !window.confirm(`Permanently delete folder "${folder.name}"?`)) return;
    try {
      await notebookSystemService.deleteExplorerFolder(folder.id, permanent);
      if (!permanent && selectedFolderId === folder.id) setSelectedFolderId(null);
      notify(permanent ? 'Folder permanently deleted' : `Moved "${folder.name}" to Recycle Bin`);
      await loadTree();
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const handleRestoreFolder = async (folder: NotebookFolderItem) => {
    await notebookSystemService.restoreExplorerFolder(folder.id);
    notify(`Restored "${folder.name}"`);
    await loadTree();
  };

  // Document & Upload Operations
  const handleCreateNote = async () => {
    try {
      const targetFolder = smartView === 'all' ? selectedFolderId : null;
      const res = await notebookSystemService.saveDocument({
        docType: 'note',
        folderId: targetFolder,
        title: 'Untitled Study Note',
        htmlContent: '<p></p>',
        contentJson: { type: 'doc', content: [{ type: 'paragraph' }] },
        plainText: '',
        wordCount: 0,
      });
      await loadTree();
      if (res.document) {
        setActiveLink(null);
        setActiveDoc(res.document);
      }
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const handleUploadFiles = async (files: File[]) => {
    const targetFolder = smartView === 'all' ? selectedFolderId : null;
    for (const file of files) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.docx') || lower.endsWith('.doc')) {
        setShowDocxModal(true);
        notify('Use the Word Import preview window to convert .docx files cleanly.');
        continue;
      }

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read file.'));
          reader.readAsDataURL(file);
        });
        const up = await notebookSystemService.uploadFile(file.name, dataUrl, file.type);
        const isPdf = up.kind === 'pdf';
        const isImg = up.kind === 'image';

        await notebookSystemService.saveDocument({
          docType: isPdf ? 'pdf' : isImg ? 'visual' : 'file',
          folderId: targetFolder,
          title: file.name,
          attachmentId: up.attachmentId,
          fileUrl: up.fileUrl,
          fileName: up.fileName,
          fileMime: up.fileMime,
          fileSizeBytes: up.fileSizeBytes,
        });
        notify(`Uploaded "${file.name}"`);
      } catch (err: any) {
        handleQuotaOrFeatureError(err);
        break;
      }
    }
    await loadTree();
  };

  const handleOpenDocument = async (doc: NotebookDocItem) => {
    setActiveLink(null);
    setActiveDoc(doc);
    try {
      const fresh = await notebookSystemService.openDocument(doc.id);
      if (fresh) {
        setActiveDoc(fresh);
        setDocuments((prev) => prev.map((d) => (d.id === fresh.id ? fresh : d)));
      }
    } catch {
      // keep currently loaded doc
    }
  };

  const handleRenameDocument = (doc: NotebookDocItem) => {
    openNameDialog('Rename Item', 'Title', doc.title, 'Save Title', async (val) => {
      await notebookSystemService.saveDocument({
        id: doc.id,
        docType: doc.doc_type,
        folderId: doc.folder_id,
        title: val,
        saveVersion: false,
      });
      if (activeDoc?.id === doc.id) {
        setActiveDoc({ ...activeDoc, title: val });
      }
      notify('Renamed successfully');
      await loadTree();
    });
  };

  const handleDuplicateDocument = async (doc: NotebookDocItem) => {
    try {
      await notebookSystemService.duplicateDocument(doc.id);
      notify(`Duplicated "${doc.title}"`);
      await loadTree();
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const handleDownloadDocument = (doc: NotebookDocItem) => {
    if (doc.download_url || doc.file_url) {
      const a = document.createElement('a');
      a.href = doc.download_url || doc.file_url || '';
      a.download = doc.file_name || doc.title;
      a.click();
      return;
    }
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${doc.title}</title></head><body><h1>${doc.title}</h1>${doc.html_content || `<p>${doc.plain_text || ''}</p>`}</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.html`;
    a.click();
  };

  const handleToggleStarDocument = async (doc: NotebookDocItem) => {
    const next = !doc.is_starred;
    await notebookSystemService.saveDocument({
      id: doc.id,
      docType: doc.doc_type,
      folderId: doc.folder_id,
      title: doc.title,
      isStarred: next,
      saveVersion: false,
    });
    if (activeDoc?.id === doc.id) setActiveDoc({ ...activeDoc, is_starred: next });
    await loadTree();
  };

  const handleDeleteDocument = async (doc: NotebookDocItem, permanent = false) => {
    if (permanent && !window.confirm(`Permanently delete "${doc.title}"? This frees storage.`)) return;
    await notebookSystemService.deleteDocument(doc.id, permanent);
    if (activeDoc?.id === doc.id) setActiveDoc(null);
    notify(permanent ? 'Permanently deleted' : `Moved "${doc.title}" to Recycle Bin`);
    await loadTree();
  };

  const handleRestoreDocument = async (doc: NotebookDocItem) => {
    await notebookSystemService.restoreExplorerDocument(doc.id);
    notify(`Restored "${doc.title}"`);
    await loadTree();
  };

  // Link Operations
  const handleSaveLink = async (payload: { url: string; title?: string; description?: string }) => {
    try {
      await notebookSystemService.saveLink({
        ...payload,
        folderId: smartView === 'all' ? selectedFolderId : null,
      });
      notify('Link saved to Notebook');
      await loadTree();
    } catch (err: any) {
      if (err?.status === 403) {
        setShowLinkModal(false);
        handleQuotaOrFeatureError(err);
        return;
      }
      throw err;
    }
  };

  const handleOpenLink = async (lnk: NotebookLinkItem) => {
    setActiveDoc(null);
    setActiveLink(lnk);
    notebookSystemService.openLink(lnk.id).catch(() => {});
  };

  const handleToggleStarLink = async (lnk: NotebookLinkItem) => {
    await notebookSystemService.saveLink({
      id: lnk.id,
      folderId: lnk.folder_id,
      url: lnk.url,
      title: lnk.title,
      description: lnk.description,
      isStarred: !lnk.is_starred,
    });
    await loadTree();
  };

  const handleDeleteLink = async (lnk: NotebookLinkItem, permanent = false) => {
    await notebookSystemService.deleteLink(lnk.id, permanent);
    if (activeLink?.id === lnk.id) setActiveLink(null);
    notify(permanent ? 'Link deleted' : 'Link moved to Recycle Bin');
    await loadTree();
  };

  const handleRestoreLink = async (lnk: NotebookLinkItem) => {
    await notebookSystemService.restoreLink(lnk.id);
    notify('Link restored');
    await loadTree();
  };

  // Drag-and-drop & Move Target Handler
  const handleDropItemIntoFolder = async (
    payload: { kind: 'folder' | 'document' | 'link'; id: string },
    targetFolderId: string | null
  ) => {
    try {
      if (payload.kind === 'document') {
        await notebookSystemService.moveExplorerDocument(payload.id, targetFolderId);
        notify('Note moved');
      } else if (payload.kind === 'folder') {
        const f = folders.find((x) => x.id === payload.id);
        if (!f || f.id === targetFolderId) return;
        await notebookSystemService.saveExplorerFolder({
          id: f.id,
          parentId: targetFolderId,
          name: f.name,
          color: f.color,
          isStarred: f.is_starred,
        });
        notify(`Moved folder "${f.name}"`);
      } else if (payload.kind === 'link') {
        const l = links.find((x) => x.id === payload.id);
        if (!l) return;
        await notebookSystemService.saveLink({
          id: l.id,
          folderId: targetFolderId,
          url: l.url,
          title: l.title,
          description: l.description,
          isStarred: l.is_starred,
        });
        notify('Link moved');
      }
      await loadTree();
    } catch (err: any) {
      handleQuotaOrFeatureError(err);
    }
  };

  const isPdfDoc =
    activeDoc &&
    (activeDoc.doc_type === 'pdf' ||
      String(activeDoc.file_name || activeDoc.title || '').toLowerCase().endsWith('.pdf'));

  const isImageDoc =
    activeDoc &&
    !isPdfDoc &&
    (activeDoc.doc_type === 'visual' ||
      /\.(png|jpe?g|webp)$/i.test(String(activeDoc.file_name || activeDoc.title || '')));

  return (
    <div className="w-full h-full flex bg-[#080C13] text-[#F4F7FC] overflow-hidden relative">
      {/* Left Navigation Sidebar (Hidden in Distraction-Free Focus Mode) */}
      {(!sidebarCollapsed || mobileMenuOpen) && !isFocusMode && (
        <NotebookSidebarNav
          folders={folders}
          smartView={smartView}
          selectedFolderId={selectedFolderId}
          quota={quota}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onCollapseDesktop={() => setSidebarCollapsed(true)}
          onSelectSmartView={(v) => {
            setSmartView(v);
            setActiveDoc(null);
            setActiveLink(null);
          }}
          onSelectFolder={(fId) => {
            setSmartView('all');
            setSelectedFolderId(fId);
            setActiveDoc(null);
            setActiveLink(null);
          }}
          onCreateFolder={handleCreateFolder}
          onRenameFolder={handleRenameFolder}
          onDeleteFolder={(f) => handleDeleteFolder(f, false)}
          onMoveFolderPrompt={(f) => setMoveModal({ kind: 'folder', item: f })}
          onDropItemIntoFolder={handleDropItemIntoFolder}
          onOpenUpgrade={onOpenUpgradeModal}
        />
      )}

      {/* Region B / Region C: Workspace Switcher (Active Note/PDF/Link receives max screen space inside Notebook) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {toast && (
          <div
            className={`mx-4 mt-3 px-3.5 py-2 rounded-xl border text-xs font-medium shrink-0 ${
              toast.tone === 'error'
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                : 'bg-[#172235] border-[#3294FF]/40 text-[#F4F7FC]'
            }`}
          >
            {toast.msg}
          </div>
        )}

        {activeLink ? (
          <div className="flex-1 flex flex-col h-full min-h-0">
            <div className="px-4 py-2 bg-[#0D1522] border-b border-[#1E2D42] flex items-center justify-between gap-2 text-xs shrink-0">
              <span className="font-semibold text-[#A6B1C2] truncate">
                Study Link: <strong className="text-[#F4F7FC]">{activeLink.title}</strong>
              </span>
              <div className="flex items-center gap-2">
                {splitNoteDoc ? (
                  <button
                    type="button"
                    onClick={() => setSplitNoteDoc(null)}
                    className="px-3 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Close Split Notes
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenOrCreateSplitNote(activeLink.folder_id || null, activeLink.title)}
                    className="px-3 py-1 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Columns className="w-3.5 h-3.5" /> Split View: Take Notes
                  </button>
                )}
              </div>
            </div>
            <div className={`flex-1 min-h-0 grid ${splitNoteDoc ? 'grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2D42]' : 'grid-cols-1'}`}>
              <div className="min-h-0 h-full overflow-hidden flex flex-col">
                <NotebookLinkViewer link={activeLink} onBack={() => { setActiveLink(null); setSplitNoteDoc(null); }} />
              </div>
              {splitNoteDoc && (
                <div className="min-h-0 h-full overflow-hidden flex flex-col">
                  <NotebookRichEditor
                    doc={splitNoteDoc}
                    quota={quota}
                    officialTemplates={officialTemplates}
                    isFocusMode={false}
                    onToggleFocusMode={() => {}}
                    onBackToExplorer={() => setSplitNoteDoc(null)}
                    onDocumentUpdated={(updated) => {
                      setSplitNoteDoc(updated);
                      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                    }}
                    onSaveAsCopy={async (payload) => {
                      const res = await notebookSystemService.saveDocument({
                        docType: 'note',
                        folderId: splitNoteDoc.folder_id,
                        ...payload,
                      });
                      await loadTree();
                      if (res.document) setSplitNoteDoc(res.document);
                    }}
                    onQuotaOrFeatureError={handleQuotaOrFeatureError}
                  />
                </div>
              )}
            </div>
          </div>
        ) : activeDoc ? (
          isPdfDoc ? (
            <div className="flex-1 flex flex-col h-full min-h-0">
              <div className="px-4 py-2 bg-[#0D1522] border-b border-[#1E2D42] flex items-center justify-between gap-2 text-xs shrink-0">
                <span className="font-semibold text-[#A6B1C2] truncate">
                  PDF Reader: <strong className="text-[#F4F7FC]">{activeDoc.title}</strong>
                </span>
                <div className="flex items-center gap-2">
                  {splitNoteDoc ? (
                    <button
                      type="button"
                      onClick={() => setSplitNoteDoc(null)}
                      className="px-3 py-1 rounded-lg bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Close Split Notes
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenOrCreateSplitNote(activeDoc.folder_id || null, activeDoc.title)}
                      className="px-3 py-1 rounded-lg bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Columns className="w-3.5 h-3.5" /> Split View: Take Notes
                    </button>
                  )}
                </div>
              </div>
              <div className={`flex-1 min-h-0 grid ${splitNoteDoc ? 'grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2D42]' : 'grid-cols-1'}`}>
                <div className="min-h-0 h-full overflow-hidden flex flex-col">
                  <NotebookPdfViewer
                    doc={activeDoc}
                    onBack={() => {
                      setActiveDoc(null);
                      setSplitNoteDoc(null);
                      setIsFocusMode(false);
                      loadTree();
                    }}
                    onDownload={handleDownloadDocument}
                    onToggleStar={handleToggleStarDocument}
                  />
                </div>
                {splitNoteDoc && (
                  <div className="min-h-0 h-full overflow-hidden flex flex-col">
                    <NotebookRichEditor
                      doc={splitNoteDoc}
                      quota={quota}
                      officialTemplates={officialTemplates}
                      isFocusMode={false}
                      onToggleFocusMode={() => {}}
                      onBackToExplorer={() => setSplitNoteDoc(null)}
                      onDocumentUpdated={(updated) => {
                        setSplitNoteDoc(updated);
                        setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                      }}
                      onSaveAsCopy={async (payload) => {
                        const res = await notebookSystemService.saveDocument({
                          docType: 'note',
                          folderId: splitNoteDoc.folder_id,
                          ...payload,
                        });
                        await loadTree();
                        if (res.document) setSplitNoteDoc(res.document);
                      }}
                      onQuotaOrFeatureError={handleQuotaOrFeatureError}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : isImageDoc ? (
            <div className="flex-1 flex flex-col h-full bg-[#080C13]">
              <div className="px-4 py-3 bg-[#101319] border-b border-[#1E2D42] flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <span className="font-bold truncate px-3">{activeDoc.title}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStarDocument(activeDoc)}
                    className={`p-2 rounded-xl border cursor-pointer ${activeDoc.is_starred ? 'text-amber-400 border-amber-400/40 bg-amber-500/15' : 'text-[#A6B1C2] border-[#293A52] bg-[#172235]'}`}
                  >
                    <Star className="w-3.5 h-3.5" fill={activeDoc.is_starred ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadDocument(activeDoc)}
                    className="px-3 py-1.5 rounded-xl bg-[#1677F8] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-6 flex items-center justify-center">
                <img
                  src={activeDoc.file_url}
                  alt={activeDoc.title}
                  className="max-h-[78vh] max-w-full rounded-2xl border border-[#22324A] shadow-2xl"
                />
              </div>
            </div>
          ) : (
            <NotebookRichEditor
              doc={activeDoc}
              quota={quota}
              officialTemplates={officialTemplates}
              isFocusMode={isFocusMode}
              onToggleFocusMode={() => setIsFocusMode((f) => !f)}
              onBackToExplorer={() => {
                setActiveDoc(null);
                setIsFocusMode(false);
                loadTree();
              }}
              onDocumentUpdated={(updated) => {
                setActiveDoc(updated);
                setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
              }}
              onSaveAsCopy={async (payload) => {
                const res = await notebookSystemService.saveDocument({
                  docType: 'note',
                  folderId: activeDoc.folder_id,
                  ...payload,
                });
                await loadTree();
                if (res.document) setActiveDoc(res.document);
              }}
              onQuotaOrFeatureError={handleQuotaOrFeatureError}
            />
          )
        ) : (
          <NotebookExplorerPane
            smartView={smartView}
            folders={folders}
            documents={documents}
            links={links}
            deletedFolders={deletedFolders}
            deletedDocuments={deletedDocuments}
            deletedLinks={deletedLinks}
            selectedFolderId={selectedFolderId}
            sidebarCollapsed={sidebarCollapsed}
            loading={loading}
            onToggleSidebar={() => {
              if (window.innerWidth < 1024) setMobileMenuOpen(true);
              else setSidebarCollapsed((c) => !c);
            }}
            onSelectFolder={(fId) => {
              setSmartView('all');
              setSelectedFolderId(fId);
            }}
            onCreateNote={handleCreateNote}
            onCreateFolder={() => handleCreateFolder()}
            onUploadFiles={handleUploadFiles}
            onOpenDocxImport={() => setShowDocxModal(true)}
            onOpenVideoLinkModal={() => setShowLinkModal(true)}
            onSeedUpscFolders={async () => {
              try {
                await notebookSystemService.seedUpscExplorerFolders();
                notify('UPSC GS 1–4 folders added');
                await loadTree();
              } catch (err: any) {
                handleQuotaOrFeatureError(err);
              }
            }}
            onOpenDocument={handleOpenDocument}
            onRenameDocument={handleRenameDocument}
            onDuplicateDocument={handleDuplicateDocument}
            onMoveItem={(kind, item) => setMoveModal({ kind, item })}
            onDownloadDocument={handleDownloadDocument}
            onToggleStarDocument={handleToggleStarDocument}
            onDeleteDocument={handleDeleteDocument}
            onRestoreDocument={handleRestoreDocument}
            onRenameFolder={handleRenameFolder}
            onDuplicateFolder={handleDuplicateFolder}
            onToggleStarFolder={handleToggleStarFolder}
            onDeleteFolder={handleDeleteFolder}
            onRestoreFolder={handleRestoreFolder}
            onOpenLink={handleOpenLink}
            onToggleStarLink={handleToggleStarLink}
            onDeleteLink={handleDeleteLink}
            onRestoreLink={handleRestoreLink}
            onDropItemIntoFolder={handleDropItemIntoFolder}
          />
        )}
      </div>

      {/* Inline Folder / Note Name Prompt Modal */}
      {namePrompt && (
        <div className="fixed inset-0 z-[120] bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const clean = nameInput.trim();
              if (!clean) return;
              const cb = namePrompt.onConfirm;
              setNamePrompt(null);
              await cb(clean);
            }}
            className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-sm w-full p-5 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1E2D42] pb-2">
              <h4 className="text-sm font-bold text-[#F4F7FC]">{namePrompt.title}</h4>
              <button type="button" onClick={() => setNamePrompt(null)} className="text-[#A6B1C2] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-[#A6B1C2] mb-1.5">{namePrompt.label}</label>
              <input
                type="text"
                autoFocus
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNamePrompt(null)} className="px-4 py-2 rounded-xl bg-[#172235] text-[#A6B1C2] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold cursor-pointer">
                {namePrompt.submitLabel}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Move To Folder Modal */}
      {moveModal && (
        <div className="fixed inset-0 z-[120] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-sm w-full p-5 space-y-3 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1E2D42] pb-2">
              <span className="text-sm font-bold text-[#F4F7FC]">Move to Folder</span>
              <button type="button" onClick={() => setMoveModal(null)} className="text-[#A6B1C2] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1">
              <button
                type="button"
                onClick={async () => {
                  await handleDropItemIntoFolder({ kind: moveModal.kind, id: moveModal.item.id }, null);
                  setMoveModal(null);
                }}
                className="w-full text-left px-3 py-2 rounded-xl bg-[#172235] hover:bg-[#1677F8] font-semibold cursor-pointer"
              >
                My Notebook (Root)
              </button>
              {folders
                .filter((f) => moveModal.kind !== 'folder' || f.id !== moveModal.item.id)
                .map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={async () => {
                      await handleDropItemIntoFolder({ kind: moveModal.kind, id: moveModal.item.id }, f.id);
                      setMoveModal(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#1B293D] flex items-center gap-2 cursor-pointer"
                  >
                    <Folder className="w-3.5 h-3.5" style={{ color: f.color }} />
                    <span className="truncate">{f.name}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Word DOCX Import & Preview Modal */}
      <DocxImportModal
        isOpen={showDocxModal}
        folderId={smartView === 'all' ? selectedFolderId : null}
        onClose={() => setShowDocxModal(false)}
        onQuotaOrFeatureError={handleQuotaOrFeatureError}
        onConfirmedNote={async (payload) => {
          const res = await notebookSystemService.saveDocument({
            docType: 'note',
            folderId: payload.folderId,
            title: payload.title,
            htmlContent: payload.htmlContent,
            plainText: payload.plainText,
            wordCount: payload.wordCount,
            metadata: payload.originalAttachment ? { originalAttachment: payload.originalAttachment } : {},
          });
          notify(`Imported "${payload.title}" into Notebook`);
          await loadTree();
          if (res.document) {
            setActiveLink(null);
            setActiveDoc(res.document);
          }
        }}
      />

      {/* Save Video / Resource Link Modal */}
      <VideoLinkModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        onSave={handleSaveLink}
      />

      {/* Plan Quota & Feature Upgrade Modal */}
      <NotebookQuotaModal
        info={quotaModal}
        currentPlanDisplay={quota?.plan?.display_name || 'Free Plan'}
        onClose={() => setQuotaModal(null)}
        onUpgrade={onOpenUpgradeModal}
      />
    </div>
  );
};
