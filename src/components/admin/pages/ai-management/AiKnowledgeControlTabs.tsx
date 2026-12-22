import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Flag,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  KnowledgeAdminConfig,
  SourceCategory,
  TrustedSourceRule,
} from '../../../../types/knowledgeEngine';

interface QualityTopicItem {
  id: string;
  slug: string;
  topic: string;
  primaryDomain: string;
  categories: string[];
  version: number;
  liveResearchUsed: boolean;
  referencesCount: number;
  imagesCount: number;
  lastCheckedAt: string;
  flaggedForQuality: boolean;
  qualityNote: string;
}

interface Props {
  activeSubTab: 'structure' | 'sources' | 'images-research' | 'quality';
  knowledgeConfig: KnowledgeAdminConfig;
  qualityTopics: QualityTopicItem[];
  saving: boolean;
  onChangeConfig: (next: KnowledgeAdminConfig) => void;
  onSaveConfig: () => Promise<void>;
  onFlagTopic: (slug: string, flagged: boolean, note: string) => Promise<void>;
  onRegenerateTopic: (slug: string, topic: string) => Promise<void>;
  onRefreshList: () => Promise<void>;
}

const SOURCE_CATEGORIES: SourceCategory[] = [
  'Official Government Sources',
  'International Organisations',
  'Research Publications',
  'Reports and Documents',
  'Reputed Newspapers',
  'Encyclopaedia and Background References',
];

