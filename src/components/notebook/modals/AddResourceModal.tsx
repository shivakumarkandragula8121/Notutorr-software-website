import React, { useState } from 'react';
import { X, Link2, Video, Globe, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { StudyResourceItem } from '../../../types/notebook';

interface AddResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddResource: (resource: Omit<StudyResourceItem, 'id' | 'addedAt'>) => void;
}

export const AddResourceModal: React.FC<AddResourceModalProps> = ({
  isOpen,
  onClose,
  onAddResource,
}) => {
  const [resourceType, setResourceType] = useState<'video' | 'link' | 'pdf'>('video');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [subject, setSubject] = useState('General Studies 2');
  const [fileSizeOrDuration, setFileSizeOrDuration] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    let domain = '';
    try {
      const u = new URL(url);
      domain = u.hostname.replace('www.', '');
    } catch {
      domain = resourceType === 'video' ? 'youtube.com' : 'web';
    }

    let category: StudyResourceItem['category'] = 'Links';
    if (resourceType === 'video') category = 'Videos';
    else if (resourceType === 'pdf') category = 'PDFs';

    onAddResource({
      title: title.trim(),
      type: resourceType,
      url: url.trim(),
      category,
      subject,
      format: resourceType === 'video' ? 'YouTube' : resourceType === 'pdf' ? 'PDF' : 'Website',
      domain,
      fileSize: fileSizeOrDuration.trim() || (resourceType === 'video' ? '30 mins' : undefined),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Add Study Resource</h3>
              <p className="text-[11px] text-[#64748B]">Save YouTube lectures, websites and reference links</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Resource Type Selector */}
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Resource Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setResourceType('video')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  resourceType === 'video'
                    ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] ring-1 ring-[#2563EB]/20 font-semibold'
                    : 'border-[#E8EDF3] text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <Video className="w-3.5 h-3.5 text-red-500" />
                <span>YouTube Video</span>
              </button>

              <button
                type="button"
                onClick={() => setResourceType('link')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  resourceType === 'link'
                    ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] ring-1 ring-[#2563EB]/20 font-semibold'
                    : 'border-[#E8EDF3] text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-indigo-500" />
                <span>Website Link</span>
              </button>

              <button
                type="button"
                onClick={() => setResourceType('pdf')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  resourceType === 'pdf'
                    ? 'border-[#2563EB] bg-blue-50/60 text-[#2563EB] ring-1 ring-[#2563EB]/20 font-semibold'
                    : 'border-[#E8EDF3] text-[#64748B] hover:bg-slate-50'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Online PDF</span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Resource Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                resourceType === 'video'
                  ? 'e.g. Plate Tectonics & Earthquake Zones Masterclass'
                  : 'e.g. PRS Legislative Brief on Data Protection Act'
              }
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              required
            />
          </div>

          {/* URL */}
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              {resourceType === 'video' ? 'YouTube Video URL *' : 'Web URL *'}
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={
                resourceType === 'video'
                  ? 'https://www.youtube.com/watch?v=...'
                  : 'https://prsindia.org/...'
              }
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              required
            />
          </div>

          {/* Subject & Optional duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1.5">
                UPSC Paper / Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              >
                <option value="General Studies 1">General Studies 1</option>
                <option value="General Studies 2">General Studies 2</option>
                <option value="General Studies 3">General Studies 3</option>
                <option value="General Studies 4">General Studies 4</option>
                <option value="Geography Optional">Geography Optional</option>
                <option value="Current Affairs">Current Affairs</option>
                <option value="Essay">Essay</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#172033] mb-1.5">
                {resourceType === 'video' ? 'Duration (Optional)' : 'File Size / Notes'}
              </label>
              <input
                type="text"
                value={fileSizeOrDuration}
                onChange={(e) => setFileSizeOrDuration(e.target.value)}
                placeholder={resourceType === 'video' ? 'e.g. 45 mins' : 'e.g. Official PDF'}
                className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8EDF3] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border border-[#E8EDF3] text-xs font-medium text-[#64748B] hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !url.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium transition-colors shadow-xs"
            >
              Save Resource
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
