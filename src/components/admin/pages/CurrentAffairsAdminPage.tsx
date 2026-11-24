import React, { useState } from 'react';
import { AdminNewsCapsule } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import {
  Newspaper,
  Plus,
  Trash2,
  Calendar,
  Tag,
  Check,
  X,
  FileText,
  ExternalLink,
} from 'lucide-react';

export const CurrentAffairsAdminPage: React.FC = () => {
  const [news, setNews] = useState<AdminNewsCapsule[]>(() => adminService.getConfig().currentAffairs);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [gsPaper, setGsPaper] = useState<AdminNewsCapsule['gsPaper']>('GS-2');
  const [tagsInput, setTagsInput] = useState('Polity, Governance, Law');
  const [summary, setSummary] = useState('');
  const [editorialAnalysis, setEditorialAnalysis] = useState('');
  const [keyFact1, setKeyFact1] = useState('');
  const [keyFact2, setKeyFact2] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handlePublishNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    const keyFacts = [keyFact1, keyFact2].filter((f) => f.trim().length > 0);

    const created = adminService.addNewsCapsule({
      date,
      title: title.trim(),
      gsPaper,
      tags: tags.length > 0 ? tags : ['Current Affairs'],
      summary: summary.trim(),
      editorialAnalysis: editorialAnalysis.trim() || summary.trim(),
      keyFacts: keyFacts.length > 0 ? keyFacts : ['Core factual takeaway for Prelims & Mains.'],
      sourceUrl: sourceUrl.trim() || undefined,
      isPublished: true,
    });

    setNews(adminService.getConfig().currentAffairs);
    setIsAddModalOpen(false);
    showToast(`News capsule "${created.title}" published live!`);

    // Reset
    setTitle('');
    setSummary('');
    setEditorialAnalysis('');
    setKeyFact1('');
    setKeyFact2('');
    setSourceUrl('');
  };

  const handleDelete = (id: string, itemTitle: string) => {
    if (window.confirm(`Delete news capsule "${itemTitle}"?`)) {
      adminService.deleteNewsCapsule(id);
      setNews(adminService.getConfig().currentAffairs);
      showToast('News capsule deleted');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">📰</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Current Affairs Manager</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Publish daily news capsules, editorial analyses, GS Paper 1–4 tags, and monthly compilation digests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Daily News</span>
        </button>
      </div>

      {/* Capsules List */}
      <div className="space-y-3">
        {news.map((item) => (
          <div
            key={item.id}
            className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:shadow-sm transition-shadow space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                  {item.gsPaper}
                </span>
                <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {item.date}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#2563EB] hover:underline flex items-center gap-1"
                  >
                    Source <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.title)}
                  className="p-1 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                  title="Delete Capsule"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.summary}</p>
            </div>

            {/* Editorial Excerpt */}
            {item.editorialAnalysis && (
              <div className="p-3 rounded-xl bg-[#FAFBFD] border border-slate-100 text-xs text-slate-700">
                <span className="font-semibold text-slate-900 block mb-0.5 text-[11px] uppercase tracking-wider text-[#2563EB]">
                  Mains Editorial Angle
                </span>
                <p className="line-clamp-2 text-slate-600">{item.editorialAnalysis}</p>
              </div>
            )}

            {/* Key Facts & Tags */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {item.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-medium">
                    #{t}
                  </span>
                ))}
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <Check className="w-3 h-3" /> Published & Live
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Publish Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <Newspaper className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-800">Publish Daily Current Affairs Capsule</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishNews} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Headline Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Critical Minerals Security Partnership Expands Membership"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GS Paper Classification</label>
                  <select
                    value={gsPaper}
                    onChange={(e) => setGsPaper(e.target.value as AdminNewsCapsule['gsPaper'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white cursor-pointer"
                  >
                    <option value="GS-1">GS-1 (History, Geography, Society)</option>
                    <option value="GS-2">GS-2 (Polity, Governance, IR)</option>
                    <option value="GS-3">GS-3 (Economy, Environment, Sci-Tech)</option>
                    <option value="GS-4">GS-4 (Ethics, Integrity, Aptitude)</option>
                    <option value="Current Affairs">General Current Affairs</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB] bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. Rare Earths, Critical Minerals, Geopolitics"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">News Summary (Prelims Focus) *</label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="2-3 sentence overview covering who, what, when and why..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Editorial Analysis (Mains Perspective)</label>
                <textarea
                  rows={3}
                  value={editorialAnalysis}
                  onChange={(e) => setEditorialAnalysis(e.target.value)}
                  placeholder="Analytical angles, policy implications, challenges, and constitutional context..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Key Fact 1</label>
                  <input
                    type="text"
                    value={keyFact1}
                    onChange={(e) => setKeyFact1(e.target.value)}
                    placeholder="e.g. Formed in 2022 by 14 partner nations"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Key Fact 2</label>
                  <input
                    type="text"
                    value={keyFact2}
                    onChange={(e) => setKeyFact2(e.target.value)}
                    placeholder="e.g. Focus on lithium, cobalt and nickel reserves"
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Source Reference URL (Optional)</label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://thehindu.com/..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold shadow-xs cursor-pointer"
                >
                  Publish Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
