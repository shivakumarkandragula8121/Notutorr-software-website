import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  HelpCircle,
  Maximize2,
  RefreshCw,
  Share2,
  Send,
  X,
} from 'lucide-react';
import type {
  AcademicBrief,
  SourceCategory,
  TopicImageItem,
} from '../../../types/knowledgeEngine';
import { knowledgeEngineApi } from '../../../services/knowledgeEngineApi';

const STICKY_NAV_GROUPS = [
  'Overview',
  'Fundamentals',
  'Detailed Explanation',
  'India Connection',
  'Current Affairs',
  'Data and Reports',
  'Challenges',
  'UPSC Relevance',
  'PYQs',
  'Related Topics',
  'References',
] as const;

function renderInline(text: string): React.ReactNode {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F5F7FC]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2 && !part.startsWith('**')) {
      return (
        <em key={idx} className="italic text-[#D8E1EE]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-[#080F20] border border-[#24344F] text-[#93C5FD] font-mono text-[12px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#60A5FA] hover:underline"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function BriefMarkdown({ content }: { content: string }) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre key={`pre-${i}`} className="my-2 p-3.5 rounded-[12px] border border-[#24344F] bg-[#080F20] overflow-x-auto text-[12.5px] font-mono text-[#E2E8F0]">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\s*\|[\s:-]+\|/.test(lines[i + 1])) {
      const parseCells = (rowStr: string) =>
        rowStr.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parseCells(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseCells(lines[i]));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="my-2 overflow-x-auto rounded-[12px] border border-[#24344F]">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead className="bg-[#080F20] text-[#F5F7FC]">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3.5 py-2 font-semibold border-b border-[#24344F]">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24344F]/70 bg-[#0B1426]">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2 text-[#D5DFEE] align-top">
                      {renderInline(r[cIdx] || '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('#### ') || trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      const level = trimmed.startsWith('#### ') ? 4 : trimmed.startsWith('### ') ? 3 : 2;
      const sliceAt = level + 1;
      blocks.push(
        <h4
          key={`h-${i}`}
          className={`font-semibold text-[#F5F7FC] pt-2 ${
            level === 2 ? 'text-[16px]' : level === 3 ? 'text-[15px]' : 'text-[14px] text-[#93C5FD]'
          }`}
        >
          {renderInline(trimmed.slice(sliceAt))}
        </h4>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* ') || lines[i].trim().startsWith('• '))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="space-y-1.5 pl-4 list-disc marker:text-[#9BAAC0]">
          {items.map((it, idx) => (
            <li key={idx} className="text-[14px] leading-relaxed text-[#E3EAF5]">
              {renderInline(it)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^(\d+\.)\s+(.*)$/);
        if (m) items.push({ num: m[1], text: m[2] });
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="space-y-1.5 pl-1">
          {items.map((it, idx) => (
            <li key={idx} className="flex items-start gap-2 text-[14px] leading-relaxed text-[#E3EAF5]">
              <span className="text-[#9BAAC0] font-semibold shrink-0">{it.num}</span>
              <span className="flex-1">{renderInline(it.text)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    if (trimmed === '---') {
      blocks.push(<hr key={`hr-${i}`} className="border-[#24344F] my-2" />);
      i++;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-[14px] leading-relaxed text-[#E3EAF5]">
        {renderInline(trimmed)}
      </p>
    );
    i++;
  }

  return <div className="space-y-2">{blocks}</div>;
}

interface BriefReadingViewProps {
  brief: AcademicBrief;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onSelectRelatedTopic: (topic: string) => void;
  onRefreshBrief: () => void;
  accentColor?: string;
  showCopy?: boolean;
  followUpEnabled?: boolean;
}

export const BriefReadingView: React.FC<BriefReadingViewProps> = ({
  brief,
  isBookmarked,
  onToggleBookmark,
  onSelectRelatedTopic,
  onRefreshBrief,
  accentColor = '#2878F0',
  showCopy = true,
  followUpEnabled = true,
}) => {
  const [activeNavGroup, setActiveNavGroup] = useState<string>('Overview');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedLearningSpace, setSavedLearningSpace] = useState(false);
  const [savingLS, setSavingLS] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<TopicImageItem | null>(null);
  const [selectedMcqChoices, setSelectedMcqChoices] = useState<Record<number, string>>({});

  // Compact Follow-up Q&A
  const [followInput, setFollowInput] = useState('');
  const [followLoading, setFollowLoading] = useState(false);
  const [followMessages, setFollowMessages] = useState<
    Array<{ sender: 'user' | 'ai'; text: string; sources?: Array<{ title: string; url: string; domain: string }> }>
  >([]);

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const buildCompleteMarkdown = (): string => {
    const header = `# ${brief.topic}\n${brief.subtitle ? `> ${brief.subtitle}\n\n` : '\n'}Categories: ${brief.classification.categories.join(', ')}\nGS Relevance: ${brief.classification.gsPapers.join(', ')}\nLast Checked: ${brief.lastCheckedDate}\n`;
    const body = brief.sections.map((s) => `\n## ${s.title}\n\n${s.markdown}`).join('\n');
    return `${header}${body}`;
  };

  const handleDownloadPdf = () => {
    const htmlSections = brief.sections
      .map(
        (s) =>
          `<section style="margin-bottom:20px;page-break-inside:avoid;">
            <h2 style="font-size:16px;color:#0A2540;border-bottom:1px solid #cbd5e1;padding-bottom:4px;">${s.title}</h2>
            <div style="white-space:pre-wrap;font-size:13px;line-height:1.55;color:#1e293b;">${s.markdown.replace(/</g, '&lt;')}</div>
          </section>`
      )
      .join('');
    const win = window.open('', '_blank', 'width=900,height=720');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>${brief.topic} — Notutorr AI UPSC Brief</title>
          <style>body{font-family:Inter,Arial,sans-serif;padding:32px;max-width:820px;margin:0 auto;}</style>
        </head>
        <body>
          <div style="border-bottom:2px solid #2878F0;padding-bottom:12px;margin-bottom:20px;">
            <div style="font-size:11px;font-weight:700;color:#2878F0;text-transform:uppercase;">NOTUTORR AI — UPSC ACADEMIC BRIEF</div>
            <h1 style="margin:6px 0 4px;font-size:24px;color:#080F20;">${brief.topic}</h1>
            <p style="margin:0;color:#475569;font-size:13px;">${brief.classification.categories.join(' · ')} | Verified: ${brief.lastCheckedDate}</p>
          </div>
          ${htmlSections}
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  };

  const handleSaveLearningSpace = async () => {
    setSavingLS(true);
    try {
      await knowledgeEngineApi.saveToLearningSpace(brief.slug);
      setSavedLearningSpace(true);
    } finally {
      setSavingLS(false);
    }
  };

  const scrollToNavGroup = (group: string) => {
    setActiveNavGroup(group);
    const targetSection = brief.sections.find((s) => s.navGroup === group);
    const elId = targetSection ? `section-${targetSection.key}` : `group-${group.toLowerCase().replace(/\s+/g, '-')}`;
    const el = document.getElementById(elId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followInput.trim();
    if (!q || followLoading) return;

    const nextHistory = [...followMessages, { sender: 'user' as const, text: q }];
    setFollowMessages(nextHistory);
    setFollowInput('');
    setFollowLoading(true);
    try {
      const briefSummary = brief.sections
        .slice(0, 6)
        .map((s) => `${s.title}: ${s.markdown.slice(0, 450)}`)
        .join('\n\n');
      const res = await knowledgeEngineApi.askFollowUp({
        topic: brief.topic,
        briefSummary,
        question: q,
        history: nextHistory.map((m) => ({ sender: m.sender, text: m.text })),
      });
      setFollowMessages([
        ...nextHistory,
        { sender: 'ai', text: res.answer, sources: res.sources },
      ]);
    } catch (err: any) {
      setFollowMessages([
        ...nextHistory,
        { sender: 'ai', text: err?.message || 'Unable to process follow-up right now.' },
      ]);
    } finally {
      setFollowLoading(false);
    }
  };

  // Group references cleanly by SourceCategory
  const refByCategory = new Map<SourceCategory, typeof brief.references>();
  for (const r of brief.references) {
    const arr = refByCategory.get(r.category) || [];
    arr.push(r);
    refByCategory.set(r.category, arr);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Card */}
      <div className="bg-[#0B1426] border border-[#24344F] rounded-[14px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {brief.classification.categories.map((cat) => (
                <span
                  key={cat}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#111D33] text-[#93C5FD] border border-[#24344F]"
                >
                  {cat}
                </span>
              ))}
              {brief.classification.gsPapers.map((paper) => (
                <span
                  key={paper}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#2878F0]/15 text-[#60A5FA] border border-[#2878F0]/30"
                >
                  {paper}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F7FC] tracking-tight">
              {brief.topic}
            </h1>
            {brief.subtitle && (
              <p className="text-sm text-[#9BAAC0] leading-relaxed">{brief.subtitle}</p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9BAAC0]">
              <span>Last verified: <strong className="text-[#F5F7FC]">{brief.lastCheckedDate}</strong></span>
              <span>·</span>
              <span>{brief.liveResearchUsed ? 'Live research sources attached' : 'Reference digest'}</span>
              {brief.cached && <span>· Cached brief (v{brief.version})</span>}
            </div>
          </div>
        </div>

        {brief.verificationNotice && (
          <div className="px-3.5 py-2.5 rounded-[10px] bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
            {brief.verificationNotice}
          </div>
        )}

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#24344F]">
          {showCopy && (
            <button
              type="button"
              onClick={() => handleCopyText('full-brief', buildCompleteMarkdown())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-xs font-medium text-[#F5F7FC] cursor-pointer"
            >
              {copiedKey === 'full-brief' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'full-brief' ? 'Copied Brief' : 'Copy Complete Brief'}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-xs font-medium text-[#F5F7FC] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={handleSaveLearningSpace}
            disabled={savingLS || savedLearningSpace}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-xs font-medium text-[#F5F7FC] cursor-pointer disabled:opacity-70"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#60A5FA]" />
            {savedLearningSpace ? 'Saved to Learning Space' : 'Save to My Learning Space'}
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border text-xs font-medium cursor-pointer ${
              isBookmarked
                ? 'border-[#2878F0] bg-[#2878F0]/15 text-[#60A5FA]'
                : 'border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-[#F5F7FC]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button
            type="button"
            onClick={() => handleCopyText('share-link', `${brief.topic} — UPSC Research Brief:\n${buildCompleteMarkdown().slice(0, 600)}...`)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-xs font-medium text-[#F5F7FC] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            {copiedKey === 'share-link' ? 'Share Summary Copied' : 'Share'}
          </button>
          <button
            type="button"
            onClick={() => scrollToNavGroup('UPSC Relevance')}
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold text-white cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Generate MCQs
          </button>
          <button
            type="button"
            onClick={onRefreshBrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#24344F] bg-[#111D33] hover:bg-[#182846] text-xs font-medium text-[#9BAAC0] hover:text-[#F5F7FC] cursor-pointer ml-auto"
            title="Re-run live web research"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Mobile Sticky Jump Selector */}
      <div className="lg:hidden sticky top-0 z-20 bg-[#080F20]/95 backdrop-blur-sm py-2 border-b border-[#24344F]">
        <select
          value={activeNavGroup}
          onChange={(e) => scrollToNavGroup(e.target.value)}
          className="w-full px-3.5 py-2 text-xs font-semibold rounded-[10px] bg-[#0B1426] border border-[#24344F] text-[#F5F7FC]"
        >
          {STICKY_NAV_GROUPS.map((g) => (
            <option key={g} value={g}>
              Jump to: {g}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop Split: Sticky Navigation + Academic Brief Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav className="hidden lg:block lg:col-span-3 sticky top-4 bg-[#0B1426] border border-[#24344F] rounded-[14px] p-3 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9BAAC0] px-2.5 pb-1.5">
            Brief Sections
          </p>
          {STICKY_NAV_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => scrollToNavGroup(group)}
              className={`w-full text-left px-3 py-2 rounded-[10px] text-xs font-medium transition-colors cursor-pointer ${
                activeNavGroup === group
                  ? 'bg-[#2878F0] text-white font-semibold'
                  : 'text-[#9BAAC0] hover:bg-[#111D33] hover:text-[#F5F7FC]'
              }`}
            >
              {group}
            </button>
          ))}
        </nav>

        <div className="lg:col-span-9 space-y-5 min-w-0">
          {/* Verified Images & Diagrams Gallery */}
          {brief.images.length > 0 && (
            <div className="bg-[#0B1426] border border-[#24344F] rounded-[14px] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#F5F7FC]">Verified Visuals &amp; Diagrams</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {brief.images.map((img) => (
                  <div
                    key={img.id}
                    className="bg-[#080F20] border border-[#24344F] rounded-[12px] overflow-hidden flex flex-col"
                  >
                    <div
                      onClick={() => setLightboxImage(img)}
                      className="relative h-40 bg-[#111D33] flex items-center justify-center cursor-pointer group overflow-hidden"
                    >
                      <img
                        src={img.thumbnailUrl || img.url}
                        alt={img.caption}
                        className="w-full h-full object-contain p-1"
                      />
                      <span className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="p-3 space-y-1 text-[11px] flex-1 flex flex-col justify-between">
                      <p className="font-medium text-[#F5F7FC] line-clamp-2">{img.caption}</p>
                      <div className="text-[#9BAAC0] space-y-0.5 pt-1">
                        <p className="truncate">By: {img.creatorOrOrg}</p>
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-[#111D33] border border-[#24344F] text-[10px]">
                            {img.license}
                          </span>
                          <a
                            href={img.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#60A5FA] hover:underline"
                          >
                            Source <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Render Ordered Academic Sections + Enriched Visual Sub-Blocks */}
          {brief.sections.map((section) => {
            const isCollapsed = Boolean(collapsedSections[section.key]);
            return (
              <section
                key={section.key}
                id={`section-${section.key}`}
                className="bg-[#0B1426] border border-[#24344F] rounded-[14px] overflow-hidden scroll-mt-4"
              >
                <div className="px-5 py-3.5 bg-[#111D33]/60 border-b border-[#24344F] flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-[#F5F7FC]">{section.title}</h2>
                  <div className="flex items-center gap-1.5">
                    {showCopy && (
                      <button
                        type="button"
                        onClick={() => handleCopyText(section.key, `## ${section.title}\n\n${section.markdown}`)}
                        className="p-1.5 rounded-lg text-[#9BAAC0] hover:text-[#F5F7FC] hover:bg-[#080F20] cursor-pointer"
                        title="Copy section"
                      >
                        {copiedKey === section.key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedSections((prev) => ({
                          ...prev,
                          [section.key]: !prev[section.key],
                        }))
                      }
                      className="p-1.5 rounded-lg text-[#9BAAC0] hover:text-[#F5F7FC] hover:bg-[#080F20] cursor-pointer"
                      aria-label="Toggle section"
                    >
                      {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="p-5 space-y-4">
                    <BriefMarkdown content={section.markdown} />

                    {/* Section 8 Extra: Structured Recent Developments Cards */}
                    {section.key === 'recent_developments' && brief.recentDevelopments.length > 0 && (
                      <div className="space-y-3 pt-2 border-t border-[#24344F]">
                        {brief.recentDevelopments.map((dev, idx) => (
                          <div key={idx} className="bg-[#080F20] border border-[#24344F] rounded-[12px] p-4 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#2878F0]/15 text-[#60A5FA] border border-[#2878F0]/30">
                                {dev.statusTag}
                              </span>
                              <span className="text-[11px] text-[#9BAAC0]">
                                Event: {dev.eventDate} · Published: {dev.publicationDate}
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-[#F5F7FC]">{dev.headline}</h4>
                            <p className="text-[13px] text-[#D5DFEE] leading-relaxed">{dev.detailedExplanation || dev.summary}</p>
                            <div className="text-xs text-[#9BAAC0] space-y-1">
                              {dev.indiaPosition && (
                                <p><strong className="text-[#F5F7FC]">India&apos;s Position:</strong> {dev.indiaPosition}</p>
                              )}
                              <p><strong className="text-[#F5F7FC]">UPSC Relevance:</strong> {dev.upscRelevance}</p>
                            </div>
                            {dev.sourceUrl && (
                              <a
                                href={dev.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#60A5FA] hover:underline"
                              >
                                {dev.sourceName || 'Original Source'} <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Section 9 Extra: Statistics Table */}
                    {section.key === 'data_reports' && brief.statistics.length > 0 && (
                      <div className="overflow-x-auto rounded-[12px] border border-[#24344F] mt-2">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-[#080F20] text-[#F5F7FC]">
                            <tr>
                              <th className="px-3.5 py-2.5 border-b border-[#24344F]">Indicator</th>
                              <th className="px-3.5 py-2.5 border-b border-[#24344F]">Value</th>
                              <th className="px-3.5 py-2.5 border-b border-[#24344F]">Year</th>
                              <th className="px-3.5 py-2.5 border-b border-[#24344F]">Organisation</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#24344F]/70 bg-[#0B1426]">
                            {brief.statistics.map((st, idx) => (
                              <tr key={idx}>
                                <td className="px-3.5 py-2 text-[#F5F7FC] font-medium">{st.metric}</td>
                                <td className="px-3.5 py-2 text-[#60A5FA] font-semibold">
                                  {st.value} {st.unit}
                                </td>
                                <td className="px-3.5 py-2 text-[#9BAAC0]">{st.referenceYear}</td>
                                <td className="px-3.5 py-2 text-[#D5DFEE]">
                                  {st.sourceUrl ? (
                                    <a href={st.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] hover:underline">
                                      {st.organization}
                                    </a>
                                  ) : (
                                    st.organization
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Section 13 Extra: Syllabus Table */}
                    {section.key === 'syllabus_integration' && brief.syllabusMappings.length > 0 && (
                      <div className="overflow-x-auto rounded-[12px] border border-[#24344F] mt-2">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead className="bg-[#080F20] text-[#F5F7FC]">
                            <tr>
                              <th className="px-3.5 py-2 border-b border-[#24344F]">Paper</th>
                              <th className="px-3.5 py-2 border-b border-[#24344F]">Syllabus Theme</th>
                              <th className="px-3.5 py-2 border-b border-[#24344F]">Connection</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#24344F]/70">
                            {brief.syllabusMappings.map((syl, idx) => (
                              <tr key={idx}>
                                <td className="px-3.5 py-2 font-semibold text-[#60A5FA] whitespace-nowrap">{syl.paper}</td>
                                <td className="px-3.5 py-2 text-[#F5F7FC]">{syl.syllabusTheme}</td>
                                <td className="px-3.5 py-2 text-[#D5DFEE]">{syl.connection}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Section 14 Extra: Interactive Prelims MCQs */}
                    {section.key === 'prelims_relevance' && brief.prelimsMcqs.length > 0 && (
                      <div className="space-y-3 pt-3 border-t border-[#24344F]">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                          Interactive Prelims Practice MCQs
                        </h4>
                        {brief.prelimsMcqs.map((mcq, qIdx) => {
                          const picked = selectedMcqChoices[qIdx];
                          const labels = ['A', 'B', 'C', 'D'] as const;
                          return (
                            <div key={qIdx} className="bg-[#080F20] border border-[#24344F] rounded-[12px] p-4 space-y-2.5">
                              <p className="text-xs sm:text-[13px] font-medium text-[#F5F7FC] whitespace-pre-wrap">
                                Q{qIdx + 1}. {mcq.question}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {mcq.options.map((opt, oIdx) => {
                                  const letter = labels[oIdx];
                                  const isPicked = picked === letter;
                                  const isCorrect = mcq.correctAnswer === letter;
                                  let cls = 'bg-[#111D33] border-[#24344F] text-[#D5DFEE] hover:border-[#2878F0]';
                                  if (picked) {
                                    if (isCorrect) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300';
                                    else if (isPicked) cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                                  }
                                  return (
                                    <button
                                      key={letter}
                                      type="button"
                                      onClick={() =>
                                        setSelectedMcqChoices((prev) => ({ ...prev, [qIdx]: letter }))
                                      }
                                      className={`text-left px-3 py-2 rounded-[10px] border text-xs transition-colors cursor-pointer ${cls}`}
                                    >
                                      <strong className="mr-1.5">({letter})</strong> {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {picked && (
                                <p className="text-xs text-[#9BAAC0] pt-1">
                                  <strong className="text-[#F5F7FC]">Explanation ({mcq.correctAnswer}):</strong>{' '}
                                  {mcq.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Section 17 Extra: Clickable Related Topic Nodes */}
                    {section.key === 'related_topics' && brief.relatedTopics.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#24344F]">
                        {brief.relatedTopics.map((rel) => (
                          <button
                            key={rel.title}
                            type="button"
                            onClick={() => onSelectRelatedTopic(rel.title)}
                            className="px-3 py-1.5 rounded-[10px] bg-[#111D33] hover:bg-[#2878F0] border border-[#24344F] hover:border-[#2878F0] text-xs font-medium text-[#F5F7FC] transition-colors cursor-pointer"
                            title={rel.reason}
                          >
                            {rel.title} &rarr;
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Section 18 Extra: Categorized References */}
                    {section.key === 'references' && refByCategory.size > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#24344F]">
                        {Array.from(refByCategory.entries()).map(([cat, list]) => (
                          <div key={cat} className="bg-[#080F20] border border-[#24344F] rounded-[12px] p-3.5 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">{cat}</p>
                            <ul className="space-y-1.5">
                              {list.map((r) => (
                                <li key={r.id} className="text-xs">
                                  <a
                                    href={r.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#60A5FA] hover:underline inline-flex items-center gap-1"
                                  >
                                    <span>{r.title}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </a>
                                  <span className="text-[10px] text-[#9BAAC0] block">
                                    {r.domain}{r.publicationDate ? ` · ${r.publicationDate}` : ''}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          {/* Phase 9: Separate Compact Follow-Up AI Assistance */}
          {followUpEnabled && (
            <div className="bg-[#0B1426] border border-[#24344F] rounded-[14px] p-5 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#F5F7FC]">Follow-Up Questions on {brief.topic}</h3>
                <p className="text-xs text-[#9BAAC0]">
                  Ask any targeted doubt about this academic brief without regenerating the whole article.
                </p>
              </div>

              {followMessages.length > 0 && (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {followMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-[12px] p-3.5 text-xs sm:text-[13px] ${
                        m.sender === 'user'
                          ? 'bg-[#2878F0] text-white ml-8'
                          : 'bg-[#080F20] border border-[#24344F] text-[#E3EAF5] mr-4'
                      }`}
                    >
                      {m.sender === 'ai' ? <BriefMarkdown content={m.text} /> : <p>{m.text}</p>}
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-[#24344F] flex flex-wrap gap-2">
                          {m.sources.map((s, sIdx) => (
                            <a
                              key={sIdx}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-[#60A5FA] hover:underline"
                            >
                              {s.domain || s.title}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleFollowUpSubmit} className="flex items-center gap-2.5">
                <input
                  type="text"
                  value={followInput}
                  onChange={(e) => setFollowInput(e.target.value)}
                  placeholder="Ask anything about this topic..."
                  className="flex-1 bg-[#111D33] text-[#F5F7FC] placeholder:text-[#9BAAC0] text-xs sm:text-sm px-4 py-2.5 rounded-[12px] border border-[#24344F] focus:outline-none focus:border-[#2878F0]"
                />
                <button
                  type="submit"
                  disabled={!followInput.trim() || followLoading}
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {followLoading ? 'Answering...' : 'Ask'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#0B1426] border border-[#24344F] rounded-[14px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#24344F] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F5F7FC] truncate">{lightboxImage.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-lg text-[#9BAAC0] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#080F20] flex items-center justify-center max-h-[65vh]">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.caption}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 text-xs text-[#9BAAC0] flex flex-wrap items-center justify-between gap-2">
              <span>{lightboxImage.attribution}</span>
              <a
                href={lightboxImage.sourcePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#60A5FA] hover:underline inline-flex items-center gap-1"
              >
                Open Source Page <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
