import React, { useState, useRef } from 'react';
import {
  Plus,
  Folder,
  FileText,
  FileCode,
  FileCheck,
  Image as ImageIcon,
  Video,
  Globe,
  ExternalLink,
  MoreVertical,
  Edit2,
  Trash2,
  FolderInput,
  Copy,
  ChevronRight,
  Eye,
} from 'lucide-react';
import {
  NotebookFolder,
  NotebookPage,
  StudyResourceItem,
} from '../../types/notebook';
import { ChangeCoverModal } from './modals/ChangeCoverModal';
import { CreateFolderModal } from './modals/CreateFolderModal';
import { AddYouTubeModal } from './modals/AddYouTubeModal';
import { AddWebsiteModal } from './modals/AddWebsiteModal';
import { YouTubeEmbedModal } from './modals/YouTubeEmbedModal';
import { ImageViewerModal } from './modals/ImageViewerModal';
import { PdfViewerModal } from './PdfViewerModal';
import { MoveNoteModal } from './modals/MoveNoteModal';

interface NotebookLandingPageProps {
  folders: NotebookFolder[];
  pages: NotebookPage[];
  resources: StudyResourceItem[];
  onCreatePage: (folderId?: string | null) => void;
  onSelectPage: (pageId: string) => void;
  onSelectFolder: (folderId: string) => void;
  onImportDocument: (file: File) => void;
  onSaveResourceFromFile: (file: File, category: 'PDFs' | 'Documents' | 'Images') => void;
  onAddResource: (resource: Omit<StudyResourceItem, 'id' | 'addedAt'>) => void;
  onDeleteResource: (id: string) => void;
  onSaveFolder: (name: string, parentFolderId: string | null, icon?: string) => void;
  onRenameFolder: (folder: NotebookFolder) => void;
  onDuplicateFolder: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDeletePage: (pageId: string) => void;
  onDuplicatePage: (pageId: string) => void;
  onMovePageConfirm: (pageId: string, targetFolderId: string | null) => void;
}

