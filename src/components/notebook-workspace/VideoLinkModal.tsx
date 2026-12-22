import React, { useState } from 'react';
import { Link2, X, PlayCircle, ExternalLink, ArrowLeft } from 'lucide-react';
import { NotebookLinkItem } from '../../services/notebookSystemService';

interface VideoLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: { url: string; title?: string; description?: string }) => Promise<void>;
}

export const VideoLinkModal: React.FC<VideoLinkModalProps> = ({ isOpen, onClose, onSave }) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        url: url.trim(),
        title: title.trim() || undefined,
        description: description.trim() || undefined,
      });
      setUrl('');
      setTitle('');
      setDescription('');
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Unable to save link.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#111C2D] border border-[#293A52] rounded-2xl max-w-md w-full p-5 space-y-4 text-[#F4F7FC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E2D42] pb-3">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#3294FF]" />
            <h3 className="text-sm font-bold">Save Video or Study Resource Link</h3>
          </div>
          <button type="button" onClick={onClose} className="text-[#A6B1C2] hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-[#A6B1C2] mb-1">YouTube or Study Resource URL *</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#A6B1C2] mb-1">Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Indian Polity Parliament Lecture"
              className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#A6B1C2] mb-1">Description / Key Takeaways (Optional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes on why this lecture or article is useful..."
              className="w-full px-3 py-2 rounded-xl bg-[#080C13] border border-[#293A52] text-[#F4F7FC] outline-none focus:border-[#3294FF]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold cursor-pointer">
              {saving ? 'Saving...' : 'Save Resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

function getYouTubeEmbedUrl(rawUrl: string): string | null {
  const m = rawUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

export const NotebookLinkViewer: React.FC<{
  link: NotebookLinkItem;
  onBack: () => void;
}> = ({ link, onBack }) => {
  const embedUrl = getYouTubeEmbedUrl(link.url);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080C13] text-[#F4F7FC] overflow-hidden">
      <div className="px-4 py-3 bg-[#101319] border-b border-[#1E2D42] flex items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 py-1.5 rounded-xl bg-[#172235] border border-[#293A52] text-[#A6B1C2] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <span className="font-bold truncate">{link.title}</span>
        </div>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-semibold flex items-center gap-1.5 shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Open Original URL
        </a>
      </div>

      <div className="flex-1 overflow-y-auto p-5 sm:p-8 flex flex-col items-center space-y-5 custom-scrollbar">
        <div className="max-w-3xl w-full space-y-4">
          {embedUrl ? (
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[#22324A] bg-black shadow-xl">
              <iframe
                src={embedUrl}
                title={link.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[#141B26] border border-[#22324A] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <PlayCircle className="w-8 h-8 text-[#3294FF] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{link.title}</div>
                  <div className="text-xs text-[#3294FF] truncate mt-0.5">{link.url}</div>
                </div>
              </div>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-[#1677F8] text-white text-xs font-semibold shrink-0"
              >
                Open Link
              </a>
            </div>
          )}

          {link.description && (
            <div className="p-4 rounded-xl bg-[#111C2D] border border-[#22324A] space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">Description</div>
              <p className="text-xs text-[#E2E8F0] leading-relaxed whitespace-pre-wrap">{link.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
