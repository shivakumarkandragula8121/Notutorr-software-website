import React, { useState } from 'react';
import { X, Globe, Link2 } from 'lucide-react';

interface AddWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWebsite: (title: string, url: string, subject: string) => void;
}

export const AddWebsiteModal: React.FC<AddWebsiteModalProps> = ({
  isOpen,
  onClose,
  onAddWebsite,
}) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Current Affairs');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let domain = '';
    try {
      const u = new URL(url);
      domain = u.hostname.replace('www.', '');
    } catch {
      domain = 'web';
    }

    const finalTitle = title.trim() || domain || 'Website Reference';
    onAddWebsite(finalTitle, url.trim(), subject);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Add Website Link</h3>
              <p className="text-[11px] text-[#64748B]">Save PRS, PIB, editorial, or research portal URLs</p>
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
          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Website URL *
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://prsindia.org/..."
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Title / Resource Name (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PRS Legislative Brief on Criminal Law Bills"
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172033] mb-1.5">
              Subject / Paper
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-[#E8EDF3] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            >
              <option value="Current Affairs">Current Affairs</option>
              <option value="General Studies 1">General Studies 1</option>
              <option value="General Studies 2">General Studies 2</option>
              <option value="General Studies 3">General Studies 3</option>
              <option value="General Studies 4">General Studies 4</option>
              <option value="Geography Optional">Geography Optional</option>
              <option value="Essay">Essay</option>
            </select>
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
              disabled={!url.trim()}
              className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium transition-colors shadow-xs"
            >
              Save Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
