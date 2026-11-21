import React, { useState } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Tag,
  BookOpen,
  Check,
  AlertCircle,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  DiscussionService,
  PublicAvatar,
  DiscussionPost,
  DiscussionAttachment,
  DISCUSSION_CATEGORIES,
} from '../../../services/discussionService';

interface CreateDiscussionModalProps {
  isOpen: boolean;
  onClose: () => void;
  author: PublicAvatar;
  onPublished: (post: DiscussionPost) => void;
  onOpenGuidelines: () => void;
}

export const CreateDiscussionModal: React.FC<CreateDiscussionModalProps> = ({
  isOpen,
  onClose,
  author,
  onPublished,
  onOpenGuidelines,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(DISCUSSION_CATEGORIES[0]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['UPSC', 'Mains2027']);
  const [attachments, setAttachments] = useState<DiscussionAttachment[]>([]);
  const [acknowledgedGuidelines, setAcknowledgedGuidelines] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newAttachments: DiscussionAttachment[] = [];

      files.forEach((file) => {
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg('Each image must be under 5MB.');
          return;
        }
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setAttachments((prev) => [
              ...prev,
              {
                id: `att_${Date.now()}_${Math.random()}`,
                url: event.target!.result as string,
                name: file.name,
                type: 'image',
                sizeFormatted: `${(file.size / 1024).toFixed(0)} KB`,
              },
            ]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter((a) => a.id !== id));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter a discussion title.');
      return;
    }
    if (!content.trim()) {
      setErrorMsg('Please provide the details or question for the discussion.');
      return;
    }
    if (!acknowledgedGuidelines) {
      setErrorMsg('Please acknowledge the Community Guidelines before publishing.');
      return;
    }

    const newPost = DiscussionService.createDiscussion({
      author,
      title,
      content,
      category,
      tags,
      attachments,
    });

    onPublished(newPost);
    onClose();
  };

  const handleSaveDraft = () => {
    localStorage.setItem(
      'notutorr_discussion_draft',
      JSON.stringify({ title, content, category, tags })
    );
    alert('Draft saved locally on your device.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#E8EBF0] flex items-center justify-between bg-[#FAFCFF]">
          <div className="flex items-center gap-3">
            <img
              src={author.avatarUrl}
              alt={author.displayName}
              className="w-10 h-10 rounded-xl object-cover border border-[#257AF3]"
            />
            <div>
              <h3 className="text-sm font-extrabold text-[#191919]">
                Create Academic Discussion
              </h3>
              <p className="text-[11px] text-[#858A91]">
                Posting publicly as <span className="text-[#257AF3] font-bold">{author.username}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePublish} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Category Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              Subject / Examination Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] font-medium focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
            >
              {DISCUSSION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Discussion Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              Discussion Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. S.R. Bommai (1994): How to structure a 15-marker answer on Article 356?"
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] font-semibold placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
            />
          </div>

          {/* Discussion Content */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">
              Discussion Details &amp; Questions <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Provide background context, constitutional articles, case laws, data points, or specific doubts for community answers..."
              className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-[#E8EBF0] bg-white text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] leading-relaxed resize-y"
            />
          </div>

          {/* Image Upload Gallery */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#191919] flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#257AF3]" />
                <span>Attach Flowcharts, Mindmaps or Diagrams (Optional)</span>
              </label>
              <label className="text-[11px] font-bold text-[#257AF3] hover:underline cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Add Images</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            </div>

            {attachments.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0]">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative group rounded-xl overflow-hidden border border-[#E8EBF0] aspect-video bg-slate-100"
                  >
                    <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 hover:bg-red-600 text-white transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="absolute bottom-1 left-1.5 text-[9px] text-white/90 bg-black/50 px-1 rounded truncate max-w-[80%]">
                      {att.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#191919]">Topic Tags</label>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E7EFFC] text-[#257AF3] text-xs font-semibold"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag (e.g. Economy, Polity, CaseLaw) and press Enter"
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-[#E8EBF0] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3]"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-2 rounded-xl border border-[#E8EBF0] text-xs font-bold text-[#191919] hover:bg-slate-100 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* First-time Community Guidelines Acknowledgement */}
          <div className="p-3 rounded-2xl bg-[#FAFCFF] border border-[#E8EBF0] flex items-start gap-2.5">
            <input
              type="checkbox"
              id="guidelines-ack"
              checked={acknowledgedGuidelines}
              onChange={(e) => setAcknowledgedGuidelines(e.target.checked)}
              className="mt-0.5 rounded text-[#257AF3] focus:ring-[#257AF3]"
            />
            <label htmlFor="guidelines-ack" className="text-[11px] text-[#858A91] leading-relaxed">
              I acknowledge that this discussion conforms to the{' '}
              <button
                type="button"
                onClick={onOpenGuidelines}
                className="text-[#257AF3] font-bold hover:underline"
              >
                Notutorr Academic Guidelines
              </button>
              . Discussions must remain strictly focused on UPSC preparation without commercial promotion or offensive language.
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-[#E8EBF0]">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#858A91] hover:text-[#191919] hover:bg-slate-100 transition-colors"
            >
              Save Draft
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#858A91] hover:text-[#191919] transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Publish Discussion</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
