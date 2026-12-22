import React, { useState, useRef, useEffect } from 'react';
import { AdminNewsCapsule } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import { useAdminExam } from '../../../context/AdminExamContext';
import { ExamScope, matchesExamFilter } from '../../../types/examination';
import {
  HOME_BANNER_1920X800,
  HOME_BANNER_1920X800_PUBLIC,
  UPSC_LIBRARY_BANNER,
  STUDY_PLAN_BANNER,
  LEARNING_SPACE_BANNER,
} from '../../../assets';
import { DailyCaSynopsisAdminSection } from './DailyCaSynopsisAdminSection';
import {
  Newspaper,
  Plus,
  Trash2,
  Calendar,
  Check,
  X,
  FileText,
  ExternalLink,
  Image as ImageIcon,
  UploadCloud,
  RotateCcw,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Bookmark,
  ShieldCheck,
  Link2,
  Eye,
  Sparkles,
  BookOpen,
  ListChecks,
} from 'lucide-react';

const UPSC_SUBJECTS = [
  'Polity & Governance',
  'International Relations (IR)',
  'Indian Economy & Development',
  'Environment, Ecology & Climate',
  'Science & Technology',
  'Internal Security & Defence',
  'Indian Heritage, Art & Culture',
  'Modern Indian History',
  'Geography & Disaster Management',
  'Social Justice & Welfare',
  'Ethics, Integrity & Aptitude',
  'Current Events of National Importance',
];

const NEWS_SOURCES = [
  'The Hindu',
  'The Indian Express',
  'PIB (Press Information Bureau)',
  'LiveMint',
  'Down to Earth',
  'Business Standard',
  'PRS Legislative Research',
  'Yojana & Kurukshetra',
  'IDSA (MP-IDSA)',
  'BBC News / International Press',
  'Official Government Gazettes',
  'Other / Custom Source',
];

interface CurrentAffairsAdminPageProps {
  initialTab?: 'articles' | 'synopsis';
}