export const NotebookLandingPage: React.FC<NotebookLandingPageProps> = ({
  folders,
  pages,
  resources,
  onCreatePage,
  onSelectPage,
  onSelectFolder,
  onImportDocument,
  onSaveResourceFromFile,
  onAddResource,
  onDeleteResource,
  onSaveFolder,
  onRenameFolder,
  onDuplicateFolder,
  onDeleteFolder,
  onDeletePage,
  onDuplicatePage,
  onMovePageConfirm,
}) => {
  // Top Banner Cover State (stored persistently in localStorage)
  const [coverUrl, setCoverUrl] = useState<string>(() => {
    return (
      localStorage.getItem('notutorr_notebook_cover_url') ||
      'https://images.unsplash.com/photo-1507842229451-7f01be8860f9?auto=format&fit=crop&w=1600&q=80'
    );
  });

  // Modal visibility states
  const [isChangeCoverOpen, setIsChangeCoverOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isAddYouTubeOpen, setIsAddYouTubeOpen] = useState(false);
  const [isAddWebsiteOpen, setIsAddWebsiteOpen] = useState(false);

  // File upload state & progress
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  // Preview modals
  const [activeVideoModal, setActiveVideoModal] = useState<{ url: string; title: string } | null>(null);
  const [activeImageModal, setActiveImageModal] = useState<{ url: string; title: string } | null>(null);
  const [activePdfModal, setActivePdfModal] = useState<{ url: string; title: string } | null>(null);

  // Move Note Modal state
  const [noteToMove, setNoteToMove] = useState<NotebookPage | null>(null);

  // Context menu popovers for workspace items
  const [activeItemMenuId, setActiveItemMenuId] = useState<string | null>(null);

  // Hidden File Inputs Refs
  const docInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleCoverSelect = (newUrl: string) => {
    setCoverUrl(newUrl);
    localStorage.setItem('notutorr_notebook_cover_url', newUrl);
  };

  const showFeedback = (msg: string) => {
    setUploadFeedback(msg);
    setTimeout(() => setUploadFeedback(null), 3500);
  };

  // 3. Import Document Handler (Word / Docs)
  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showFeedback(`Importing "${file.name}" into your workspace notebook...`);
      onImportDocument(file);
    }
  };

  // 4. Import PDF Handler
  const handlePdfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showFeedback(`Uploaded PDF: "${file.name}" saved to your workspace.`);
      onSaveResourceFromFile(file, 'PDFs');
    }
  };

  // 5. Add Image Handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      showFeedback(`Uploaded Image: "${file.name}" saved to your workspace.`);
      onSaveResourceFromFile(file, 'Images');
    }
  };

  // 6. Add YouTube Handler
  const handleAddYouTube = (title: string, url: string, subject: string) => {
    onAddResource({
      title,
      type: 'video',
      url,
      category: 'Videos',
      subject,
      format: 'YouTube',
      domain: 'youtube.com',
      fileSize: 'Video Reference',
    });
    showFeedback(`YouTube video "${title}" added to your workspace.`);
  };

  // 7. Add Website Handler
  const handleAddWebsite = (title: string, url: string, subject: string) => {
    let domain = '';
    try {
      domain = new URL(url).hostname.replace('www.', '');
    } catch {
      domain = 'web';
    }
    onAddResource({
      title,
      type: 'link',
      url,
      category: 'Links',
      subject,
      format: 'Website',
      domain,
    });
    showFeedback(`Website link "${title}" added to your workspace.`);
  };

  const activePages = pages.filter((p) => !p.isTrash);
  const primaryFolders = folders.filter((f) => f.parentFolderId === null || f.parentFolderId === 'folder-upsc-2027');

  return (
    <div className="flex-1 overflow-y-auto bg-white antialiased select-none min-h-screen">
      {/* Hidden file selectors */}
      <input
        ref={docInputRef}
        type="file"
        accept=".doc,.docx,.txt"
        onChange={handleDocFileChange}
        className="hidden"
      />
      <input
        ref={pdfInputRef}
        type="file"
        accept=".pdf"
        onChange={handlePdfFileChange}
        className="hidden"
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageFileChange}
        className="hidden"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* 1. TOP BANNER IMAGE */}
        <div className="relative aspect-[21/9] sm:aspect-[24/8] md:aspect-[28/8] w-full rounded-2xl overflow-hidden bg-slate-100 group shadow-xs border border-[#E8EDF3]">
          <img
            src={coverUrl}
            alt="Notebook Cover"
            className="w-full h-full object-cover object-center group-hover:scale-[1.01] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10 pointer-events-none" />

          {/* Change Cover Button at Top-Right */}
          <button
            type="button"
            onClick={() => setIsChangeCoverOpen(true)}
            className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm cursor-pointer opacity-90 hover:opacity-100"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Change Cover</span>
          </button>
        </div>

        {/* Upload feedback notification banner */}
        {uploadFeedback && (
          <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-medium flex items-center justify-between animate-in fade-in">
            <span>{uploadFeedback}</span>
            <button
              type="button"
              onClick={() => setUploadFeedback(null)}
              className="text-blue-500 hover:text-blue-700 text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* 2. MAIN HEADING (Directly below banner, strictly LEFT-ALIGNED) */}
        <div className="text-left pt-1">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#172033]">
            Organise Your Preparation
          </h1>
        </div>

        {/* 3. THIN HORIZONTAL DIVIDER (Across available workspace width) */}
        <div className="w-full border-b border-[#E8EDF3]" />

        {/* 4. CONTENT CREATION WORKSPACE (Simple vertical list of 7 options in exact order) */}
        <div className="space-y-1 text-left">
          {/* Option 1: + Add Folder */}
          <button
            type="button"
            onClick={() => setIsCreateFolderOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <Folder className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Add Folder</span>
          </button>

          {/* Option 2: + Notebook (Type / Paste Text) */}
          <button
            type="button"
            onClick={() => onCreatePage(null)}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <FileText className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Notebook (Type / Paste Text)</span>
          </button>

          {/* Option 3: + Import Document (Word / Docs) */}
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <FileCode className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Import Document (Word / Docs)</span>
          </button>

          {/* Option 4: + Import PDF */}
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Import PDF</span>
          </button>

          {/* Option 5: + Add Image */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <ImageIcon className="w-4 h-4 text-purple-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Add Image</span>
          </button>

          {/* Option 6: + Add YouTube Video (URL) */}
          <button
            type="button"
            onClick={() => setIsAddYouTubeOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <Video className="w-4 h-4 text-red-600 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Add YouTube Video (URL)</span>
          </button>

          {/* Option 7: + Add Website Link */}
          <button
            type="button"
            onClick={() => setIsAddWebsiteOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-3 text-left group cursor-pointer text-slate-700 hover:text-[#172033]"
          >
            <span className="w-5 h-5 rounded-full border border-slate-300 group-hover:border-[#2563EB] text-slate-500 group-hover:text-[#2563EB] flex items-center justify-center text-xs font-bold shrink-0 transition-colors">
              +
            </span>
            <Globe className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="text-xs sm:text-sm font-medium">Add Website Link</span>
          </button>
        </div>

        {/* 5. WORKSPACE CONTENTS (Open, clean, Notion-style left-aligned document list if items exist) */}
        {(activePages.length > 0 || resources.length > 0 || primaryFolders.length > 0) && (
          <div className="pt-6 border-t border-[#E8EDF3] space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Workspace Contents
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                {activePages.length} Notes • {resources.length} Resources
              </span>
            </div>

            {/* Clean Notion-style Document Rows */}
            <div className="border border-[#E8EDF3] rounded-2xl divide-y divide-[#E8EDF3] overflow-hidden bg-white shadow-2xs">
              {/* Folders */}
              {primaryFolders.map((folder) => {
                const folderCount = activePages.filter((p) => p.folderId === folder.id).length;
                const isMenuOpen = activeItemMenuId === `folder-${folder.id}`;

                return (
                  <div
                    key={folder.id}
                    onClick={() => onSelectFolder(folder.id)}
                    className="p-3 sm:px-4 hover:bg-[#FAFBFD] transition-colors flex items-center justify-between gap-3 cursor-pointer group relative"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-amber-500 shrink-0 text-base">
                        {folder.icon || '📁'}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                        {folder.name}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        ({folderCount} notes)
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveItemMenuId(isMenuOpen ? null : `folder-${folder.id}`);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Folder options"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Folder Context Menu */}
                    {isMenuOpen && (
                      <div
                        className="absolute right-4 top-10 z-20 bg-white rounded-xl shadow-lg border border-[#E8EDF3] py-1 w-40 text-xs animate-in fade-in"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onSelectFolder(folder.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Folder className="w-3.5 h-3.5 text-amber-500" />
                          <span>Open Folder</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onRenameFolder(folder);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onDuplicateFolder(folder.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Duplicate</span>
                        </button>
                        <div className="h-px bg-[#E8EDF3] my-1" />
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onDeleteFolder(folder.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Notebooks & Typed Notes */}
              {activePages.map((page) => {
                const isMenuOpen = activeItemMenuId === `page-${page.id}`;
                return (
                  <div
                    key={page.id}
                    onClick={() => onSelectPage(page.id)}
                    className="p-3 sm:px-4 hover:bg-[#FAFBFD] transition-colors flex items-center justify-between gap-3 cursor-pointer group relative"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-base shrink-0">{page.icon || '📄'}</span>
                      <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                        {page.title}
                      </span>
                      {page.paper && (
                        <span className="text-[10px] font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100/60 shrink-0">
                          {page.paper}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-xs text-[#64748B]">
                      <span className="text-[11px] text-slate-400">
                        {new Date(page.updatedAt).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveItemMenuId(isMenuOpen ? null : `page-${page.id}`);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Note options"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Note Context Menu */}
                    {isMenuOpen && (
                      <div
                        className="absolute right-4 top-10 z-20 bg-white rounded-xl shadow-lg border border-[#E8EDF3] py-1 w-44 text-xs animate-in fade-in"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onSelectPage(page.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>Open in Editor</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            setNoteToMove(page);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <FolderInput className="w-3.5 h-3.5 text-slate-400" />
                          <span>Move to Folder</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onDuplicatePage(page.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172033] hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Duplicate</span>
                        </button>
                        <div className="h-px bg-[#E8EDF3] my-1" />
                        <button
                          type="button"
                          onClick={() => {
                            setActiveItemMenuId(null);
                            onDeletePage(page.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Move to Trash</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Imported PDFs, Images, Videos, Links */}
              {resources.map((res) => (
                <div
                  key={res.id}
                  onClick={() => {
                    if (res.type === 'video') setActiveVideoModal({ url: res.url, title: res.title });
                    else if (res.type === 'image') setActiveImageModal({ url: res.url, title: res.title });
                    else if (res.type === 'pdf') setActivePdfModal({ url: res.url, title: res.title });
                    else window.open(res.url, '_blank');
                  }}
                  className="p-3 sm:px-4 hover:bg-[#FAFBFD] transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {res.type === 'video' && <Video className="w-4 h-4 text-red-600 shrink-0" />}
                    {res.type === 'pdf' && <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {res.type === 'image' && <ImageIcon className="w-4 h-4 text-purple-600 shrink-0" />}
                    {res.type === 'docx' && <FileCode className="w-4 h-4 text-indigo-600 shrink-0" />}
                    {res.type === 'link' && <Globe className="w-4 h-4 text-blue-500 shrink-0" />}

                    <span className="text-xs sm:text-sm font-semibold text-[#172033] group-hover:text-[#2563EB] truncate">
                      {res.title}
                    </span>

                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                      {res.format || res.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      {res.addedAt}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteResource(res.id);
                      }}
                      className="p-1 rounded-md text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Remove resource"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}

      {/* 1. Change Cover Modal */}
      <ChangeCoverModal
        isOpen={isChangeCoverOpen}
        onClose={() => setIsChangeCoverOpen(false)}
        currentCover={coverUrl}
        onSelectCover={handleCoverSelect}
      />

      {/* 2. Add Folder Modal */}
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        folders={folders}
        onSaveFolder={onSaveFolder}
      />

      {/* 3. Add YouTube Video Modal */}
      <AddYouTubeModal
        isOpen={isAddYouTubeOpen}
        onClose={() => setIsAddYouTubeOpen(false)}
        onAddYouTube={handleAddYouTube}
      />

      {/* 4. Add Website Link Modal */}
      <AddWebsiteModal
        isOpen={isAddWebsiteOpen}
        onClose={() => setIsAddWebsiteOpen(false)}
        onAddWebsite={handleAddWebsite}
      />

      {/* 5. Video Player Embed Modal */}
      {activeVideoModal && (
        <YouTubeEmbedModal
          isOpen={Boolean(activeVideoModal)}
          onClose={() => setActiveVideoModal(null)}
          url={activeVideoModal.url}
          title={activeVideoModal.title}
        />
      )}

      {/* 6. Image Lightbox Modal */}
      {activeImageModal && (
        <ImageViewerModal
          isOpen={Boolean(activeImageModal)}
          onClose={() => setActiveImageModal(null)}
          imageUrl={activeImageModal.url}
          title={activeImageModal.title}
        />
      )}

      {/* 7. PDF Viewer Modal */}
      {activePdfModal && (
        <PdfViewerModal
          isOpen={Boolean(activePdfModal)}
          onClose={() => setActivePdfModal(null)}
          url={activePdfModal.url}
          title={activePdfModal.title}
        />
      )}

      {/* 8. Move Note Modal */}
      {noteToMove && (
        <MoveNoteModal
          isOpen={Boolean(noteToMove)}
          onClose={() => setNoteToMove(null)}
          page={noteToMove}
          folders={folders}
          onMovePage={onMovePageConfirm}
        />
      )}
    </div>
  );
};
