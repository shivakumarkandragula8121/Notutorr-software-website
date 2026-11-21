import React, { useState } from 'react';
import {
  X,
  FileText,
  Video,
  Globe,
  Image as ImageIcon,
  Download,
  ExternalLink,
  Trash2,
  Plus,
  Search,
  Filter,
} from 'lucide-react';
import { StudyResourceItem } from '../../../types/notebook';

interface StudyResourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
  resources: StudyResourceItem[];
  initialCategory?: StudyResourceItem['category'] | 'All';
  onAddResourceClick: () => void;
  onDeleteResource: (id: string) => void;
}

export const StudyResourcesModal: React.FC<StudyResourcesModalProps> = ({
  isOpen,
  onClose,
  resources,
  initialCategory = 'All',
  onAddResourceClick,
  onDeleteResource,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<StudyResourceItem['category'] | 'All'>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const categories: (StudyResourceItem['category'] | 'All')[] = [
    'All',
    'PDFs',
    'Documents',
    'Images',
    'Videos',
    'Links',
  ];

  const filteredResources = resources.filter((res) => {
    if (selectedCategory !== 'All' && res.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = res.title.toLowerCase().includes(q);
      const matchSubject = res.subject?.toLowerCase().includes(q) || false;
      const matchDomain = res.domain?.toLowerCase().includes(q) || false;
      if (!matchTitle && !matchSubject && !matchDomain) return false;
    }
    return true;
  });

  const getResourceIcon = (type: StudyResourceItem['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-emerald-600" />;
      case 'docx':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-purple-600" />;
      case 'video':
        return <Video className="w-4 h-4 text-red-600" />;
      case 'link':
        return <Globe className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#E8EDF3] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Personal Library
              </span>
              <span className="text-xs text-[#64748B]">•</span>
              <span className="text-xs text-[#64748B]">{resources.length} Saved Resources</span>
            </div>
            <h2 className="text-base font-bold text-[#172033] mt-0.5">Study Resources & References</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddResourceClick}
              className="px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Resource</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="px-5 py-3 border-b border-[#E8EDF3] bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#FAFBFD] hover:bg-slate-100 text-[#64748B] border border-[#E8EDF3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search field */}
          <div className="relative sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources..."
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Resources list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {filteredResources.length > 0 ? (
            filteredResources.map((res) => (
              <div
                key={res.id}
                className="p-3.5 rounded-xl border border-[#E8EDF3] hover:border-[#CBD5E1] bg-white flex items-center justify-between gap-3 group transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                    {getResourceIcon(res.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase text-[#2563EB] bg-blue-50 px-1.5 py-0.2 rounded">
                        {res.category}
                      </span>
                      {res.subject && (
                        <span className="text-[10px] text-[#64748B]">{res.subject}</span>
                      )}
                      {res.fileSize && (
                        <span className="text-[10px] text-slate-400">• {res.fileSize}</span>
                      )}
                    </div>
                    <h4 className="text-xs sm:text-sm font-semibold text-[#172033] truncate mt-0.5">
                      {res.title}
                    </h4>
                    <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 mt-0.5 truncate">
                      {res.domain && <span>{res.domain}</span>}
                      <span>• Added {res.addedAt}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                    title={res.type === 'video' ? 'Watch Video' : 'Open Link / File'}
                  >
                    {res.type === 'video' ? (
                      <Video className="w-4 h-4 text-red-500" />
                    ) : (
                      <ExternalLink className="w-4 h-4" />
                    )}
                  </a>
                  <button
                    type="button"
                    onClick={() => onDeleteResource(res.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove from resources"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-[#64748B]">
              No resources found for the selected category or search query.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