export const CurrentAffairsAdminPage: React.FC<CurrentAffairsAdminPageProps> = ({
  initialTab = 'articles',
}) => {
  const [activeTab, setActiveTab] = useState<'articles' | 'synopsis'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  // 1. BANNER STATE
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.currentAffairs || HOME_BANNER_1920X800;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bannerSaveSuccess, setBannerSaveSuccess] = useState(false);

  // 2. CALENDAR & DATE STATE
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const [calendarViewDate, setCalendarViewDate] = useState<Date>(() => new Date(selectedDate));

  // 3. ARTICLES LIST STATE
  const [newsList, setNewsList] = useState<AdminNewsCapsule[]>(() =>
    adminService.getNewsCapsules()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 4. EDITOR FORM STATE (THE 4-SIDES CURVED RECTANGULAR BOX)
  const { adminExam } = useAdminExam();
  const [examScope, setExamScope] = useState<ExamScope>(() => adminExam || 'UPSC_CSE');
  const [regionTag, setRegionTag] = useState<string>('National');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [gsPaper, setGsPaper] = useState<string>('GS-2');
  const [subject, setSubject] = useState<string>('Polity & Governance');
  const [source, setSource] = useState<string>('The Hindu');
  const [customSource, setCustomSource] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  // Image Links inside Current Affair
  const [imageLinks, setImageLinks] = useState<Array<{ url: string; caption?: string }>>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageCaption, setNewImageCaption] = useState('');
  const [isAddingImage, setIsAddingImage] = useState(false);

  // Prelims MCQ Box
  const [mcqQuestion, setMcqQuestion] = useState('');
  const [mcqOptA, setMcqOptA] = useState('');
  const [mcqOptB, setMcqOptB] = useState('');
  const [mcqOptC, setMcqOptC] = useState('');
  const [mcqOptD, setMcqOptD] = useState('');
  const [mcqCorrect, setMcqCorrect] = useState<string>('A');
  const [mcqExplanation, setMcqExplanation] = useState('');

  // Mains Answer Writing Box
  const [mainsQuestion, setMainsQuestion] = useState('');
  const [mainsMarks, setMainsMarks] = useState<number>(15);
  const [mainsWordLimit, setMainsWordLimit] = useState<number>(250);
  const [mainsFramework, setMainsFramework] = useState('');

  // Filter for published list below
  const [listFilterMode, setListFilterMode] = useState<'selected-date' | 'all'>('selected-date');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Synchronize on platform updates
  useEffect(() => {
    if (!editingId) {
      setExamScope(adminExam);
      if (adminExam === 'APPSC_GROUP_1') setRegionTag('Andhra Pradesh');
      else if (adminExam === 'TGPSC_GROUP_1') setRegionTag('Telangana');
      else setRegionTag('National');
    }
  }, [adminExam, editingId]);

  useEffect(() => {
    const handleSync = () => {
      setNewsList(adminService.getNewsCapsules());
      const cfg = adminService.getConfig();
      if (cfg.pageBanners?.currentAffairs) {
        setBannerUrl(cfg.pageBanners.currentAffairs);
      }
    };
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, []);

  // Compute automatic serial number for the selected date
  const articlesOnSelectedDate = newsList.filter((item) => item.date === selectedDate);
  const autoSerialNumber = editingId
    ? newsList.find((item) => item.id === editingId)?.serialNumber || `#01`
    : `#${String(articlesOnSelectedDate.length + 1).padStart(2, '0')}`;

  // Handle Banner Upload from Computer
  const handleBannerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Please upload a valid image file (.jpg, .png, .webp)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      setBannerUrl(resultStr);
      adminService.updatePageBanner('currentAffairs', resultStr);
      setBannerSaveSuccess(true);
      showToast('✓ Current Affairs banner uploaded and applied live!');
      setTimeout(() => setBannerSaveSuccess(false), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleResetBanner = () => {
    setBannerUrl(HOME_BANNER_1920X800);
    adminService.updatePageBanner('currentAffairs', HOME_BANNER_1920X800);
    showToast('✓ Banner restored to default UPSC Desk standard');
  };

  // Add Image Link to Article
  const handleAddImageLink = () => {
    if (!newImageUrl.trim()) return;
    setImageLinks([
      ...imageLinks,
      { url: newImageUrl.trim(), caption: newImageCaption.trim() || undefined },
    ]);
    // Also append markdown image syntax to article content for convenience
    const imgMd = `\n\n![${newImageCaption.trim() || 'Figure/Infographic'}](${newImageUrl.trim()})\n\n`;
    setArticleContent((prev) => prev + imgMd);
    setNewImageUrl('');
    setNewImageCaption('');
    setIsAddingImage(false);
    showToast('✓ Image link inserted into current affair content');
  };

  const handleRemoveImageLink = (idx: number) => {
    setImageLinks(imageLinks.filter((_, i) => i !== idx));
  };

  // Calendar Helpers
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCalendarViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarViewDate(new Date(year, month + 1, 1));
  };

  const handleJumpToToday = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;
    setSelectedDate(todayStr);
    setCalendarViewDate(now);
  };

  // Load article into editor
  const handleEditArticle = (item: AdminNewsCapsule) => {
    setEditingId(item.id);
    setExamScope((item.examScope as ExamScope) || 'UPSC_CSE');
    setRegionTag(
      item.regionTag ||
        (item.examScope === 'APPSC_GROUP_1'
          ? 'Andhra Pradesh'
          : item.examScope === 'TGPSC_GROUP_1'
          ? 'Telangana'
          : 'National')
    );
    setSelectedDate(item.date);
    setTitle(item.title);
    setGsPaper(item.gsPaper);
    setSubject(item.subject || 'Polity & Governance');
    setSource(item.source || 'The Hindu');
    setArticleContent(item.articleContent || item.editorialAnalysis || item.summary);
    setSourceUrl(item.sourceUrl || '');
    setImageLinks(item.imageLinks || []);

    if (item.prelimsMcq) {
      setMcqQuestion(item.prelimsMcq.question || '');
      const opts = item.prelimsMcq.options || ['', '', '', ''];
      setMcqOptA(opts[0] || '');
      setMcqOptB(opts[1] || '');
      setMcqOptC(opts[2] || '');
      setMcqOptD(opts[3] || '');
      setMcqCorrect(item.prelimsMcq.correctAnswer || 'A');
      setMcqExplanation(item.prelimsMcq.explanation || '');
    } else {
      setMcqQuestion('');
      setMcqOptA('');
      setMcqOptB('');
      setMcqOptC('');
      setMcqOptD('');
      setMcqCorrect('A');
      setMcqExplanation('');
    }

    if (item.mainsPracticeQuestion) {
      setMainsQuestion(item.mainsPracticeQuestion.question || '');
      setMainsMarks(item.mainsPracticeQuestion.marks || 15);
      setMainsWordLimit(item.mainsPracticeQuestion.wordLimit || 250);
      setMainsFramework(item.mainsPracticeQuestion.modelFramework || '');
    } else {
      setMainsQuestion('');
      setMainsMarks(15);
      setMainsWordLimit(250);
      setMainsFramework('');
    }

    // Scroll smoothly to editor
    window.scrollTo({ top: 400, behavior: 'smooth' });
    showToast(`Editing Article: "${item.title}"`);
  };

  const handleClearEditor = () => {
    setEditingId(null);
    setTitle('');
    setArticleContent('');
    setSourceUrl('');
    setImageLinks([]);
    setMcqQuestion('');
    setMcqOptA('');
    setMcqOptB('');
    setMcqOptC('');
    setMcqOptD('');
    setMcqCorrect('A');
    setMcqExplanation('');
    setMainsQuestion('');
    setMainsMarks(15);
    setMainsWordLimit(250);
    setMainsFramework('');
  };

  // Submit / Publish Current Affair
  const handlePublishCurrentAffair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('⚠️ Please provide the heading of the current affair');
      return;
    }
    if (!articleContent.trim()) {
      showToast('⚠️ Please paste the current affair text');
      return;
    }

    const finalSource = source === 'Other / Custom Source' ? customSource.trim() || 'Custom Editorial' : source;

    // Build Watermark Attribution
    const watermarkData = {
      newspaperName: finalSource,
      attributionText: `Official Source Attribution: ${finalSource} · Verified Academic Digest © Notutorr Academy`,
      sourceUrl: sourceUrl.trim() || undefined,
      edition: `${finalSource} National & Editorial Edition`,
    };

    // Prelims MCQ Object
    const prelimsMcqData = mcqQuestion.trim()
      ? {
          question: mcqQuestion.trim(),
          options: [mcqOptA.trim(), mcqOptB.trim(), mcqOptC.trim(), mcqOptD.trim()],
          correctAnswer: mcqCorrect,
          explanation: mcqExplanation.trim() || 'Refer to the main article synthesis above.',
        }
      : undefined;

    // Mains Practice Question Object
    const mainsPracticeData = mainsQuestion.trim()
      ? {
          question: mainsQuestion.trim(),
          marks: mainsMarks,
          wordLimit: mainsWordLimit,
          modelFramework: mainsFramework.trim() || 'Structured introduction, body dimensions & way forward.',
        }
      : undefined;

    // Key facts summary extracted from first 2-3 sentences or bullets
    const extractedParagraphs = articleContent.split('\n').filter((l) => l.trim().length > 0);
    const summaryText = extractedParagraphs[0]?.slice(0, 220) || title.trim();
    const keyFacts = extractedParagraphs.slice(0, 3).map((p) => p.slice(0, 150));

    if (editingId) {
      // Update existing
      adminService.updateNewsCapsule(editingId, {
        date: selectedDate,
        examScope,
        regionTag: regionTag as AdminNewsCapsule['regionTag'],
        title: title.trim(),
        gsPaper,
        subject,
        source: finalSource,
        articleContent: articleContent.trim(),
        summary: summaryText,
        editorialAnalysis: articleContent.trim(),
        keyFacts,
        sourceUrl: sourceUrl.trim() || undefined,
        imageLinks,
        prelimsMcq: prelimsMcqData,
        mainsPracticeQuestion: mainsPracticeData,
        sourceWatermark: watermarkData,
      });
      showToast(`✓ Current affair "${title.trim()}" updated successfully!`);
    } else {
      // Add new
      const sNoNum = articlesOnSelectedDate.length + 1;
      adminService.addNewsCapsule({
        serialNumber: sNoNum,
        date: selectedDate,
        examScope,
        regionTag: regionTag as AdminNewsCapsule['regionTag'],
        title: title.trim(),
        gsPaper,
        subject,
        source: finalSource,
        tags: [subject, gsPaper, finalSource],
        articleContent: articleContent.trim(),
        summary: summaryText,
        editorialAnalysis: articleContent.trim(),
        keyFacts,
        sourceUrl: sourceUrl.trim() || undefined,
        imageLinks,
        prelimsMcq: prelimsMcqData,
        mainsPracticeQuestion: mainsPracticeData,
        sourceWatermark: watermarkData,
        isPublished: true,
      });
      showToast(`✓ Article #${sNoNum} published live for ${selectedDate}!`);
    }

    setNewsList(adminService.getNewsCapsules());
    handleClearEditor();
  };

  const handleDeleteArticle = (id: string, itemTitle: string) => {
    if (window.confirm(`Delete current affair article "${itemTitle}"? This will remove it from student portals.`)) {
      adminService.deleteNewsCapsule(id);
      setNewsList(adminService.getNewsCapsules());
      if (editingId === id) {
        handleClearEditor();
      }
      showToast('✓ Article deleted');
    }
  };

  // Filtered list to display
  const displayedArticles = (
    listFilterMode === 'selected-date'
      ? newsList.filter((item) => item.date === selectedDate)
      : newsList
  ).filter((item) =>
    adminExam === 'SHARED'
      ? true
      : matchesExamFilter(item.examScope || 'UPSC_CSE', adminExam)
  );

  // HARD APPROVAL WORKFLOW: Unapproved drafts from Notutorr CA Agent wait here until explicit admin click
  const pendingDrafts = displayedArticles.filter((item) => item.isPublished === false);

  const handleApproveSingleArticle = (id: string, itemTitle: string) => {
    adminService.updateNewsCapsule(id, { isPublished: true });
    setNewsList(adminService.getNewsCapsules());
    showToast(`✓ Approved & published "${itemTitle}"!`);
  };

  const handleApproveAllPending = () => {
    if (pendingDrafts.length === 0) return;
    const scopeLabel = listFilterMode === 'selected-date' ? `for ${selectedDate}` : 'across all dates';
    if (
      !window.confirm(
        `Approve & Publish all ${pendingDrafts.length} pending draft article(s) ${scopeLabel} to live student portals?`
      )
    ) {
      return;
    }
    for (const draft of pendingDrafts) {
      adminService.updateNewsCapsule(draft.id, { isPublished: true });
    }
    setNewsList(adminService.getNewsCapsules());
    showToast(`✓ Published ${pendingDrafts.length} approved article(s) live!`);
  };

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/20">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📰</span>
            <h1 className={`text-xl sm:text-2xl font-bold tracking-tight ${activeTab === 'synopsis' ? 'text-white' : 'text-[#0F172A]'}`}>
              Current Affairs Management Desk
            </h1>
          </div>
          <p className={`text-xs mt-1 ${activeTab === 'synopsis' ? 'text-[#94A3B8]' : 'text-slate-500'}`}>
            {activeTab === 'synopsis'
              ? 'Manage Daily CA Synopsis: Common News, Unified Today’s Key Topics, article links & publication schedule.'
              : 'Configure header banner, select publication calendar dates, paste full editorial syntheses, Prelims MCQs, Mains practice drills, and official attribution watermarks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#141B26] border border-[#293A52]">
            <button
              type="button"
              onClick={() => setActiveTab('articles')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-[#1677F8] text-white shadow-sm'
                  : 'text-[#A6B1C2] hover:text-white'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>Articles &amp; Banner</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('synopsis')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'synopsis'
                  ? 'bg-[#1677F8] text-white shadow-sm'
                  : 'text-[#A6B1C2] hover:text-white'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Daily CA Synopsis</span>
            </button>
          </div>

          {activeTab === 'articles' && (
            <button
              type="button"
              onClick={handleJumpToToday}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Today ({new Date().toISOString().split('T')[0]})</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'synopsis' ? (
        <DailyCaSynopsisAdminSection />
      ) : (
        <>

      {/* SECTION 1: BANNER IMAGE EDIT & UPLOAD WITH EXACT RESOLUTION SIZE */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#0052CC]" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              1. Current Affairs Header Banner
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Live on student Current Affairs landing & date views
          </span>
        </div>

        {/* Live Banner Preview Box */}
        <div className="w-full h-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner relative bg-slate-900">
          <img
            src={bannerUrl}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
            }}
            alt="Current Affairs Header Banner Preview"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent flex flex-col justify-end p-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 text-rose-800 text-[10px] font-bold w-fit mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              <span>LIVE STUDENT PORTAL BANNER PREVIEW</span>
            </div>
            <h3 className="text-white text-base sm:text-lg font-bold font-playfair drop-shadow-sm">
              Current Affairs Daily Editorial Desk
            </h3>
          </div>
        </div>

        {/* Upload Controls & REQUIRED RESOLUTION BADGE */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Upload Button + Resolution Note */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleBannerFileUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#0052CC] hover:bg-[#0040A8] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              title="Upload new banner image from computer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Banner Image</span>
            </button>

            {/* Banner Resolution Size - Highlighted next to upload button */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/90 border border-blue-200 text-[#0052CC] text-xs font-medium shadow-2xs">
              <span className="px-1.5 py-0.5 rounded bg-[#0052CC] text-white text-[10px] font-black uppercase tracking-wider">
                BANNER RESOLUTION
              </span>
              <strong className="text-slate-900">1920 × 800 px</strong>
              <span className="text-slate-500 hidden sm:inline">(Aspect Ratio ~21:9 · Fits Desktop & Tablet Hero)</span>
            </div>
          </div>

          {/* Reset Action */}
          <button
            type="button"
            onClick={handleResetBanner}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Reset to default UPSC library banner"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default Banner</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: INTERACTIVE CALENDAR FOR DATE SELECTION */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              2. Publication Calendar — Select Date
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Selected Date:</span>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-bold font-mono">
              {selectedDate}
            </span>
          </div>
        </div>

        {/* Visual Month Calendar Bar */}
        <div className="bg-[#FAFBFD] border border-slate-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-bold text-slate-800 font-sans">
              {calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider py-1">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty Offset cells */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9 sm:h-10" />
            ))}

            {/* Month Day Cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isSelected = selectedDate === dayStr;
              const isToday =
                new Date().toISOString().split('T')[0] === dayStr;
              const countOnThisDay = newsList.filter((n) => n.date === dayStr).length;

              return (
                <button
                  key={`day-${dayNum}`}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dayStr);
                    if (editingId) handleClearEditor();
                  }}
                  className={`h-9 sm:h-10 rounded-xl font-bold text-xs flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0052CC] text-white shadow-md ring-2 ring-blue-300 scale-105'
                      : isToday
                      ? 'bg-rose-100/80 text-rose-800 border border-rose-300 hover:bg-rose-200'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/60'
                  }`}
                >
                  <span>{dayNum}</span>
                  {countOnThisDay > 0 && (
                    <span
                      className={`text-[9px] px-1 rounded-full font-black ${
                        isSelected ? 'bg-white text-blue-800' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {countOnThisDay}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
            <span>
              Articles published on {selectedDate}: <strong>{articlesOnSelectedDate.length}</strong>
            </span>
            <span className="text-slate-400">
              Click any calendar date to load or compose articles for that specific day
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 3: THE 4-SIDES CURVED RECTANGULAR BOX LAYOUT */}
      <div className="rounded-3xl border-2 border-slate-300/90 bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.08)] overflow-hidden transition-all">
        {/* Top Header of the Curved Box */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Edit3 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                {editingId ? 'Edit Current Affair Article' : 'Compose Current Affair Article'}
              </h2>
              <p className="text-[11px] text-slate-300">
                Layout Design · 4-Sides Curved Rectangular Editorial Dossier Box
              </p>
            </div>
          </div>

          {/* Auto Date & Serial Number Badges */}
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-xl bg-white/10 border border-white/20 text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5 shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Date: {selectedDate}</span>
            </div>

            <div className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5 shadow-2xs">
              <span>S.No: {autoSerialNumber}</span>
            </div>
          </div>
        </div>

        {/* Form Body Inside the 4-Sides Curved Box */}
        <form onSubmit={handlePublishCurrentAffair} className="p-6 sm:p-8 space-y-6">
          {/* FIELD 1: FIRST HEADING OF THE CURRENT AFFAIRS */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <span>1. Heading of the Current Affairs *</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. India-ASEAN Digital Trade Protocol & Supply Chain Resilience Pact 2026"
              className="w-full px-4 py-3 border border-slate-300 rounded-2xl bg-slate-50/50 focus:bg-white focus:border-[#0052CC] font-bold text-sm sm:text-base text-slate-900 outline-none shadow-2xs transition-all"
            />
          </div>

          {/* EXAM SCOPE & REGION SELECTORS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200/70">
            <div>
              <label className="block text-xs font-bold text-[#0052CC] uppercase tracking-wider mb-1">
                Target Examination Scope *
              </label>
              <select
                value={examScope}
                onChange={(e) => setExamScope(e.target.value as ExamScope)}
                className="w-full px-3.5 py-2 border border-blue-200 rounded-xl bg-white font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
              >
                <option value="UPSC_CSE">UPSC Civil Services</option>
                <option value="APPSC_GROUP_1">APPSC Group I</option>
                <option value="TGPSC_GROUP_1">TGPSC Group I</option>
                <option value="SHARED">Shared Across All Exams (National / General)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0052CC] uppercase tracking-wider mb-1">
                Region / Policy Domain Tag
              </label>
              <select
                value={regionTag}
                onChange={(e) => setRegionTag(e.target.value)}
                className="w-full px-3.5 py-2 border border-blue-200 rounded-xl bg-white font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
              >
                <option value="National">National</option>
                <option value="International">International</option>
                <option value="Andhra Pradesh">Andhra Pradesh (APPSC State Specific)</option>
                <option value="Telangana">Telangana (TGPSC State Specific)</option>
                <option value="Schemes & Budget">Schemes & Economic Budget</option>
              </select>
            </div>
          </div>

          {/* FIELDS 2, 3, 4: SELECT PAPER, SELECT SUBJECT, SELECT SOURCE */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Select Paper */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Select Paper *
              </label>
              <select
                value={gsPaper}
                onChange={(e) => setGsPaper(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
              >
                <option value="GS-1">GS Paper 1 (Heritage, History, Geo, Society)</option>
                <option value="GS-2">GS Paper 2 (Polity, Governance, IR, Social Justice)</option>
                <option value="GS-3">GS Paper 3 (Economy, Env, Sci-Tech, Security)</option>
                <option value="GS-4">GS Paper 4 (Ethics, Integrity & Aptitude)</option>
                <option value="Prelims GS-1">Prelims General Studies Paper 1</option>
                <option value="Essay">Essay Paper</option>
              </select>
            </div>

            {/* Select Subject */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Select Subject *
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
              >
                {UPSC_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Select Source */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Select Source *
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
              >
                {NEWS_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {source === 'Other / Custom Source' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Specify Custom Newspaper / Official Portal Name
              </label>
              <input
                type="text"
                value={customSource}
                onChange={(e) => setCustomSource(e.target.value)}
                placeholder="e.g. NITI Aayog Policy Brief / RBI Bulletin"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-medium outline-none focus:border-[#0052CC]"
              />
            </div>
          )}

          {/* FIELD 5: PASTE TEXT BOX (WITH IMAGE LINKS ADDER) */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                2. Paste Current Affair Text & Editorial Synthesis *
              </label>

              {/* Add Image Link Toggle Button */}
              <button
                type="button"
                onClick={() => setIsAddingImage(!isAddingImage)}
                className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-[#0052CC] border border-blue-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>+ Add Image / Infographic Link</span>
              </button>
            </div>

            {/* Image Link Input Bar */}
            {isAddingImage && (
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2 animate-in fade-in">
                <span className="text-[11px] font-bold text-[#0052CC] uppercase tracking-wide block">
                  Insert Image / Diagram into Article
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Paste Image URL (https://...)"
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newImageCaption}
                      onChange={(e) => setNewImageCaption(e.target.value)}
                      placeholder="Caption (e.g. Map of Trade Corridor)"
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs outline-none focus:border-[#0052CC]"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingImage(false)}
                    className="px-2.5 py-1 text-slate-500 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddImageLink}
                    className="px-3 py-1 bg-[#0052CC] hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-2xs cursor-pointer"
                  >
                    Insert Image
                  </button>
                </div>
              </div>
            )}

            {/* Inserted Image Thumbnails Preview */}
            {imageLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-bold text-slate-500">Embedded Images:</span>
                {imageLinks.map((img, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700"
                  >
                    <ImageIcon className="w-3 h-3 text-blue-600" />
                    <span className="truncate max-w-[140px] font-medium">{img.caption || `Image ${idx + 1}`}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImageLink(idx)}
                      className="p-0.5 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      title="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* The Main Paste Textarea */}
            <textarea
              required
              rows={8}
              value={articleContent}
              onChange={(e) => setArticleContent(e.target.value)}
              placeholder="Paste the complete current affair text here (background context, core issues, constitutional linkages, key data points, and committee recommendations)..."
              className="w-full p-4 border border-slate-300 rounded-2xl bg-white font-sans text-xs sm:text-sm text-slate-800 leading-relaxed outline-none focus:border-[#0052CC] shadow-inner"
            />
          </div>

          {/* FIELD 6: PRELIMS MCQ BOX */}
          <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/90 space-y-3.5 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                3. Prelims MCQ Box — High-Yield Practice Question
              </h3>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                MCQ Question Prompt / Statements
              </label>
              <textarea
                rows={3}
                value={mcqQuestion}
                onChange={(e) => setMcqQuestion(e.target.value)}
                placeholder="e.g. Consider the following statements regarding the new Digital Services Protocol:&#10;1. It establishes binding cross-border data localization requirements.&#10;2. India is a founding signatory.&#10;Which of the statements given above is/are correct?"
                className="w-full p-3 border border-amber-300 rounded-xl bg-white text-xs text-slate-800 outline-none focus:border-amber-600"
              />
            </div>

            {/* 4 Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option [A]</label>
                <input
                  type="text"
                  value={mcqOptA}
                  onChange={(e) => setMcqOptA(e.target.value)}
                  placeholder="e.g. 1 only"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option [B]</label>
                <input
                  type="text"
                  value={mcqOptB}
                  onChange={(e) => setMcqOptB(e.target.value)}
                  placeholder="e.g. 2 only"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option [C]</label>
                <input
                  type="text"
                  value={mcqOptC}
                  onChange={(e) => setMcqOptC(e.target.value)}
                  placeholder="e.g. Both 1 and 2"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Option [D]</label>
                <input
                  type="text"
                  value={mcqOptD}
                  onChange={(e) => setMcqOptD(e.target.value)}
                  placeholder="e.g. Neither 1 nor 2"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {/* Correct Option & Explanation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Correct Answer</label>
                <select
                  value={mcqCorrect}
                  onChange={(e) => setMcqCorrect(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-xs text-slate-900 outline-none focus:border-amber-600"
                >
                  <option value="A">Option [A]</option>
                  <option value="B">Option [B]</option>
                  <option value="C">Option [C]</option>
                  <option value="D">Option [D]</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Explanation / Reasoning
                </label>
                <input
                  type="text"
                  value={mcqExplanation}
                  onChange={(e) => setMcqExplanation(e.target.value)}
                  placeholder="e.g. Statement 1 is incorrect because... Statement 2 is correct."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs outline-none focus:border-amber-600"
                />
              </div>
            </div>
          </div>

          {/* FIELD 7: MAINS ANSWER WRITING PRACTICE BOX */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  4. Mains Answer Writing Practice Box
                </h3>
              </div>
              <span className="text-[10px] text-slate-300">
                Encourages daily high-scoring answer structuring
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-200 mb-1">
                Mains Practice Question *
              </label>
              <textarea
                rows={2}
                value={mainsQuestion}
                onChange={(e) => setMainsQuestion(e.target.value)}
                placeholder='e.g. "Examine the geopolitical and economic ramifications of India’s renewed engagement with the Indo-Pacific trade corridors. Suggest strategic policy measures." (15 Marks, 250 Words)'
                className="w-full p-3 border border-slate-700 rounded-xl bg-white/10 text-white placeholder-slate-400 text-xs font-serif leading-relaxed outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-300 mb-1">Marks</label>
                <select
                  value={mainsMarks}
                  onChange={(e) => setMainsMarks(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-700 rounded-lg bg-slate-800 text-white text-xs outline-none focus:border-amber-400 font-bold"
                >
                  <option value={10}>10 Marks</option>
                  <option value={15}>15 Marks</option>
                  <option value={20}>20 Marks</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 mb-1">Word Limit</label>
                <select
                  value={mainsWordLimit}
                  onChange={(e) => setMainsWordLimit(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-700 rounded-lg bg-slate-800 text-white text-xs outline-none focus:border-amber-400 font-bold"
                >
                  <option value={150}>150 Words</option>
                  <option value={250}>250 Words</option>
                  <option value={300}>300 Words</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 mb-1">
                  Model Answering Framework / Synopsis
                </label>
                <input
                  type="text"
                  value={mainsFramework}
                  onChange={(e) => setMainsFramework(e.target.value)}
                  placeholder="e.g. Intro: Historical trade linkages; Body: Geo-strategic dimensions; Conclusion: Way forward"
                  className="w-full px-3 py-1.5 border border-slate-700 rounded-lg bg-slate-800 text-white text-xs outline-none focus:border-amber-400 placeholder-slate-400"
                />
              </div>
            </div>
          </div>

          {/* FIELD 8: OFFICIAL WATERMARK ATTRIBUTION TO CONCERNED NEWSPAPER/WEBSITE */}
          <div className="p-4 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  5. Official Watermark Attribution (Concerned Newspaper / Portal)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                FAIR-USE ACADEMIC WATERMARK
              </span>
            </div>

            {/* Live Watermark Visual Card */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  OFFICIAL SOURCE ATTRIBUTION:{' '}
                  <strong className="text-slate-900 font-bold font-sans">
                    {source === 'Other / Custom Source' ? customSource || 'Custom Publication' : source}
                  </strong>
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                Verified Academic Digest © Notutorr Academy
              </span>
            </div>

            {/* Source URL Input */}
            <div className="flex items-center gap-2 pt-1">
              <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder={`Official Link to Article on ${source} (e.g. https://www.thehindu.com/news/national/...)`}
                className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white outline-none focus:border-[#0052CC]"
              />
            </div>
          </div>

          {/* ACTIONS: POST / UPDATE & CANCEL */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            {editingId && (
              <button
                type="button"
                onClick={handleClearEditor}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel Edit
              </button>
            )}

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0040A8] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>{editingId ? 'Update Current Affair' : `Publish Current Affair to ${selectedDate}`}</span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 4: POSTED ARTICLES MANAGEMENT (ADD / DELETE / EDIT) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-[#0052CC]" />
              <span>Posted Current Affairs Articles</span>
            </h2>
            <p className="text-xs text-slate-500">
              Manage, review, edit, or delete articles posted for students.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setListFilterMode('selected-date')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                listFilterMode === 'selected-date'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              For {selectedDate} ({newsList.filter((n) => n.date === selectedDate).length})
            </button>
            <button
              type="button"
              onClick={() => setListFilterMode('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                listFilterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Dates ({newsList.length})
            </button>
          </div>
        </div>

        {/* Pending Approval Queue Banner (One-Click Publish after Admin Review) */}
        {pendingDrafts.length > 0 && (
          <div className="mb-4 p-4 rounded-2xl border border-amber-300 bg-amber-50/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  {pendingDrafts.length} Pending Approval Draft{pendingDrafts.length > 1 ? 's' : ''}{' '}
                  {listFilterMode === 'selected-date' ? `for ${selectedDate}` : '(All Dates)'}
                </p>
                <p className="text-xs text-amber-800/90">
                  Hidden from students until you explicitly approve and publish. Review each item below, then click once to publish all.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleApproveAllPending}
              className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve &amp; Publish All ({pendingDrafts.length})</span>
            </button>
          </div>
        )}

        {/* Articles Cards Grid */}
        {displayedArticles.length === 0 ? (
          <div className="p-12 text-center bg-white border border-dashed border-slate-300 rounded-3xl space-y-3">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">
              No current affairs articles posted for {selectedDate} yet.
            </p>
            <p className="text-[11px] text-slate-400">
              Use the 4-sides curved rectangular editor above to compose and publish an article for this date.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {displayedArticles.map((item, idx) => (
              <div
                key={item.id}
                className="p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs hover:shadow-sm transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-slate-900 text-white">
                      {item.serialNumber ? `#${String(item.serialNumber).padStart(2, '0')}` : `#${String(idx + 1).padStart(2, '0')}`}
                    </span>
                    {item.isPublished === false ? (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        Draft · Pending Approval
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Live
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {item.examScope === 'APPSC_GROUP_1'
                        ? 'APPSC Group I'
                        : item.examScope === 'TGPSC_GROUP_1'
                        ? 'TGPSC Group I'
                        : item.examScope === 'SHARED'
                        ? 'Shared'
                        : 'UPSC CSE'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {item.gsPaper}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      {item.subject || 'Polity & Governance'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                      <Newspaper className="w-3 h-3 text-slate-500" />
                      <span>{item.source || 'The Hindu'}</span>
                    </span>
                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {item.date}
                    </span>
                  </div>

                  {/* Actions: Approve, Edit, Delete, View Source */}
                  <div className="flex items-center gap-1.5">
                    {item.isPublished === false && (
                      <button
                        type="button"
                        onClick={() => handleApproveSingleArticle(item.id, item.title)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                        title="Approve and publish this article live"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                    )}
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-1"
                      >
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEditArticle(item)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      title="Load into editor to modify"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(item.id, item.title)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      title="Delete Current Affair"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Heading & Content Excerpt */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                    {item.articleContent || item.summary}
                  </p>
                </div>

                {/* Sub-Badges for MCQ & Mains */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.prelimsMcq?.question ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      ⚡ Prelims MCQ Configured ({item.prelimsMcq.correctAnswer ? `Key: ${item.prelimsMcq.correctAnswer}` : 'Active'})
                    </span>
                  ) : null}

                  {item.mainsPracticeQuestion?.question ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                      ✍️ Mains Drill ({item.mainsPracticeQuestion.marks || 15} Marks · {item.mainsPracticeQuestion.wordLimit || 250} Words)
                    </span>
                  ) : null}

                  {item.imageLinks && item.imageLinks.length > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                      🖼️ {item.imageLinks.length} Diagram(s) Attached
                    </span>
                  ) : null}
                </div>

                {/* Official Watermark Bar */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {item.sourceWatermark?.attributionText || `Official Source Attribution: ${item.source || 'The Hindu'} · Verified Academic Digest © Notutorr Academy`}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 hidden sm:inline">
                    Protected Academic Digest
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};
