import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  History,
  Loader2,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { caIntelligenceService } from '../../../../../services/caIntelligenceService';
import type {
  CaApprovalHistory,
  CaArticleSections,
  CaDraftVersion,
  CaGeneratedArticle,
  CaGeneratedMcq,
  CaMainsQuestion,
  CaModelAnswerOutline,
} from '../../../../../types/caIntelligence';

interface CaPackageReviewModalProps {
  article: CaGeneratedArticle | null;
  mcqs: CaGeneratedMcq[];
  mainsQuestions: CaMainsQuestion[];
  outlines: CaModelAnswerOutline[];
  versions: CaDraftVersion[];
  approvalHistory: CaApprovalHistory[];
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

type ModalTab = 'article' | 'teaching' | 'angles' | 'mcqs' | 'mains' | 'qa_history';

const ARTICLE_TEXT_FIELDS: Array<{ key: keyof CaArticleSections; label: string }> = [
  { key: 'whyInNews', label: '2. Why in the News?' },
  { key: 'introduction', label: '3. Introduction' },
  { key: 'backgroundAndHistory', label: '4. Background and Historical Context' },
  { key: 'understandingTheIssue', label: '5. Understanding the Issue' },
  { key: 'latestDevelopments', label: '6. Latest Developments' },
  { key: 'constitutionalAndLegal', label: '8. Constitutional and Legal Dimensions' },
  { key: 'governmentInitiatives', label: '9. Government Initiatives' },
  { key: 'institutionalFramework', label: '10. Institutional Framework' },
  { key: 'challengesAndCriticism', label: '11. Challenges and Criticism' },
  { key: 'opportunities', label: '12. Opportunities' },
  { key: 'internationalPerspective', label: '13. International Perspective' },
  { key: 'staticSyllabusConnections', label: '14. Static Syllabus Connections' },
  { key: 'mainsAnalysis', label: '16. Mains Analysis' },
  { key: 'wayForward', label: '17. Way Forward' },
  { key: 'conclusion', label: '18. Conclusion' },
];

export const CaPackageReviewModal: React.FC<CaPackageReviewModalProps> = ({
  article,
  mcqs,
  mainsQuestions,
  outlines,
  versions,
  approvalHistory,
  onClose,
  onRefresh,
  onNotify,
}) => {
  const [tab, setTab] = useState<ModalTab>('article');
  const [title, setTitle] = useState('');
  const [gsPaper, setGsPaper] = useState('GS-2');
  const [subject, setSubject] = useState('');
  const [sections, setSections] = useState<CaArticleSections | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [regenInstruction, setRegenInstruction] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!article) return;
    setTitle(article.title);
    setGsPaper(article.gsPaper);
    setSubject(article.subject);
    setSections({ ...article.sections });
    setReviewerNotes('');
    setTab('article');
  }, [article]);

  if (!article || !sections) return null;

  const handleSaveEdit = async () => {
    setBusy(true);
    try {
      await caIntelligenceService.updateArticle(article.id, {
        title,
        gsPaper,
        subject,
        sections,
        changeSummary: reviewerNotes.trim() || 'Admin editorial revision',
      });
      await onRefresh();
      onNotify('success', `Saved draft edit (v${article.versionNumber + 1}).`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to save edit');
    } finally {
      setBusy(false);
    }
  };

  const handleRegenerate = async (target: 'sections' | 'teachingNotes' | 'examAngles') => {
    setBusy(true);
    try {
      await caIntelligenceService.regenerateSection(article.id, target, regenInstruction);
      await onRefresh();
      onNotify('success', `Regenerated ${target} with updated instructions.`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Regeneration failed');
    } finally {
      setBusy(false);
    }
  };

  const handleApproval = async (
    action: 'Approve' | 'Request Revision' | 'Reject' | 'Save Draft' | 'Approve and Publish',
  ) => {
    setBusy(true);
    try {
      await caIntelligenceService.submitApproval(article.id, action, reviewerNotes);
      await onRefresh();
      onNotify('success', `${action} completed for "${title}".`);
      if (action === 'Approve and Publish' || action === 'Reject') onClose();
    } catch (err: any) {
      onNotify('error', err?.message || 'Approval action failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-120 flex items-center justify-center bg-black/80 backdrop-blur-xs p-2 sm:p-5"
      onClick={() => !busy && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[94vh] rounded-2xl bg-[#101319] border border-[#293A52] text-[#F4F7FC] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#141B26] border-b border-[#1F2C3F] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-[#1677F8]/20 text-[#38BDF8] font-bold">
                {article.priorityTier}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#172235] border border-[#293A52] text-[#CBD5E1] font-bold">
                {article.approvalStatus}
              </span>
              <span className="text-[#94A3B8]">
                v{article.versionNumber} · QA Score: {article.qaReport?.completenessScore ?? 0}%
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-white truncate mt-1">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#172235] text-[#94A3B8] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="px-5 py-2.5 bg-[#101319] border-b border-[#1F2C3F] flex items-center gap-2 overflow-x-auto shrink-0 text-xs">
          {(
            [
              { id: 'article', label: '19-Section Article Editor', Icon: BookOpen },
              { id: 'teaching', label: 'Faculty Teaching Engine (8 Qs)', Icon: Sparkles },
              { id: 'angles', label: 'Exam Angles & Static-Dynamic', Icon: Compass },
              { id: 'mcqs', label: `Prelims MCQs (${mcqs.length})`, Icon: CheckCircle2 },
              { id: 'mains', label: `Mains + Outlines (${mainsQuestions.length})`, Icon: ShieldCheck },
              { id: 'qa_history', label: 'QA & Version History', Icon: History },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold shrink-0 border transition ${
                tab === id
                  ? 'bg-[#1677F8] border-[#3294FF] text-white'
                  : 'bg-[#141B26] border-[#1F2C3F] text-[#94A3B8] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {tab === 'article' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#94A3B8] mb-1">1. Article Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#94A3B8] mb-1">GS Paper</label>
                  <input
                    type="text"
                    value={gsPaper}
                    onChange={(e) => setGsPaper(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#94A3B8] mb-1">Primary Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {ARTICLE_TEXT_FIELDS.map(({ key, label }) => (
                  <div key={key} className="space-y-1">
                    <label className="block font-bold text-[#38BDF8]">{label}</label>
                    <textarea
                      rows={3}
                      value={String(sections[key] || '')}
                      onChange={(e) => setSections({ ...sections, [key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#E2E8F0] leading-relaxed outline-none focus:border-[#1677F8]"
                    />
                  </div>
                ))}

                <div className="space-y-1">
                  <label className="block font-bold text-[#38BDF8]">7. Important Facts &amp; Data (one per line)</label>
                  <textarea
                    rows={4}
                    value={(sections.importantFactsAndData || []).join('\n')}
                    onChange={(e) =>
                      setSections({
                        ...sections,
                        importantFactsAndData: e.target.value.split(/\r?\n/).filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#E2E8F0]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#38BDF8]">15. Prelims Pointers (one per line)</label>
                  <textarea
                    rows={4}
                    value={(sections.prelimsPointers || []).join('\n')}
                    onChange={(e) =>
                      setSections({
                        ...sections,
                        prelimsPointers: e.target.value.split(/\r?\n/).filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#141B26] border border-[#293A52] text-[#E2E8F0]"
                  />
                </div>
              </div>

              {/* 19. Source References */}
              <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                <div className="font-bold text-[#38BDF8]">19. Verified Source References</div>
                {article.sourceReferences.map((s, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-[#CBD5E1]">
                    <span>
                      <strong>{s.sourceName}</strong> — {s.originalHeadline} ({s.publicationDate}) [{s.verificationStatus}]
                    </span>
                    {s.originalUrl && (
                      <a
                        href={s.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline"
                      >
                        Source URL <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'teaching' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#141B26] border border-[#1F2C3F]">
                <input
                  type="text"
                  value={regenInstruction}
                  onChange={(e) => setRegenInstruction(e.target.value)}
                  placeholder="Optional instruction to regenerate Faculty Teaching Notes..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B111C] border border-[#293A52] text-white"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRegenerate('teachingNotes')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#172235] border border-[#293A52] text-[#38BDF8] font-bold"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate Teaching
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    ['1. What happened?', article.teachingNotes.whatHappened],
                    ['2. Why did it happen?', article.teachingNotes.whyItHappened],
                    ['3. Underlying Concept', article.teachingNotes.underlyingConcept],
                    ['4. Why UPSC Aspirants Should Study It', article.teachingNotes.whyAspirantsStudy],
                    ['5. What the Syllabus Expects', article.teachingNotes.whatSyllabusExpects],
                    ['6. How UPSC Frames Questions', article.teachingNotes.howUpscFramesQuestions],
                    ['Analogies & Classroom Examples', article.teachingNotes.analogiesAndExamples],
                  ] as const
                ).map(([q, ans]) => (
                  <div key={q} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-1.5">
                    <div className="font-bold text-[#38BDF8]">{q}</div>
                    <p className="text-[#CBD5E1] leading-relaxed">{ans || '—'}</p>
                  </div>
                ))}
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-1.5">
                  <div className="font-bold text-emerald-300">7. What Students Should Remember</div>
                  <ul className="list-disc pl-5 space-y-1 text-[#CBD5E1]">
                    {(article.teachingNotes.whatToRemember || []).map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-1.5">
                  <div className="font-bold text-amber-300">8. What Students Should Avoid Memorising</div>
                  <ul className="list-disc pl-5 space-y-1 text-[#CBD5E1]">
                    {(article.teachingNotes.whatToAvoidMemorising || []).map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {tab === 'angles' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Static-Dynamic Integration</div>
                  <p><strong>Static Link:</strong> {article.staticDynamic.staticSyllabusConnection}</p>
                  <p><strong>Dynamic Shift:</strong> {article.staticDynamic.dynamicDevelopment}</p>
                  <p><strong>Constitutional Provisions:</strong> {(article.staticDynamic.constitutionalProvisions || []).join(', ') || '—'}</p>
                  <p><strong>Laws &amp; Policies:</strong> {(article.staticDynamic.lawsAndPolicies || []).join(', ') || '—'}</p>
                  <p><strong>Institutions:</strong> {(article.staticDynamic.importantInstitutions || []).join(', ') || '—'}</p>
                </div>
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Potential UPSC Examination Angles</div>
                  <p><strong>Prelims Angles:</strong> {(article.examAngles.prelimsAngles || []).join(' • ')}</p>
                  <p><strong>Mains Angles:</strong> {(article.examAngles.mainsAngles || []).join(' • ')}</p>
                  <p><strong>Conceptual Traps:</strong> {(article.examAngles.conceptualTraps || []).join(' • ')}</p>
                  <p><strong>Historical Patterns:</strong> {article.examAngles.historicalQuestionPatterns}</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'mcqs' && (
            <div className="space-y-3">
              {mcqs.map((m, idx) => (
                <div key={m.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#1677F8]/20 text-[#38BDF8] font-bold">Q{idx + 1}</span>
                      <span className="px-2 py-0.5 rounded bg-[#172235] text-[#CBD5E1]">{m.questionFormat}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">{m.difficultyLevel}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">{m.approvalStatus}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await caIntelligenceService.decideQuestionApproval('mcq', m.id, 'Approved');
                          await onRefresh();
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                      >
                        <ThumbsUp className="w-3 h-3" /> Approve MCQ
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await caIntelligenceService.decideQuestionApproval('mcq', m.id, 'Rejected');
                          await onRefresh();
                        }}
                        className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold inline-flex items-center gap-1"
                      >
                        <ThumbsDown className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-white whitespace-pre-line">{m.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {(['A', 'B', 'C', 'D'] as const).map((letter, oIdx) => (
                      <div
                        key={letter}
                        className={`px-3 py-1.5 rounded-lg border ${
                          m.correctAnswer === letter
                            ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 font-bold'
                            : 'bg-[#101319] border-[#1F2C3F] text-[#CBD5E1]'
                        }`}
                      >
                        <strong>({letter})</strong> {m.options[oIdx]}
                      </div>
                    ))}
                  </div>
                  <p className="text-[#94A3B8]">
                    <strong className="text-[#38BDF8]">Explanation:</strong> {m.detailedExplanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'mains' && (
            <div className="space-y-4">
              {mainsQuestions.map((q) => {
                const outline = outlines.find((o) => o.mainsQuestionId === q.id);
                return (
                  <div key={q.id} className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                          {q.marks} Marks · {q.suggestedWordLimit} Words
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#172235] text-[#CBD5E1]">{q.directiveVerb}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">{q.approvalStatus}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await caIntelligenceService.decideQuestionApproval('mains', q.id, 'Approved');
                            await onRefresh();
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
                        >
                          Approve Question
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await caIntelligenceService.decideQuestionApproval('mains', q.id, 'Rejected');
                            await onRefresh();
                          }}
                          className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-extrabold text-white">{q.question}</p>
                    {outline && (
                      <div className="p-3 rounded-xl bg-[#101319] border border-[#1F2C3F] space-y-1.5 text-[#CBD5E1]">
                        <div className="font-bold text-[#38BDF8]">Model Answer Outline</div>
                        <p><strong>Introduction:</strong> {outline.introduction}</p>
                        <p><strong>Main Arguments:</strong> {(outline.mainArguments || []).join(' • ')}</p>
                        <p><strong>Dimensions:</strong> {(outline.multipleDimensions || []).join(', ')}</p>
                        <p><strong>Way Forward:</strong> {outline.wayForward}</p>
                        <p><strong>Conclusion:</strong> {outline.conclusion}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'qa_history' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                <div className="font-bold text-white">Quality Assurance Validation ({article.qaReport.completenessScore}%)</div>
                {(article.qaReport.checks || []).map((c, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 py-1 border-b border-[#1F2C3F] last:border-0">
                    <span>{c.name}</span>
                    <span className={c.passed ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                      {c.passed ? 'PASS' : 'FLAG'}: {c.details}
                    </span>
                  </div>
                ))}
                {article.qaReport.humanVerificationRequired && (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" /> Flagged items require administrator review before publishing.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Draft Versions ({versions.length})</div>
                  {versions.map((v) => (
                    <div key={v.id} className="py-1 border-b border-[#1F2C3F] text-[#CBD5E1]">
                      <strong>v{v.versionNumber}</strong> by {v.editedBy} — {v.changeSummary}
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-[#141B26] border border-[#1F2C3F] space-y-2">
                  <div className="font-bold text-[#38BDF8]">Approval Audit History ({approvalHistory.length})</div>
                  {approvalHistory.map((h) => (
                    <div key={h.id} className="py-1 border-b border-[#1F2C3F] text-[#CBD5E1]">
                      <strong>{h.action}</strong> ({h.previousStatus} → {h.newStatus}) by {h.reviewedBy}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Editorial & Mandatory Approval Controls */}
        <div className="px-5 py-3.5 bg-[#141B26] border-t border-[#1F2C3F] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0 text-xs">
          <input
            type="text"
            value={reviewerNotes}
            onChange={(e) => setReviewerNotes(e.target.value)}
            placeholder="Reviewer notes / revision feedback (recorded in approval history)..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#0B111C] border border-[#293A52] text-white outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleSaveEdit}
              className="px-3 py-2 rounded-xl bg-[#172235] border border-[#293A52] text-white font-bold inline-flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft Edit
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleApproval('Request Revision')}
              className="px-3 py-2 rounded-xl bg-amber-600/25 border border-amber-500/40 text-amber-200 font-bold"
            >
              Request Revision
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleApproval('Reject')}
              className="px-3 py-2 rounded-xl bg-rose-600/25 border border-rose-500/40 text-rose-200 font-bold"
            >
              Reject
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleApproval('Approve')}
              className="px-3 py-2 rounded-xl bg-[#1677F8] hover:bg-[#3294FF] text-white font-bold"
            >
              Approve Package
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleApproval('Approve and Publish')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold inline-flex items-center gap-1.5"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Approve &amp; Publish to Notutorr
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
