import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, FileText, Save, X } from 'lucide-react';
import { CmsInstructionDoc } from '../../../../types/practiceCms';
import { practiceCmsService } from '../../../../services/practiceCmsService';
import { AdminRichTextEditor } from '../../components/AdminRichTextEditor';

interface InstructionsCmsTabProps {
  docs: CmsInstructionDoc[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export const InstructionsCmsTab: React.FC<InstructionsCmsTabProps> = ({
  docs,
  onRefresh,
  onToast,
}) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(docs[0]?.slug || 'prelims-gs');
  const currentDoc = docs.find((d) => d.slug === selectedSlug) || docs[0];
  const [draftHtml, setDraftHtml] = useState<string>(currentDoc?.draftHtml || '');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (currentDoc) setDraftHtml(currentDoc.draftHtml || '');
  }, [currentDoc]);

  const handleSave = async (publishNow: boolean) => {
    if (!currentDoc) return;
    setSaving(true);
    try {
      await practiceCmsService.saveInstruction(currentDoc.slug, draftHtml, publishNow);
      await onRefresh();
      onToast(
        publishNow
          ? `"${currentDoc.title}" published to student instruction modals.`
          : `Draft saved for "${currentDoc.title}".`
      );
    } catch (err: any) {
      onToast(err?.message || 'Failed to save instruction.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Sidebar list of instruction templates */}
      <div className="lg:col-span-4 rounded-2xl bg-[#172235] border border-[#293A52] p-3 space-y-1.5 h-fit">
        <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#778397]">
          Instruction &amp; Guideline Editors ({docs.length})
        </div>
        {docs.map((doc) => {
          const active = doc.slug === selectedSlug;
          return (
            <button
              key={doc.slug}
              type="button"
              onClick={() => setSelectedSlug(doc.slug)}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#1677F8] text-white'
                  : 'bg-[#141B26] text-[#A6B1C2] hover:text-[#F4F7FC] border border-[#293A52]'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{doc.title}</span>
              </span>
              <span className="text-[10px] font-mono opacity-80">v{doc.version}</span>
            </button>
          );
        })}
      </div>

      {/* Rich Text Editor Area */}
      <div className="lg:col-span-8 rounded-2xl bg-[#172235] border border-[#293A52] p-5 space-y-4">
        {currentDoc ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293A52] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F4F7FC]">{currentDoc.title}</h3>
                <p className="text-[11px] text-[#778397]">
                  Slug: <span className="font-mono">{currentDoc.slug}</span> · Published v{currentDoc.version}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#A6B1C2] hover:text-[#F4F7FC] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#293A52] bg-[#141B26] text-xs font-semibold text-[#F4F7FC] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1677F8] hover:bg-[#2684FF] text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Publish to Students</span>
                </button>
              </div>
            </div>

            <AdminRichTextEditor
              value={draftHtml}
              onChange={setDraftHtml}
              minHeight={320}
              placeholder="Write instructions using headings, bold emphasis, numbered lists, bullets, tables, or links..."
            />
          </>
        ) : (
          <div className="p-8 text-center text-xs text-[#778397]">Select an instruction template.</div>
        )}
      </div>

      {/* Preview Modal */}
      {previewOpen && currentDoc && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#141B26] border border-[#293A52] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#293A52] pb-2">
              <span className="text-sm font-bold text-[#F4F7FC]">
                Student Preview · {currentDoc.title}
              </span>
              <button type="button" onClick={() => setPreviewOpen(false)} className="text-[#A6B1C2]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className="prose prose-invert prose-sm max-w-none text-xs text-[#A6B1C2] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: draftHtml }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
