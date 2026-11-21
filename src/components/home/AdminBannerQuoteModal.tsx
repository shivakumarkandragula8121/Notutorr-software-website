import React, { useState } from 'react';
import {
  X,
  Sliders,
  Image,
  Calendar,
  Users,
  Quote,
  Check,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import { AdminBannerConfig, AdminQuoteConfig } from '../../types';

interface AdminBannerQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  banner: AdminBannerConfig;
  quote: AdminQuoteConfig;
  onSaveBanner: (banner: AdminBannerConfig) => void;
  onSaveQuote: (quote: AdminQuoteConfig) => void;
}

export const AdminBannerQuoteModal: React.FC<AdminBannerQuoteModalProps> = ({
  isOpen,
  onClose,
  banner,
  quote,
  onSaveBanner,
  onSaveQuote,
}) => {
  // Banner state
  const [title, setTitle] = useState(banner.title);
  const [description, setDescription] = useState(banner.description);
  const [announcementTag, setAnnouncementTag] = useState(banner.announcementTag);
  const [imageUrl, setImageUrl] = useState(banner.imageUrl);
  const [startDate, setStartDate] = useState(banner.startDate);
  const [endDate, setEndDate] = useState(banner.endDate);
  const [targetGroup, setTargetGroup] = useState(banner.targetGroup);
  const [isPublished, setIsPublished] = useState(banner.isPublished);
  const [ctaText, setCtaText] = useState(banner.ctaText || 'View Details');

  // Quote state
  const [quoteText, setQuoteText] = useState(quote.quote);
  const [quoteAuthor, setQuoteAuthor] = useState(quote.author);
  const [quoteSource, setQuoteSource] = useState(quote.sourceContext || '');

  const [savedBanner, setSavedBanner] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBanner({
      ...banner,
      title: title.trim(),
      description: description.trim(),
      announcementTag: announcementTag.trim(),
      imageUrl: imageUrl.trim(),
      startDate,
      endDate,
      targetGroup,
      isPublished,
      ctaText: ctaText.trim(),
    });

    onSaveQuote({
      ...quote,
      quote: quoteText.trim(),
      author: quoteAuthor.trim(),
      sourceContext: quoteSource.trim(),
    });

    setSavedBanner(true);
    setTimeout(() => {
      setSavedBanner(false);
      onClose();
    }, 1200);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-[#E8EAF0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#202124]">
                Notutorr Admin Panel · Home Dashboard Controls
              </h3>
              <p className="text-[11px] text-[#747B86]">
                Configure the Hero Banner announcement, scheduling, targeting, and Daily Quote
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedBanner && (
          <div className="bg-emerald-50 text-emerald-800 text-xs px-4 py-2 border-b border-emerald-100 flex items-center gap-2">
            <Check className="w-4 h-4" />
            Admin updates saved and published successfully!
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          {/* SECTION 1: HERO BANNER MANAGEMENT */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8EAF0] pb-2">
              <span className="font-bold text-[#202124] flex items-center gap-2">
                <Image className="w-4 h-4 text-[#2563EB]" />
                1. Responsive Hero Banner Configuration
              </span>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-[11px] text-[#747B86]">Published to Students:</span>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 text-[#2563EB] rounded cursor-pointer"
                />
              </label>
            </div>

            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Banner Announcement Tag / Headline
              </label>
              <input
                type="text"
                value={announcementTag}
                onChange={(e) => setAnnouncementTag(e.target.value)}
                placeholder="e.g. Academy Announcement, Special Masterclass..."
                className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Banner Main Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Banner Description / Motivational Message
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB] resize-none"
              />
            </div>

            {/* Banner Image & Upload */}
            <div className="space-y-2">
              <label className="block font-semibold text-[#202124]">
                Banner Visual Asset
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={imageUrl}
                  alt="Banner preview"
                  className="w-16 h-12 object-contain rounded border border-[#E8EAF0] bg-[#F7F8FA] p-1"
                />
                <div className="flex-1 space-y-1">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Image URL or local path..."
                    className="w-full p-1.5 bg-[#F7F8FA] border border-[#E8EAF0] rounded text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer text-[11px] text-[#2563EB] hover:underline flex items-center gap-1 font-medium">
                      <UploadCloud className="w-3.5 h-3.5" />
                      Upload New Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setImageUrl('/assets/aistudio/logo_3af5c7af.jpg')}
                      className="text-[11px] text-[#747B86] hover:text-[#202124]"
                    >
                      Use Notutorr Logo Asset
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Scheduling and Target Group */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                  Publication Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-1.5 bg-[#F7F8FA] border border-[#E8EAF0] rounded"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                  Publication End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-1.5 bg-[#F7F8FA] border border-[#E8EAF0] rounded"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#747B86] mb-1">
                  Target Student Cohort
                </label>
                <select
                  value={targetGroup}
                  onChange={(e) => setTargetGroup(e.target.value as any)}
                  className="w-full p-1.5 bg-[#F7F8FA] border border-[#E8EAF0] rounded"
                >
                  <option value="All Students">All Students</option>
                  <option value="UPSC CSE 2027 Foundation">UPSC CSE 2027 Foundation</option>
                  <option value="Geography Optional Cohort">Geography Optional Cohort</option>
                  <option value="Mains Intensive Cohort">Mains Intensive Cohort</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 2: DAILY QUOTE MANAGEMENT */}
          <div className="space-y-4 pt-4 border-t border-[#E8EAF0]">
            <div className="font-bold text-[#202124] flex items-center gap-2">
              <Quote className="w-4 h-4 text-[#2563EB]" />
              2. Daily Motivational Quote Configuration
            </div>

            <div>
              <label className="block font-semibold text-[#202124] mb-1">
                Quote Text
              </label>
              <textarea
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                rows={2}
                className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Author
                </label>
                <input
                  type="text"
                  value={quoteAuthor}
                  onChange={(e) => setQuoteAuthor(e.target.value)}
                  className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">
                  Source / Context
                </label>
                <input
                  type="text"
                  value={quoteSource}
                  onChange={(e) => setQuoteSource(e.target.value)}
                  placeholder="e.g. Civil Services Preparation Philosophy"
                  className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Footer Save Button */}
          <div className="pt-4 border-t border-[#E8EAF0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#747B86] hover:bg-[#F7F8FA] border border-[#E8EAF0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 shadow-xs transition-colors"
            >
              Publish Updates to Home Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