export const AiKnowledgeControlTabs: React.FC<Props> = ({
  activeSubTab,
  knowledgeConfig,
  qualityTopics,
  saving,
  onChangeConfig,
  onSaveConfig,
  onFlagTopic,
  onRegenerateTopic,
  onRefreshList,
}) => {
  const [newSrcName, setNewSrcName] = useState('');
  const [newSrcDomain, setNewSrcDomain] = useState('');
  const [newSrcCat, setNewSrcCat] = useState<SourceCategory>('Official Government Sources');
  const [newSrcTier, setNewSrcTier] = useState<1 | 2 | 3 | 4>(1);
  const [newBlockedDomain, setNewBlockedDomain] = useState('');
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [flagDrafts, setFlagDrafts] = useState<Record<string, string>>({});

  const moveSectionOrder = (idx: number, delta: -1 | 1) => {
    const sorted = [...knowledgeConfig.sections].sort((a, b) => a.order - b.order);
    const swapIdx = idx + delta;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const temp = sorted[idx];
    sorted[idx] = sorted[swapIdx];
    sorted[swapIdx] = temp;
    const reindexed = sorted.map((s, i) => ({ ...s, order: i + 1 }));
    onChangeConfig({ ...knowledgeConfig, sections: reindexed });
  };

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDom = newSrcDomain.trim().replace(/^https?:\/\/(www\.)?/i, '').split('/')[0].toLowerCase();
    if (!cleanDom || !newSrcName.trim()) return;
    const added: TrustedSourceRule = {
      id: `src-${Date.now()}`,
      name: newSrcName.trim(),
      domain: cleanDom,
      category: newSrcCat,
      priorityTier: newSrcTier,
      enabled: true,
    };
    onChangeConfig({
      ...knowledgeConfig,
      trustedSources: [added, ...knowledgeConfig.trustedSources],
    });
    setNewSrcName('');
    setNewSrcDomain('');
  };

  const handleAddBlocked = () => {
    const clean = newBlockedDomain.trim().replace(/^https?:\/\/(www\.)?/i, '').split('/')[0].toLowerCase();
    if (!clean) return;
    if (!knowledgeConfig.blockedDomains.includes(clean)) {
      onChangeConfig({
        ...knowledgeConfig,
        blockedDomains: [...knowledgeConfig.blockedDomains, clean],
      });
    }
    setNewBlockedDomain('');
  };

  if (activeSubTab === 'structure') {
    const sortedSections = [...knowledgeConfig.sections].sort((a, b) => a.order - b.order);
    return (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2878F0]" />
              Academic Brief Structure &amp; Section Rules
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enable/disable any section, reorder output sequence, edit section prompt instructions, and set the rolling current-affairs window.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSaveConfig()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Structure'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Affairs Rolling Window (Months)
            </label>
            <input
              type="number"
              min={6}
              max={60}
              value={knowledgeConfig.currentAffairsWindowMonths}
              onChange={(e) =>
                onChangeConfig({
                  ...knowledgeConfig,
                  currentAffairsWindowMonths: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Max Brief Output Tokens
            </label>
            <input
              type="number"
              min={1500}
              max={8192}
              step={256}
              value={knowledgeConfig.maxBriefOutputTokens}
              onChange={(e) =>
                onChangeConfig({
                  ...knowledgeConfig,
                  maxBriefOutputTokens: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Brief Cache TTL (Hours)
            </label>
            <input
              type="number"
              min={1}
              max={168}
              value={knowledgeConfig.cacheTtlHours}
              onChange={(e) =>
                onChangeConfig({
                  ...knowledgeConfig,
                  cacheTtlHours: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {sortedSections.map((sec, idx) => (
            <div
              key={sec.key}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) =>
                      onChangeConfig({
                        ...knowledgeConfig,
                        sections: sortedSections.map((x) =>
                          x.key === sec.key ? { ...x, enabled: e.target.checked } : x
                        ),
                      })
                    }
                    className="w-4 h-4 accent-[#2878F0]"
                  />
                  <span>{sec.label}</span>
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSectionOrder(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSectionOrder(idx, 1)}
                    disabled={idx === sortedSections.length - 1}
                    className="p-1 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={sec.customInstruction}
                onChange={(e) =>
                  onChangeConfig({
                    ...knowledgeConfig,
                    sections: sortedSections.map((x) =>
                      x.key === sec.key ? { ...x, customInstruction: e.target.value } : x
                    ),
                  })
                }
                placeholder="Section generation instruction..."
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeSubTab === 'sources') {
    return (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2878F0]" />
              Source Governance &amp; Priority Domains
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Prioritise official UPSC sources (Tier 1 Government/UN → Tier 4 Reference) and block unreliable domains.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSaveConfig()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Sources'}
          </button>
        </div>

        <form onSubmit={handleAddSource} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          <input
            type="text"
            placeholder="Source Name (e.g. ISRO)"
            value={newSrcName}
            onChange={(e) => setNewSrcName(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
          />
          <input
            type="text"
            placeholder="Domain (e.g. isro.gov.in)"
            value={newSrcDomain}
            onChange={(e) => setNewSrcDomain(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
          />
          <select
            value={newSrcCat}
            onChange={(e) => setNewSrcCat(e.target.value as SourceCategory)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
          >
            {SOURCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={newSrcTier}
            onChange={(e) => setNewSrcTier(Number(e.target.value) as any)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
          >
            <option value={1}>Tier 1 (Primary Official)</option>
            <option value={2}>Tier 2 (Academic)</option>
            <option value={3}>Tier 3 (Press)</option>
            <option value={4}>Tier 4 (Reference)</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2878F0] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Source
          </button>
        </form>

        <div className="overflow-x-auto max-h-72 overflow-y-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-3 py-2 font-semibold">Enabled</th>
                <th className="px-3 py-2 font-semibold">Organisation</th>
                <th className="px-3 py-2 font-semibold">Domain</th>
                <th className="px-3 py-2 font-semibold">Category</th>
                <th className="px-3 py-2 font-semibold">Tier</th>
                <th className="px-3 py-2 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {knowledgeConfig.trustedSources.map((src) => (
                <tr key={src.id}>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={src.enabled}
                      onChange={(e) =>
                        onChangeConfig({
                          ...knowledgeConfig,
                          trustedSources: knowledgeConfig.trustedSources.map((x) =>
                            x.id === src.id ? { ...x, enabled: e.target.checked } : x
                          ),
                        })
                      }
                      className="w-4 h-4 accent-[#2878F0]"
                    />
                  </td>
                  <td className="px-3 py-2 font-medium text-slate-800">{src.name}</td>
                  <td className="px-3 py-2 font-mono text-slate-600">{src.domain}</td>
                  <td className="px-3 py-2 text-slate-600">{src.category}</td>
                  <td className="px-3 py-2 font-semibold text-[#2878F0]">Tier {src.priorityTier}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          ...knowledgeConfig,
                          trustedSources: knowledgeConfig.trustedSources.filter((x) => x.id !== src.id),
                        })
                      }
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Blocked Domains */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <label className="block text-xs font-bold text-slate-800">Blocked / Excluded Domains</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newBlockedDomain}
              onChange={(e) => setNewBlockedDomain(e.target.value)}
              placeholder="Enter domain to exclude (e.g. spam-blog.com)..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
            <button
              type="button"
              onClick={handleAddBlocked}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Block Domain
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {knowledgeConfig.blockedDomains.map((dom) => (
              <span
                key={dom}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-xs text-rose-700"
              >
                {dom}
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig({
                      ...knowledgeConfig,
                      blockedDomains: knowledgeConfig.blockedDomains.filter((d) => d !== dom),
                    })
                  }
                  className="font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTab === 'images-research') {
    return (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#2878F0]" />
              Research &amp; Verified Image Retrieval Settings
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Control external research providers, Wikimedia Commons licensed diagram retrieval, image limits, and attribution enforcement.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSaveConfig()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2878F0] hover:bg-[#1E63CC] text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Image & Research'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Web Research Provider</label>
            <select
              value={knowledgeConfig.researchProvider}
              onChange={(e) =>
                onChangeConfig({ ...knowledgeConfig, researchProvider: e.target.value as any })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            >
              <option value="gemini_grounding_and_wiki">Gemini Live Search Grounding + Wikipedia</option>
              <option value="internal_only">Internal Archive Only (Disable External Web Calls)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Image Provider</label>
            <select
              value={knowledgeConfig.imageProvider}
              onChange={(e) =>
                onChangeConfig({ ...knowledgeConfig, imageProvider: e.target.value as any })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            >
              <option value="wikimedia_commons">Wikimedia Commons (CC / Public Domain Verified)</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Max Verified Images per Brief (0–8)
            </label>
            <input
              type="number"
              min={0}
              max={8}
              value={knowledgeConfig.maxImagesPerBrief}
              onChange={(e) =>
                onChangeConfig({ ...knowledgeConfig, maxImagesPerBrief: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-3">
          <label className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer">
            <span>Enable Verified Image Retrieval</span>
            <input
              type="checkbox"
              checked={knowledgeConfig.enableImageRetrieval}
              onChange={(e) =>
                onChangeConfig({ ...knowledgeConfig, enableImageRetrieval: e.target.checked })
              }
              className="w-4 h-4 accent-[#2878F0]"
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-800 cursor-pointer">
            <span>Require Verified License &amp; Creator Attribution on Displayed Images</span>
            <input
              type="checkbox"
              checked={knowledgeConfig.requireImageAttribution}
              onChange={(e) =>
                onChangeConfig({ ...knowledgeConfig, requireImageAttribution: e.target.checked })
              }
              className="w-4 h-4 accent-[#2878F0]"
            />
          </label>
        </div>
      </div>
    );
  }

  // CONTENT QUALITY MANAGEMENT
  return (
    <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#2878F0]" />
            Content Quality Review &amp; Brief Regeneration
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Review generated academic briefs, verify source/image counts, flag outdated or inaccurate records, and trigger fresh regeneration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRefreshList()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Catalog
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-3 py-2.5 font-semibold">Topic</th>
              <th className="px-3 py-2.5 font-semibold">Domain / Categories</th>
              <th className="px-3 py-2.5 font-semibold">Sources / Images</th>
              <th className="px-3 py-2.5 font-semibold">Checked</th>
              <th className="px-3 py-2.5 font-semibold">Quality Status</th>
              <th className="px-3 py-2.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {qualityTopics.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No cached academic briefs yet. Searches from Notutorr AI appear here automatically.
                </td>
              </tr>
            ) : (
              qualityTopics.map((item) => (
                <tr key={item.slug} className="hover:bg-slate-50/70">
                  <td className="px-3 py-3 font-semibold text-slate-900">
                    <div>{item.topic}</div>
                    <span className="text-[10px] text-slate-400">v{item.version}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    <span className="font-semibold capitalize">{item.primaryDomain.replace('_', ' ')}</span>
                    <p className="text-[10px] text-slate-500">{item.categories.slice(0, 3).join(', ')}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {item.referencesCount} refs · {item.imagesCount} imgs
                  </td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap">
                    {item.lastCheckedAt ? item.lastCheckedAt.slice(0, 10) : '—'}
                  </td>
                  <td className="px-3 py-3">
                    {item.flaggedForQuality ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold text-[11px]">
                        Flagged{item.qualityNote ? `: ${item.qualityNote}` : ''}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-[11px]">
                        Verified
                      </span>
                    )}
                    <input
                      type="text"
                      placeholder="Reviewer note..."
                      value={flagDrafts[item.slug] ?? item.qualityNote}
                      onChange={(e) =>
                        setFlagDrafts((prev) => ({ ...prev, [item.slug]: e.target.value }))
                      }
                      className="mt-1.5 block w-full px-2 py-1 text-[11px] border border-slate-200 rounded bg-white text-slate-800"
                    />
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      disabled={busySlug === item.slug}
                      onClick={async () => {
                        setBusySlug(item.slug);
                        try {
                          await onFlagTopic(
                            item.slug,
                            !item.flaggedForQuality,
                            flagDrafts[item.slug] ?? item.qualityNote
                          );
                        } finally {
                          setBusySlug(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {item.flaggedForQuality ? 'Clear Flag' : 'Flag'}
                    </button>
                    <button
                      type="button"
                      disabled={busySlug === item.slug}
                      onClick={async () => {
                        setBusySlug(item.slug);
                        try {
                          await onRegenerateTopic(item.slug, item.topic);
                        } finally {
                          setBusySlug(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#2878F0] text-white cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${busySlug === item.slug ? 'animate-spin' : ''}`} />
                      Regenerate
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
