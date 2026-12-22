import React, { useState, useRef, useEffect } from 'react';
import { X, Image as ImageIcon, Eye, Save, Send, Trash2, Hash, AtSign } from 'lucide-react';
import { officersSpaceService } from '../../services/officersSpaceService';

interface CreateDiscussionModalProps {
  isOpen: boolean;
  categories: any[];
  onClose: () => void;
  onPublished: () => void;
}

export const CreateDiscussionModal: React.FC<CreateDiscussionModalProps> = ({
  isOpen,
  categories,
  onClose,
  onPublished,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-general');
  const [hashtagsText, setHashtagsText] = useState('');
  const [mentionsText, setMentionsText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [draftId, setDraftId] = useState<string>('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!categoryId && categories[0]?.id) setCategoryId(categories[0].id);
  }, [categories, categoryId]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setError('');
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError('Only image files (PNG, JPG, WEBP, SVG) are allowed. Video uploads are strictly prohibited.');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Each image must be under 5MB.');
        continue;
      }
      const reader = new FileReader();
      setUploading(true);
      reader.onload = async () => {
        try {
          const res = await officersSpaceService.uploadImage(file.name, String(reader.result || ''));
          if (res?.imageUrl) setImages((prev) => [...prev, res.imageUrl].slice(0, 6));
        } catch (err: any) {
          setError(err?.message || 'Image upload failed.');
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const parsedTags = hashtagsText
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t}`));

  const parsedMentions = mentionsText
    .split(/[,\s]+/)
    .map((m) => m.trim())
    .filter(Boolean)
    .map((m) => (m.startsWith('@') ? m : `@${m}`));

  const handleSaveDraft = async () => {
    const res = await officersSpaceService.saveDraft({
      id: draftId || undefined,
      title,
      content,
      categoryId,
      hashtags: parsedTags,
      images,
    });
    if (res?.id) setDraftId(res.id);
    setError('');
    alert('Draft saved!');
  };

  const handlePublish = async () => {
    if (!content.trim()) {
      setError('Discussion content is required.');
      return;
    }
    setPublishing(true);
    setError('');
    try {
      await officersSpaceService.createPost({
        title: title.trim(),
        content: content.trim(),
        categoryId,
        postType: 'discussion',
        images,
        hashtags: parsedTags,
        mentions: parsedMentions,
      });
      if (draftId) await officersSpaceService.deleteDraft(draftId).catch(() => {});
      setTitle('');
      setContent('');
      setHashtagsText('');
      setMentionsText('');
      setImages([]);
      setDraftId('');
      onPublished();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to publish discussion.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl bg-[#0E2440] border border-[#234361] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-3.5 border-b border-[#234361] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F5F8FF]">Create a Discussion</h3>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPreview((p) => !p)} className="px-3 py-1.5 rounded-xl bg-[#122B49] border border-[#234361] text-xs font-semibold text-[#A8B8CC] hover:text-white flex items-center gap-1 cursor-pointer">
              <Eye className="w-3.5 h-3.5" /> {preview ? 'Edit' : 'Preview'}
            </button>
            <button type="button" onClick={onClose} className="p-1.5 rounded-xl text-[#A8B8CC] hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-3.5 text-xs">
          {error && <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 font-semibold">{error}</div>}

          {preview ? (
            <div className="bg-[#122B49] border border-[#234361] rounded-2xl p-5 space-y-3">
              <span className="px-2.5 py-0.5 rounded-full bg-[#168BEE]/20 text-[#20C7E8] text-[10px] font-bold">
                {categories.find((c) => c.id === categoryId)?.name || 'General Discussion'}
              </span>
              {title && <h2 className="text-lg font-bold text-[#F5F8FF]">{title}</h2>}
              <p className="text-sm text-[#D6E3F3] whitespace-pre-wrap">{content || 'Nothing written yet...'}</p>
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {images.map((im) => <img key={im} src={im} alt="Preview" className="rounded-xl max-h-48 object-cover w-full" />)}
                </div>
              )}
              {parsedTags.length > 0 && <div className="text-[#20C7E8] font-semibold">{parsedTags.join(' ')}</div>}
            </div>
          ) : (
            <>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={180}
                placeholder="Discussion Title (e.g., Strategy for GS-3 Economy & Budget Integration)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091B32] border border-[#234361] text-sm font-bold text-[#F5F8FF] outline-none focus:border-[#168BEE]"
              />

              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF] font-semibold outline-none focus:border-[#168BEE]"
              >
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <textarea
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={5000}
                placeholder="Share insights, frameworks, questions or analysis with fellow UPSC aspirants..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091B32] border border-[#234361] text-sm text-[#F5F8FF] outline-none focus:border-[#168BEE]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative">
                  <Hash className="w-3.5 h-3.5 text-[#20C7E8] absolute left-3 top-2.5" />
                  <input type="text" value={hashtagsText} onChange={(e) => setHashtagsText(e.target.value)} placeholder="Hashtags (e.g. GS3, Economy)" className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF] outline-none focus:border-[#168BEE]" />
                </div>
                <div className="relative">
                  <AtSign className="w-3.5 h-3.5 text-[#20C7E8] absolute left-3 top-2.5" />
                  <input type="text" value={mentionsText} onChange={(e) => setMentionsText(e.target.value)} placeholder="Mention members (@Aspirant_...)" className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#091B32] border border-[#234361] text-[#F5F8FF] outline-none focus:border-[#168BEE]" />
                </div>
              </div>

              <div>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="px-3.5 py-2 rounded-xl bg-[#122B49] border border-[#234361] hover:border-[#168BEE] text-[#F5F8FF] font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#20C7E8]" />
                  <span>{uploading ? 'Uploading...' : 'Attach Images (PNG/JPG/WEBP, max 5MB, no video)'}</span>
                </button>
                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2.5">
                    {images.map((im, i) => (
                      <div key={i} className="relative rounded-xl overflow-hidden border border-[#234361]">
                        <img src={im} alt="Uploaded" className="h-24 w-full object-cover" />
                        <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-rose-400 cursor-pointer">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#234361] flex items-center justify-between gap-2">
          <button type="button" onClick={handleSaveDraft} className="px-4 py-2 rounded-xl bg-[#122B49] border border-[#234361] text-[#A8B8CC] hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button type="button" disabled={publishing} onClick={handlePublish} className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#168BEE] to-[#20C7E8] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Send className="w-3.5 h-3.5" /> {publishing ? 'Publishing...' : 'Publish Discussion'}
          </button>
        </div>
      </div>
    </div>
  );
};
