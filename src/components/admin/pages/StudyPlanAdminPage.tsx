import React, { useState, useEffect } from 'react';
import { adminService, DEFAULT_ADMIN_CONFIG, buildDefault300DayMasterPlan } from '../../../services/adminService';
import {
  StudyPlanConfig,
  AdminUPSCNotification,
  OptionalSyllabusSubject,
  StudyPlanPageKey,
  NotutorrWeekPlanItem,
  AdminUPSCDownloadItem,
} from '../../../types/admin';
import { CustomPlanWizard } from '../../views/study-plan/my-plan/CustomPlanWizard';
import { buildNotutorr10MonthDraft } from '../../../services/myPlanStorage';
import { ToppersAdminPage } from './ToppersAdminPage';
import { DownloadsAdminPage } from './DownloadsAdminPage';
import { STUDY_PLAN_BANNER, HOME_BANNER_1920X800, LEARNING_SPACE_BANNER } from '../../../assets';
import { learningSpaceCmsService } from '../../../services/learningSpaceCmsService';
import { AdminRichTextEditor } from '../components/AdminRichTextEditor';
import { useAdminExam } from '../../../context/AdminExamContext';
import { StudyPlanExamBlueprintPanel } from './StudyPlanExamBlueprintPanel';
import { isCoreStateExam } from '../../../types/examination';

export const StudyPlanAdminPage: React.FC = () => {
  const { adminExam, setAdminExam } = useAdminExam();
  const getInitialConfig = (): StudyPlanConfig => {
    const raw = adminService.getConfig().studyPlan;
    const fallbackSyllabus = DEFAULT_ADMIN_CONFIG.studyPlan.syllabus!;
    const fallbackStrategy = DEFAULT_ADMIN_CONFIG.studyPlan.strategy!;
    const fallbackHeadings = DEFAULT_ADMIN_CONFIG.studyPlan.pageHeadings!;
    return {
      ...raw,
      syllabus: {
        prelimsSyllabus: raw.syllabus?.prelimsSyllabus || fallbackSyllabus.prelimsSyllabus,
        mainsSyllabus: raw.syllabus?.mainsSyllabus || fallbackSyllabus.mainsSyllabus,
        optionalSubjects:
          raw.syllabus?.optionalSubjects && raw.syllabus.optionalSubjects.length > 0
            ? raw.syllabus.optionalSubjects
            : fallbackSyllabus.optionalSubjects,
      },
      strategy: {
        overviewText: raw.strategy?.overviewText || fallbackStrategy.overviewText,
        notutorrStudent: raw.strategy?.notutorrStudent || fallbackStrategy.notutorrStudent,
        workingProfessional: raw.strategy?.workingProfessional || fallbackStrategy.workingProfessional,
        fullTimeAspirant: raw.strategy?.fullTimeAspirant || fallbackStrategy.fullTimeAspirant,
      },
      pageHeadings: {
        ...fallbackHeadings,
        ...(raw.pageHeadings || {}),
      },
      masterPlan: raw.masterPlan || buildDefault300DayMasterPlan(),
      downloads:
        raw.downloads && raw.downloads.length > 0
          ? raw.downloads
          : DEFAULT_ADMIN_CONFIG.studyPlan.downloads || [],
      notutorr10MonthDraft: raw.notutorr10MonthDraft || buildNotutorr10MonthDraft(),
      notutorr10MonthDescription:
        raw.notutorr10MonthDescription ||
        'Follow our structured 10-month (300-day) UPSC CSE preparation strategy with weekly revisions, mock tests, and Prelims + Mains integration.',
      notutorr10MonthPdfUrl: raw.notutorr10MonthPdfUrl || '/Notutorr_10_Month_UPSC_Plan.pdf',
      notutorr10MonthPdfName: raw.notutorr10MonthPdfName || 'Notutorr_10_Month_UPSC_Plan.pdf',
    };
  };

  const [config, setConfig] = useState<StudyPlanConfig>(() => getInitialConfig());
  const [newDownloadTitle, setNewDownloadTitle] = useState('');
  const [newDownloadDesc, setNewDownloadDesc] = useState('');
  const [newDownloadCategory, setNewDownloadCategory] = useState<AdminUPSCDownloadItem['category']>('Syllabus');
  const [newDownloadUrl, setNewDownloadUrl] = useState('');
  const [newDownloadSize, setNewDownloadSize] = useState('');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [syllabusTab, setSyllabusTab] = useState<'prelims' | 'mains' | 'optional'>('prelims');
  const [strategyTab, setStrategyTab] = useState<'notutorrStudent' | 'workingProfessional' | 'fullTimeAspirant'>('notutorrStudent');
  const [headingPageKey, setHeadingPageKey] = useState<StudyPlanPageKey>('upsc-notifications');
  const [masterPlanFilter, setMasterPlanFilter] = useState<'all' | 'milestones'>('all');
  const [expandedAdminWeekId, setExpandedAdminWeekId] = useState<string | null>(null);
  const [activeAdminSection, setActiveAdminSection] = useState<
    'general' | 'notifications' | 'syllabus' | 'strategy' | 'notutorr-plan' | 'toppers' | 'downloads'
  >('general');
  const [selectedOptionalId, setSelectedOptionalId] = useState<string>(
    () => getInitialConfig().syllabus?.optionalSubjects[0]?.id || ''
  );
  const [newOptionalName, setNewOptionalName] = useState('');

  // New notification modal / form state
  const [isAddingNotif, setIsAddingNotif] = useState(false);
  const [newNotifTitle, setNewNotifTitle] = useState('');
  const [newNotifCircularNo, setNewNotifCircularNo] = useState('');
  const [newNotifDate, setNewNotifDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newNotifCategory, setNewNotifCategory] = useState<AdminUPSCNotification['category']>('Prelims');
  const [newNotifPdfUrl, setNewNotifPdfUrl] = useState('');
  const [newNotifIsImportant, setNewNotifIsImportant] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(adminService.getConfig().studyPlan);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  const handleSyllabusImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'prelims' | 'mains' | 'optional',
    optionalId?: string
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (!dataUrl) return;
        setConfig((prev) => {
          const prevSyl = prev.syllabus!;
          if (target === 'prelims') {
            return {
              ...prev,
              syllabus: {
                ...prevSyl,
                prelimsImages: [...(prevSyl.prelimsImages || []), dataUrl],
              },
            };
          }
          if (target === 'mains') {
            return {
              ...prev,
              syllabus: {
                ...prevSyl,
                mainsImages: [...(prevSyl.mainsImages || []), dataUrl],
              },
            };
          }
          return {
            ...prev,
            syllabus: {
              ...prevSyl,
              optionalSubjects: prevSyl.optionalSubjects.map((o) =>
                o.id === optionalId ? { ...o, images: [...(o.images || []), dataUrl] } : o
              ),
            },
          };
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleStrategyImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    tab: 'notutorrStudent' | 'workingProfessional' | 'fullTimeAspirant'
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        if (!dataUrl) return;
        setConfig((prev) => {
          const prevStrat = prev.strategy!;
          const sec = prevStrat[tab];
          return {
            ...prev,
            strategy: {
              ...prevStrat,
              [tab]: {
                ...sec,
                images: [...(sec.images || []), dataUrl],
              },
            },
          };
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adminService.updateStudyPlan(config);
    setSaveStatus('Study Plan settings successfully published live to all students!');
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const [newNotifPdfName, setNewNotifPdfName] = useState('');
  const [uploadingNotifPdf, setUploadingNotifPdf] = useState(false);
  const [uploadingRowId, setUploadingRowId] = useState<string | null>(null);

  const handleReplaceRowPdf = async (notifId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF (.pdf) file.');
      return;
    }
    setUploadingRowId(notifId);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(file);
      });
      const res = await learningSpaceCmsService.uploadMaterialFile(file.name, dataUrl);
      if (res?.success && res.fileUrl) {
        adminService.updateUPSCNotification(notifId, { pdfUrl: res.fileUrl });
        setSaveStatus(`✓ PDF "${file.name}" uploaded & linked!`);
        setTimeout(() => setSaveStatus(null), 3500);
      } else {
        alert('Failed to upload PDF.');
      }
    } catch (err: any) {
      alert(err?.message || 'PDF upload failed.');
    } finally {
      setUploadingRowId(null);
      e.target.value = '';
    }
  };

  const handleUploadNotifPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please upload a PDF (.pdf) file.');
      return;
    }
    setUploadingNotifPdf(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(file);
      });
      const res = await learningSpaceCmsService.uploadMaterialFile(file.name, dataUrl);
      if (res?.success && res.fileUrl) {
        setNewNotifPdfUrl(res.fileUrl);
        setNewNotifPdfName(file.name);
        if (!newNotifTitle.trim()) {
          setNewNotifTitle(file.name.replace(/\.pdf$/i, ''));
        }
      } else {
        alert('Failed to upload PDF.');
      }
    } catch (err: any) {
      alert(err?.message || 'PDF upload failed.');
    } finally {
      setUploadingNotifPdf(false);
      e.target.value = '';
    }
  };

  const handleAddNotificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotifTitle.trim()) return;
    if (!newNotifPdfUrl.trim()) {
      alert('Please upload a PDF file first.');
      return;
    }

    const nextSno = newNotifCircularNo.trim() || String((config.notifications?.length || 0) + 1);
    const added = adminService.addUPSCNotification({
      title: newNotifTitle.trim(),
      circularNo: nextSno,
      date: newNotifDate,
      category: 'General',
      pdfUrl: newNotifPdfUrl.trim(),
      isActive: true,
      isImportant: false,
    });

    setIsAddingNotif(false);
    setNewNotifTitle('');
    setNewNotifCircularNo('');
    setNewNotifPdfUrl('');
    setNewNotifPdfName('');
    setNewNotifIsImportant(false);
    setSaveStatus(`✓ Notification "${added.title.slice(0, 40)}" published live!`);
    setTimeout(() => setSaveStatus(null), 3500);
  };

  const handleDeleteNotification = (id: string) => {
    adminService.deleteUPSCNotification(id);
    setSaveStatus('Notification removed from student view.');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleToggleNotifStatus = (id: string, currentActive: boolean) => {
    adminService.updateUPSCNotification(id, { isActive: !currentActive });
  };

  const bannerPresets = [
    { label: 'Academic Classical Study Plan (Current)', url: STUDY_PLAN_BANNER },
    { label: 'UPSC Aspirant Strategy Desk', url: HOME_BANNER_1920X800 },
    { label: 'Modern Digital Learning Library', url: LEARNING_SPACE_BANNER },
    {
      label: 'National Archives & Polity Library',
      url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1920&q=80',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              STUDY PLAN MANAGEMENT
            </span>
            <span className="text-[12px] text-[#6B7280]">Targeting UPSC CSE 2027</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">365-Day Study Plan Controls</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Configure the academy's official curriculum timelines, target exam milestones, recommended study hours, and banner visuals.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Publish Study Plan Settings
        </button>
      </div>

      {/* Multi-Examination Blueprint Switcher */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold text-[#0A2540]">
          Manage Exam-Specific Study Plan &amp; Official Syllabus:
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'UPSC_CSE', label: 'UPSC CSE (Protected Baseline)' },
              { id: 'APPSC_GROUP_1', label: 'APPSC Group I' },
              { id: 'TGPSC_GROUP_1', label: 'TGPSC Group I' },
            ] as const
          ).map((item) => {
            const isSelected =
              item.id === 'UPSC_CSE'
                ? adminExam === 'UPSC_CSE' || adminExam === 'SHARED'
                : adminExam === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAdminExam(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {saveStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{saveStatus}</span>
        </div>
      )}

      {isCoreStateExam(adminExam) ? (
        <StudyPlanExamBlueprintPanel
          examId={adminExam}
          config={config}
          onConfigChange={setConfig}
          onStatus={(msg) => {
            setSaveStatus(msg);
            setTimeout(() => setSaveStatus(null), 3500);
          }}
        />
      ) : (
      <>
      {/* Study Plan Page Selector Buttons (Clean UI/UX matching Student Study Plan) */}
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-4 shadow-2xs">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-3">
          Select Study Plan Page to Manage
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {(
            [
              { id: 'general', label: 'Banner & Headings' },
              { id: 'notifications', label: 'UPSC Notifications' },
              { id: 'syllabus', label: 'UPSC Syllabus' },
              { id: 'strategy', label: 'UPSC Strategy' },
              { id: 'notutorr-plan', label: 'Notutorr Plan' },
              { id: 'toppers', label: 'UPSC Toppers' },
              { id: 'downloads', label: 'Digital Library' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveAdminSection(tab.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                activeAdminSection === tab.id
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50/60 hover:border-blue-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Form */}
      {activeAdminSection === 'general' && (
      <form onSubmit={handleSave} className="space-y-6">
        {/* Banner Management */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#0A2540]">Study Plan Header Banner</h3>
              <p className="text-[12px] text-[#6B7280]">
                High-resolution banner displayed at the top of the student's Study Plan dashboard.
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#0052CC] bg-[#EBF3FF] px-2.5 py-1 rounded">
              Recommended: 1920 × 500 px
            </span>
          </div>

          {/* Current Banner Preview */}
          <div className="relative rounded-lg overflow-hidden border border-[#E5E7EB] bg-slate-900 h-48 md:h-56">
            <img
              src={config.bannerUrl}
              alt="Study Plan Banner Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[11px] font-medium tracking-wider uppercase text-blue-300">Live Preview</span>
              <h4 className="text-xl font-bold">{config.planTitle}</h4>
              <p className="text-xs text-white/80 mt-1">
                Target Prelims: {config.prelimsTargetDate} · Target Mains: {config.mainsTargetDate}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Banner Image URL
            </label>
            <input
              type="text"
              value={config.bannerUrl}
              onChange={(e) => setConfig({ ...config, bannerUrl: e.target.value })}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
              placeholder="https://..."
            />
          </div>

          {/* Presets */}
          <div>
            <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-2">
              Or Choose From Curated High-Yield Presets:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bannerPresets.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setConfig({ ...config, bannerUrl: preset.url })}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${
                    config.bannerUrl === preset.url
                      ? 'border-[#0052CC] bg-[#F4F8FD] ring-1 ring-[#0052CC]'
                      : 'border-[#EAEAEA] hover:border-[#D1D5DB] bg-white'
                  }`}
                >
                  <img src={preset.url} alt="" className="w-14 h-9 object-cover rounded flex-shrink-0" />
                  <span className="text-[12px] font-medium text-[#1E293B] line-clamp-1">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Master Milestones & Plan Meta */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-5">
          <div className="border-b border-[#F0F0F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Curriculum Parameters & Milestones</h3>
            <p className="text-[12px] text-[#6B7280]">
              These dates and hour recommendations directly control the countdown meters and daily targets in the student app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Official Plan Title
              </label>
              <input
                type="text"
                value={config.planTitle}
                onChange={(e) => setConfig({ ...config, planTitle: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                UPSC Prelims Target Date
              </label>
              <input
                type="date"
                value={config.prelimsTargetDate}
                onChange={(e) => setConfig({ ...config, prelimsTargetDate: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
                required
              />
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Calculates live "Days Remaining" in student countdown widget.
              </span>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                UPSC Mains Target Date
              </label>
              <input
                type="date"
                value={config.mainsTargetDate}
                onChange={(e) => setConfig({ ...config, mainsTargetDate: e.target.value })}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-mono"
                required
              />
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Controls Mains revision milestones and full syllabus completion phase.
              </span>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Academy Recommended Daily Study Hours
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="2"
                  max="16"
                  value={config.dailyRecommendedHours}
                  onChange={(e) => setConfig({ ...config, dailyRecommendedHours: Number(e.target.value) })}
                  className="w-32 px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white font-semibold"
                  required
                />
                <span className="text-[13px] text-[#4B5563]">Hours / Day</span>
              </div>
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Standard baseline used in student daily progress circles.
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all"
          >
            Save & Publish Study Plan
          </button>
        </div>
      </form>
      )}

      {activeAdminSection === 'notifications' && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#F0F0F0] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-bold text-[#0A2540]">Official UPSC Circulars & Public Notices</h3>
              <span className="text-[11px] font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                Live on Student App
              </span>
            </div>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Publish official examination gazettes, DAF instructions, and prelims/mains calendar notices.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddingNotif(!isAddingNotif)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A2540] hover:bg-[#1E293B] text-white text-[12px] font-semibold rounded-lg shadow-2xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>{isAddingNotif ? 'Cancel' : 'Publish New Circular'}</span>
          </button>
        </div>

        {/* Add UPSC Notification — Clean 4-Field Form: S.No, Date, Title, Upload PDF */}
        {isAddingNotif && (
          <form
            onSubmit={handleAddNotificationSubmit}
            className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 animate-in fade-in duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-[12px] font-bold text-slate-800 uppercase tracking-wider">
                Add UPSC Notification
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Synced directly to Study Space</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  S.No *
                </label>
                <input
                  type="text"
                  value={newNotifCircularNo || String((config.notifications?.length || 0) + 1)}
                  onChange={(e) => setNewNotifCircularNo(e.target.value)}
                  placeholder="1"
                  className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC] font-mono"
                  required
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  value={newNotifDate}
                  onChange={(e) => setNewNotifDate(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC] font-mono"
                  required
                />
              </div>

              <div className="md:col-span-7">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={newNotifTitle}
                  onChange={(e) => setNewNotifTitle(e.target.value)}
                  placeholder="e.g. Civil Services Examination 2027 – Official Notification"
                  className="w-full px-3.5 py-2 text-[13px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#0052CC]"
                  required
                />
              </div>

              <div className="md:col-span-12">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Upload PDF *
                </label>
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-dashed border-slate-300 bg-white">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-bold cursor-pointer">
                    <span>{uploadingNotifPdf ? 'Uploading PDF...' : newNotifPdfUrl ? 'Replace PDF' : 'Choose PDF File'}</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleUploadNotifPdf}
                      disabled={uploadingNotifPdf}
                      className="hidden"
                    />
                  </label>
                  {newNotifPdfUrl ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      ✓ {newNotifPdfName || 'PDF uploaded'}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Select the official UPSC PDF file (max 25 MB)</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsAddingNotif(false)}
                className="px-4 py-2 text-[12px] font-medium text-slate-600 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingNotifPdf}
                className="px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[12px] font-semibold rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
              >
                Save & Publish
              </button>
            </div>
          </form>
        )}

        {/* Existing Circulars List */}
        <div className="space-y-3">
          {(!config.notifications || config.notifications.length === 0) ? (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
              <p className="text-[13px] text-slate-500 font-medium">No official circulars published yet.</p>
              <button
                type="button"
                onClick={() => setIsAddingNotif(true)}
                className="mt-2 text-[12px] text-[#0052CC] font-bold hover:underline"
              >
                + Publish your first UPSC circular
              </button>
            </div>
          ) : (
            config.notifications.map((notif, idx) => (
              <div
                key={notif.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs transition-all"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-semibold text-slate-900 leading-snug truncate">
                      {notif.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>Date: {notif.date}</span>
                      <span>·</span>
                      {notif.pdfUrl ? (
                        <a
                          href={notif.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 underline font-medium"
                        >
                          View Uploaded PDF
                        </a>
                      ) : (
                        <span className="text-amber-600 font-semibold">No PDF uploaded</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0747A6] text-white text-[11px] font-bold cursor-pointer">
                    <span>
                      {uploadingRowId === notif.id
                        ? 'Uploading...'
                        : notif.pdfUrl && notif.pdfUrl.startsWith('/api/')
                        ? 'Replace PDF'
                        : 'Upload PDF'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => handleReplaceRowPdf(notif.id, e)}
                      disabled={uploadingRowId === notif.id}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleToggleNotifStatus(notif.id, notif.isActive)}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                      notif.isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {notif.isActive ? 'Active Live' : 'Archived'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteNotification(notif.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Notification"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      )}

      {activeAdminSection === 'syllabus' && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">UPSC Syllabus Management</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Edit Prelims, Mains, and Optional Subjects syllabus text shown inside the student Study Plan → UPSC Syllabus page.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            Save & Publish Syllabus
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 3 Main Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setSyllabusTab('prelims')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                syllabusTab === 'prelims'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Prelims Syllabus
            </button>
            <button
              type="button"
              onClick={() => setSyllabusTab('mains')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                syllabusTab === 'mains'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Mains Syllabus
            </button>
            <button
              type="button"
              onClick={() => setSyllabusTab('optional')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                syllabusTab === 'optional'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Optional Syllabus
            </button>
          </div>

          {/* Prelims Editor */}
          {syllabusTab === 'prelims' && (
            <div className="space-y-2">
              <AdminRichTextEditor
                label="Prelims Syllabus Text"
                value={config.syllabus?.prelimsSyllabus || ''}
                onChange={(html) =>
                  setConfig({
                    ...config,
                    syllabus: {
                      ...config.syllabus!,
                      prelimsSyllabus: html,
                    },
                  })
                }
                minHeight={300}
                placeholder="Enter Prelims syllabus details..."
              />
              <div className="pt-2 space-y-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                  <span>+ Upload Syllabus Image(s)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleSyllabusImageUpload(e, 'prelims')}
                    className="hidden"
                  />
                </label>
                {(config.syllabus?.prelimsImages || []).length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {(config.syllabus?.prelimsImages || []).map((img, idx) => (
                      <div key={idx} className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                        <img src={img} alt={`Prelims ${idx + 1}`} className="w-full h-auto block" />
                        <button
                          type="button"
                          onClick={() =>
                            setConfig({
                              ...config,
                              syllabus: {
                                ...config.syllabus!,
                                prelimsImages: (config.syllabus?.prelimsImages || []).filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="absolute top-2 right-2 px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-md shadow cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mains Editor */}
          {syllabusTab === 'mains' && (
            <div className="space-y-2">
              <AdminRichTextEditor
                label="Mains Syllabus Text"
                value={config.syllabus?.mainsSyllabus || ''}
                onChange={(html) =>
                  setConfig({
                    ...config,
                    syllabus: {
                      ...config.syllabus!,
                      mainsSyllabus: html,
                    },
                  })
                }
                minHeight={300}
                placeholder="Enter Mains syllabus details..."
              />
              <div className="pt-2 space-y-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                  <span>+ Upload Syllabus Image(s)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleSyllabusImageUpload(e, 'mains')}
                    className="hidden"
                  />
                </label>
                {(config.syllabus?.mainsImages || []).length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {(config.syllabus?.mainsImages || []).map((img, idx) => (
                      <div key={idx} className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                        <img src={img} alt={`Mains ${idx + 1}`} className="w-full h-auto block" />
                        <button
                          type="button"
                          onClick={() =>
                            setConfig({
                              ...config,
                              syllabus: {
                                ...config.syllabus!,
                                mainsImages: (config.syllabus?.mainsImages || []).filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="absolute top-2 right-2 px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-md shadow cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Optional Subjects Editor */}
          {syllabusTab === 'optional' && (
            <div className="space-y-4">
              {/* Add New Optional Subject */}
              <div className="flex flex-wrap gap-2 items-center p-3 bg-slate-50 rounded-xl border border-slate-200">
                <input
                  type="text"
                  value={newOptionalName}
                  onChange={(e) => setNewOptionalName(e.target.value)}
                  placeholder="New Optional Subject Name (e.g. Anthropology)"
                  className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newOptionalName.trim()) return;
                    const created: OptionalSyllabusSubject = {
                      id: `opt-${Date.now()}`,
                      name: newOptionalName.trim(),
                      syllabusText: `${newOptionalName.trim()} — Paper I & Paper II Syllabus\n• Add syllabus topics here...`,
                    };
                    const nextList = [...(config.syllabus?.optionalSubjects || []), created];
                    setConfig({
                      ...config,
                      syllabus: {
                        ...config.syllabus!,
                        optionalSubjects: nextList,
                      },
                    });
                    setSelectedOptionalId(created.id);
                    setNewOptionalName('');
                  }}
                  className="px-4 py-2 bg-[#0A2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  + Add Optional Subject
                </button>
              </div>

              {/* Optional Subjects Selector */}
              <div className="flex flex-wrap gap-2">
                {(config.syllabus?.optionalSubjects || []).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptionalId(opt.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selectedOptionalId === opt.id
                        ? 'bg-[#0052CC] text-white border-[#0052CC]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.name}
                  </button>
                ))}
              </div>

              {/* Selected Optional Subject Editor */}
              {(() => {
                const activeOpt =
                  (config.syllabus?.optionalSubjects || []).find((o) => o.id === selectedOptionalId) ||
                  config.syllabus?.optionalSubjects[0];
                if (!activeOpt) return null;
                return (
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={activeOpt.name}
                        onChange={(e) => {
                          const updated = (config.syllabus?.optionalSubjects || []).map((o) =>
                            o.id === activeOpt.id ? { ...o, name: e.target.value } : o
                          );
                          setConfig({
                            ...config,
                            syllabus: { ...config.syllabus!, optionalSubjects: updated },
                          });
                        }}
                        className="flex-1 px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = (config.syllabus?.optionalSubjects || []).filter(
                            (o) => o.id !== activeOpt.id
                          );
                          setConfig({
                            ...config,
                            syllabus: { ...config.syllabus!, optionalSubjects: remaining },
                          });
                          setSelectedOptionalId(remaining[0]?.id || '');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 cursor-pointer"
                      >
                        Delete Subject
                      </button>
                    </div>
                    <AdminRichTextEditor
                      value={activeOpt.syllabusText}
                      onChange={(html) => {
                        const updated = (config.syllabus?.optionalSubjects || []).map((o) =>
                          o.id === activeOpt.id ? { ...o, syllabusText: html } : o
                        );
                        setConfig({
                          ...config,
                          syllabus: { ...config.syllabus!, optionalSubjects: updated },
                        });
                      }}
                      minHeight={260}
                      placeholder="Enter Optional subject syllabus..."
                    />
                    <div className="pt-1 space-y-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                        <span>+ Upload Syllabus Image(s)</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => handleSyllabusImageUpload(e, 'optional', activeOpt.id)}
                          className="hidden"
                        />
                      </label>
                      {(activeOpt.images || []).length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {(activeOpt.images || []).map((img, idx) => (
                            <div key={idx} className="relative rounded-xl border border-slate-200 overflow-hidden bg-white">
                              <img src={img} alt={`${activeOpt.name} ${idx + 1}`} className="w-full h-auto block" />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = (config.syllabus?.optionalSubjects || []).map((o) =>
                                    o.id === activeOpt.id
                                      ? { ...o, images: (o.images || []).filter((_, i) => i !== idx) }
                                      : o
                                  );
                                  setConfig({
                                    ...config,
                                    syllabus: { ...config.syllabus!, optionalSubjects: updated },
                                  });
                                }}
                                className="absolute top-2 right-2 px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-md shadow cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
      )}

      {activeAdminSection === 'strategy' && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">UPSC Strategy Page Management</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Configure the top overview box and the 3 strategy tabs (Notutorr Student, Working Professional, Full time Aspirant).
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            Save & Publish Strategy
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Top Rectangular Overview Text Box */}
          <div className="space-y-2">
            <AdminRichTextEditor
              label="Top Overview Text Box (Shown above the 3 Strategy buttons)"
              value={config.strategy?.overviewText || ''}
              onChange={(html) =>
                setConfig({
                  ...config,
                  strategy: {
                    ...config.strategy!,
                    overviewText: html,
                  },
                })
              }
              minHeight={150}
              placeholder="Paste general UPSC Strategy overview text..."
            />
          </div>

          {/* 3 Strategy Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setStrategyTab('notutorrStudent')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                strategyTab === 'notutorrStudent'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Notutorr Student Strategy
            </button>
            <button
              type="button"
              onClick={() => setStrategyTab('workingProfessional')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                strategyTab === 'workingProfessional'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Working Professional Strategy
            </button>
            <button
              type="button"
              onClick={() => setStrategyTab('fullTimeAspirant')}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                strategyTab === 'fullTimeAspirant'
                  ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Full time Aspirant Strategy
            </button>
          </div>

          {/* Active Strategy Tab Content & Image Upload */}
          {(() => {
            const activeSec = config.strategy![strategyTab];
            return (
              <div className="space-y-3">
                <AdminRichTextEditor
                  value={activeSec.text}
                  onChange={(html) =>
                    setConfig({
                      ...config,
                      strategy: {
                        ...config.strategy!,
                        [strategyTab]: {
                          ...activeSec,
                          text: html,
                        },
                      },
                    })
                  }
                  minHeight={280}
                  placeholder="Enter strategy details..."
                />
                <div className="pt-1 space-y-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                    <span>+ Upload Strategy Image(s)</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleStrategyImageUpload(e, strategyTab)}
                      className="hidden"
                    />
                  </label>
                  {(activeSec.images || []).length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {(activeSec.images || []).map((img, idx) => (
                        <div key={idx} className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                          <img src={img} alt={`Strategy ${idx + 1}`} className="w-full h-auto block" />
                          <button
                            type="button"
                            onClick={() =>
                              setConfig({
                                ...config,
                                strategy: {
                                  ...config.strategy!,
                                  [strategyTab]: {
                                    ...activeSec,
                                    images: (activeSec.images || []).filter((_, i) => i !== idx),
                                  },
                                },
                              })
                            }
                            className="absolute top-2 right-2 px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-md shadow cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
      )}

      {activeAdminSection === 'general' && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">Study Plan Page Headings Manager</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Edit heading text, subtitle, background color, text color, or background image for every Study Plan page.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            Save & Publish Headings
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Page Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'upsc-notifications', label: 'UPSC Notifications' },
                { key: 'upsc-syllabus', label: 'UPSC Syllabus' },
                { key: 'upsc-strategy', label: 'UPSC Strategy' },
                { key: 'my-plan', label: 'Notutorr Plan' },
                { key: 'upsc-toppers', label: 'UPSC Toppers' },
                { key: 'upsc-downloads', label: 'Digital Library' },
              ] as Array<{ key: StudyPlanPageKey; label: string }>
            ).map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setHeadingPageKey(p.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  headingPageKey === p.key
                    ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {(() => {
            const currentHeading = config.pageHeadings![headingPageKey];
            const updateHeading = (patch: Partial<typeof currentHeading>) => {
              setConfig({
                ...config,
                pageHeadings: {
                  ...config.pageHeadings!,
                  [headingPageKey]: { ...currentHeading, ...patch },
                },
              });
            };
            return (
              <div className="space-y-4">
                {/* Live Preview */}
                <div
                  style={{
                    backgroundColor: currentHeading.bgColor,
                    color: currentHeading.textColor,
                    ...(currentHeading.bgImageUrl
                      ? {
                          backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.55)), url(${currentHeading.bgImageUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : {}),
                  }}
                  className="p-5 rounded-2xl border border-slate-200 shadow-2xs"
                >
                  <div
                    style={{ color: currentHeading.bgImageUrl ? '#FFFFFF' : currentHeading.textColor }}
                    className="text-lg font-bold"
                  >
                    {currentHeading.title}
                  </div>
                  <div
                    style={{
                      color: currentHeading.bgImageUrl ? 'rgba(255,255,255,0.88)' : currentHeading.textColor,
                      opacity: currentHeading.bgImageUrl ? 1 : 0.75,
                    }}
                    className="text-xs mt-0.5"
                  >
                    {currentHeading.subtitle}
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Heading Title</label>
                    <input
                      type="text"
                      value={currentHeading.title}
                      onChange={(e) => updateHeading({ title: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Description</label>
                    <input
                      type="text"
                      value={currentHeading.subtitle}
                      onChange={(e) => updateHeading({ subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Colors & Background Image */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentHeading.bgColor}
                        onChange={(e) => updateHeading({ bgColor: e.target.value })}
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={currentHeading.bgColor}
                        onChange={(e) => updateHeading({ bgColor: e.target.value })}
                        className="flex-1 px-2.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Text Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={currentHeading.textColor}
                        onChange={(e) => updateHeading({ textColor: e.target.value })}
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={currentHeading.textColor}
                        onChange={(e) => updateHeading({ textColor: e.target.value })}
                        className="flex-1 px-2.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex-1 text-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                      <span>{currentHeading.bgImageUrl ? 'Change Bg Image' : '+ Upload Bg Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const dataUrl = ev.target?.result as string;
                            if (dataUrl) updateHeading({ bgImageUrl: dataUrl });
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    {currentHeading.bgImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateHeading({ bgImageUrl: '' })}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-lg border border-rose-200 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
      )}

      {false && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">Notutorr 300-Day Week-Wise Plan Manager</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Manage all 300 days week-by-week, 200-mark weekly tests, monthly tests, Grand Tests (3, 6, 9 months), and Day 100+ full Test Series unlock.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setConfig({
                  ...config,
                  masterPlan: buildDefault300DayMasterPlan(),
                })
              }
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Reset 300-Day Default
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              Save & Publish 300-Day Plan
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Global Plan & Exam Pattern Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Plan Days</label>
              <input
                type="number"
                value={config.masterPlan?.totalDays ?? 300}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, totalDays: Number(e.target.value) || 300 },
                  })
                }
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Test Series Unlock Day</label>
              <input
                type="number"
                value={config.masterPlan?.fullTestSeriesUnlockDay ?? 100}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, fullTestSeriesUnlockDay: Number(e.target.value) || 100 },
                  })
                }
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly Test Marks</label>
              <input
                type="number"
                value={config.masterPlan?.weeklyTestMarks ?? 200}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, weeklyTestMarks: Number(e.target.value) || 200 },
                  })
                }
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly/Monthly/Grand Rule</label>
              <textarea
                rows={2}
                value={config.masterPlan?.weeklyTestRuleSummary || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, weeklyTestRuleSummary: e.target.value },
                  })
                }
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Prelims Real Exam Pattern</label>
              <textarea
                rows={2}
                value={config.masterPlan?.prelimsPatternSummary || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, prelimsPatternSummary: e.target.value },
                  })
                }
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mains Real Exam Pattern</label>
              <textarea
                rows={2}
                value={config.masterPlan?.mainsPatternSummary || ''}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, mainsPatternSummary: e.target.value },
                  })
                }
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              />
            </div>
          </div>

          {/* Filter & Add Week */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMasterPlanFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  masterPlanFilter === 'all' ? 'bg-[#0052CC] text-white border-[#0052CC]' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                All Weeks ({config.masterPlan?.weeks.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setMasterPlanFilter('milestones')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  masterPlanFilter === 'milestones' ? 'bg-[#0052CC] text-white border-[#0052CC]' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Monthly & Grand Tests Only
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const weeks = config.masterPlan?.weeks || [];
                const nextNum = weeks.length + 1;
                const startDay = (nextNum - 1) * 7 + 1;
                const newWeek: NotutorrWeekPlanItem = {
                  id: `week-${Date.now()}`,
                  weekNumber: nextNum,
                  dayRange: `Days ${startDay} - ${startDay + 6}`,
                  phase: startDay <= 100 ? 'Phase 1 (Days 1-100)' : startDay <= 200 ? 'Phase 2 (Days 101-200)' : 'Phase 3 (Days 201-300)',
                  subjectsAndTopics: 'New Week Syllabus Topics',
                  weeklyTestTitle: `Week ${nextNum} Test (Completed Syllabus)`,
                  weeklyTestMarks: 200,
                  weeklyTestPattern: '200 Marks · Prelims + Mains Combined (Real Exam Pattern)',
                  milestoneType: 'none',
                };
                setConfig({
                  ...config,
                  masterPlan: { ...config.masterPlan!, weeks: [...weeks, newWeek] },
                });
              }}
              className="px-3.5 py-1.5 bg-[#0A2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              + Add Week
            </button>
          </div>

          {/* Week Rows Editor */}
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {(config.masterPlan?.weeks || [])
              .filter((w) => (masterPlanFilter === 'all' ? true : w.milestoneType !== 'none'))
              .map((w) => {
                const updateWeek = (patch: Partial<NotutorrWeekPlanItem>) => {
                  const updatedWeeks = (config.masterPlan?.weeks || []).map((item) =>
                    item.id === w.id ? { ...item, ...patch } : item
                  );
                  setConfig({
                    ...config,
                    masterPlan: { ...config.masterPlan!, weeks: updatedWeeks },
                  });
                };
                return (
                  <div key={w.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0A2540] text-white text-xs font-bold">
                          Week {w.weekNumber}
                        </span>
                        <input
                          type="text"
                          value={w.dayRange}
                          onChange={(e) => updateWeek({ dayRange: e.target.value })}
                          className="w-28 px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-800"
                        />
                        <select
                          value={w.phase}
                          onChange={(e) => updateWeek({ phase: e.target.value as NotutorrWeekPlanItem['phase'] })}
                          className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-700"
                        >
                          <option value="Phase 1 (Days 1-100)">Phase 1 (Days 1-100)</option>
                          <option value="Phase 2 (Days 101-200)">Phase 2 (Days 101-200)</option>
                          <option value="Phase 3 (Days 201-300)">Phase 3 (Days 201-300)</option>
                        </select>
                        <select
                          value={w.milestoneType}
                          onChange={(e) => updateWeek({ milestoneType: e.target.value as NotutorrWeekPlanItem['milestoneType'] })}
                          className="px-2 py-1 text-xs bg-white border border-slate-200 rounded text-slate-700"
                        >
                          <option value="none">Regular Weekly Test</option>
                          <option value="monthly">Monthly Test</option>
                          <option value="grand_1">Grand Test 1 (3 Months)</option>
                          <option value="grand_2">Grand Test 2 (6 Months)</option>
                          <option value="grand_3">Grand Test 3 (9 Months)</option>
                          <option value="full_test_series">Full Test Series Unlock (Day 100+)</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <label className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded border border-slate-200 cursor-pointer">
                          <span>{w.imageUrl ? 'Change Week Img' : '+ Week Img'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                const dataUrl = ev.target?.result as string;
                                if (dataUrl) updateWeek({ imageUrl: dataUrl });
                              };
                              reader.readAsDataURL(file);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                        {w.imageUrl && (
                          <button
                            type="button"
                            onClick={() => updateWeek({ imageUrl: '' })}
                            className="px-2 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 rounded border border-rose-200 cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAdminWeekId(expandedAdminWeekId === w.id ? null : w.id)
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#0052CC] bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 cursor-pointer"
                        >
                          {expandedAdminWeekId === w.id ? 'Hide 7-Day Plan' : 'Edit 7-Day Plan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const remaining = (config.masterPlan?.weeks || []).filter((item) => item.id !== w.id);
                            setConfig({
                              ...config,
                              masterPlan: { ...config.masterPlan!, weeks: remaining },
                            });
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={w.subjectsAndTopics}
                        onChange={(e) => updateWeek({ subjectsAndTopics: e.target.value })}
                        placeholder="Subjects & Syllabus Topics"
                        className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={w.weeklyTestTitle}
                          onChange={(e) => updateWeek({ weeklyTestTitle: e.target.value })}
                          placeholder="Weekly Test Title"
                          className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
                        />
                        <input
                          type="number"
                          value={w.weeklyTestMarks}
                          onChange={(e) => updateWeek({ weeklyTestMarks: Number(e.target.value) || 200 })}
                          className="w-16 px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 text-center"
                          title="Marks"
                        />
                      </div>
                    </div>

                    {w.milestoneType !== 'none' && (
                      <input
                        type="text"
                        value={w.milestoneLabel || ''}
                        onChange={(e) => updateWeek({ milestoneLabel: e.target.value })}
                        placeholder="Milestone Badge Label (e.g. Grand Test 1 - 3 Months Syllabus)"
                        className="w-full px-2.5 py-1.5 text-xs bg-amber-50 border border-amber-200 rounded-lg text-amber-900"
                      />
                    )}

                    {expandedAdminWeekId === w.id && (
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="text-[11px] font-bold text-slate-600">
                          Daily Reading Breakdown ({w.dayRange})
                        </div>
                        {(w.dailyReadings || []).map((d, dIdx) => (
                          <div key={d.dayNumber} className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center bg-white p-2 rounded-lg border border-slate-200">
                            <span className="text-xs font-bold text-[#0052CC]">Day {d.dayNumber}</span>
                            <input
                              type="text"
                              value={d.title}
                              onChange={(e) => {
                                const updatedDays = (w.dailyReadings || []).map((item, i) =>
                                  i === dIdx ? { ...item, title: e.target.value } : item
                                );
                                updateWeek({ dailyReadings: updatedDays });
                              }}
                              placeholder="Day Title"
                              className="sm:col-span-2 px-2 py-1 text-xs border border-slate-200 rounded text-slate-900"
                            />
                            <input
                              type="text"
                              value={d.readingTask}
                              onChange={(e) => {
                                const updatedDays = (w.dailyReadings || []).map((item, i) =>
                                  i === dIdx ? { ...item, readingTask: e.target.value } : item
                                );
                                updateWeek({ dailyReadings: updatedDays });
                              }}
                              placeholder="What to read"
                              className="sm:col-span-3 px-2 py-1 text-xs border border-slate-200 rounded text-slate-700"
                            />
                            <div className="flex items-center gap-1 justify-end">
                              <label className="px-2 py-1 text-[10px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 cursor-pointer">
                                <span>{d.imageUrl ? 'Change' : '+ Img'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (ev) => {
                                      const dataUrl = ev.target?.result as string;
                                      if (!dataUrl) return;
                                      const updatedDays = (w.dailyReadings || []).map((item, i) =>
                                        i === dIdx ? { ...item, imageUrl: dataUrl } : item
                                      );
                                      updateWeek({ dailyReadings: updatedDays });
                                    };
                                    reader.readAsDataURL(file);
                                    e.target.value = '';
                                  }}
                                  className="hidden"
                                />
                              </label>
                              {d.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedDays = (w.dailyReadings || []).map((item, i) =>
                                      i === dIdx ? { ...item, imageUrl: '' } : item
                                    );
                                    updateWeek({ dailyReadings: updatedDays });
                                  }}
                                  className="px-1.5 py-1 text-[10px] font-bold text-rose-600 bg-rose-50 rounded border border-rose-200 cursor-pointer"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
      )}

      {activeAdminSection === 'downloads' && <DownloadsAdminPage />}
      {activeAdminSection === 'toppers' && <ToppersAdminPage />}

      {false && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">Quick Digital Library Highlights</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Add downloadable syllabus PDFs, NCERT checklists, and answer-writing sheets for students.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            Save & Publish Downloads
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-xs font-bold text-slate-800">Add New Downloadable Resource</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newDownloadTitle}
                onChange={(e) => setNewDownloadTitle(e.target.value)}
                placeholder="Resource Title (e.g. UPSC Syllabus PDF)"
                className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
              />
              <select
                value={newDownloadCategory}
                onChange={(e) => setNewDownloadCategory(e.target.value as AdminUPSCDownloadItem['category'])}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800"
              >
                <option value="Syllabus">Syllabus</option>
                <option value="NCERT">NCERT</option>
                <option value="Prelims">Prelims</option>
                <option value="Mains">Mains</option>
                <option value="PYQ">PYQ</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newDownloadDesc}
                onChange={(e) => setNewDownloadDesc(e.target.value)}
                placeholder="Short description..."
                className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
              />
              <input
                type="text"
                value={newDownloadSize}
                onChange={(e) => setNewDownloadSize(e.target.value)}
                placeholder="Size (e.g. 2.1 MB PDF)"
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newDownloadUrl}
                onChange={(e) => setNewDownloadUrl(e.target.value)}
                placeholder="Paste PDF / File URL (or upload file below)"
                className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900"
              />
              <label className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                <span>Upload PDF</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setNewDownloadSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
                    if (!newDownloadTitle) setNewDownloadTitle(file.name.replace(/\.[^/.]+$/, ''));
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const dataUrl = ev.target?.result as string;
                      if (dataUrl) setNewDownloadUrl(dataUrl);
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!newDownloadTitle.trim() || !newDownloadUrl.trim()) return;
                  const created: AdminUPSCDownloadItem = {
                    id: `dl-${Date.now()}`,
                    title: newDownloadTitle.trim(),
                    description: newDownloadDesc.trim() || 'Official UPSC Study Resource',
                    category: newDownloadCategory,
                    fileUrl: newDownloadUrl.trim(),
                    fileSize: newDownloadSize.trim() || 'PDF',
                    isActive: true,
                  };
                  setConfig({
                    ...config,
                    downloads: [created, ...(config.downloads || [])],
                  });
                  setNewDownloadTitle('');
                  setNewDownloadDesc('');
                  setNewDownloadUrl('');
                  setNewDownloadSize('');
                }}
                className="px-4 py-2 bg-[#0A2540] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                + Add Download
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(config.downloads || []).map((dl) => (
              <div
                key={dl.id}
                className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 uppercase">
                      {dl.category}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">{dl.title}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">{dl.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      downloads: (config.downloads || []).filter((item) => item.id !== dl.id),
                    })
                  }
                  className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 cursor-pointer shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}

      {activeAdminSection === 'notutorr-plan' && (
      <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-[16px] font-bold text-[#0A2540]">Notutorr 10-Month Plan Builder (Admin Managed)</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Customize the Notutorr 10-Month Plan using the exact same 5-step Custom Plan Builder (Duration, Subjects, Chapters, Priorities & Exam Components).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const resetDraft = buildNotutorr10MonthDraft();
              const nextCfg = { ...config, notutorr10MonthDraft: resetDraft };
              setConfig(nextCfg);
              adminService.updateStudyPlan(nextCfg);
              setSaveStatus('✓ Reset Notutorr 10-Month Plan to default 300-day template!');
              setTimeout(() => setSaveStatus(null), 3500);
            }}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
          >
            Reset 10-Month Default
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Option 2 Card Description (Shown on Notutorr Plan Landing Page)
            </label>
            <input
              type="text"
              value={config.notutorr10MonthDescription || ''}
              onChange={(e) => setConfig({ ...config, notutorr10MonthDescription: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Notutorr 10-Month Plan PDF (Visible to All · Download Unlocked for Paid Users)
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Free users see the Download button with an Upgrade Plan prompt; Paid users download directly. Active file:{' '}
                  <span className="font-semibold text-slate-700">
                    {config.notutorr10MonthPdfName || 'Notutorr_10_Month_UPSC_Plan.pdf'}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={config.notutorr10MonthPdfUrl || '/Notutorr_10_Month_UPSC_Plan.pdf'}
                  download={config.notutorr10MonthPdfName || 'Notutorr_10_Month_UPSC_Plan.pdf'}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Preview / Download Current PDF
                </a>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                  <span>Upload / Replace PDF</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const dataUrl = ev.target?.result as string;
                        if (!dataUrl) return;
                        const nextCfg = {
                          ...config,
                          notutorr10MonthPdfUrl: dataUrl,
                          notutorr10MonthPdfName: file.name,
                        };
                        setConfig(nextCfg);
                        adminService.updateStudyPlan(nextCfg);
                        setSaveStatus(`✓ Uploaded "${file.name}" for Paid Users!`);
                        setTimeout(() => setSaveStatus(null), 3500);
                      };
                      reader.readAsDataURL(file);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextCfg = {
                      ...config,
                      notutorr10MonthPdfUrl: '/Notutorr_10_Month_UPSC_Plan.pdf',
                      notutorr10MonthPdfName: 'Notutorr_10_Month_UPSC_Plan.pdf',
                    };
                    setConfig(nextCfg);
                    adminService.updateStudyPlan(nextCfg);
                    setSaveStatus('✓ Reset to default Notutorr 10-Month Plan PDF.');
                    setTimeout(() => setSaveStatus(null), 3000);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Reset Default
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Schedule Daily Card Square Images (Ads / Motivation — shown on right side of each Day card)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 cursor-pointer">
                <span>+ Upload Square Ad / Motivation Image(s)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach((file) => {
                      if (!file.type.startsWith('image/')) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const dataUrl = ev.target?.result as string;
                        if (!dataUrl) return;
                        setConfig((prev) => {
                          const nextCfg = {
                            ...prev,
                            dailyCardImages: [...(prev.dailyCardImages || []), dataUrl],
                          };
                          adminService.updateStudyPlan(nextCfg);
                          return nextCfg;
                        });
                      };
                      reader.readAsDataURL(file);
                    });
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>
            {(config.dailyCardImages || []).length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {(config.dailyCardImages || []).map((img, idx) => (
                  <div key={idx} className="relative w-24 h-24 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                    <img src={img} alt={`Daily Card ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        const nextCfg = {
                          ...config,
                          dailyCardImages: (config.dailyCardImages || []).filter((_, i) => i !== idx),
                        };
                        setConfig(nextCfg);
                        adminService.updateStudyPlan(nextCfg);
                      }}
                      className="absolute top-1 right-1 px-1.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded shadow cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <CustomPlanWizard
            initialDraft={config.notutorr10MonthDraft}
            titlePrefix="Notutorr 10-Month Plan Builder"
            submitLabel="SAVE & PUBLISH 10-MONTH PLAN"
            hideCancel={true}
            onCancel={() => {}}
            onGenerateSchedule={(draft) => {
              const nextCfg = {
                ...config,
                notutorr10MonthDraft: draft,
              };
              setConfig(nextCfg);
              adminService.updateStudyPlan(nextCfg);
              setSaveStatus('✓ Notutorr 10-Month Plan saved and published live to all students!');
              setTimeout(() => setSaveStatus(null), 3500);
            }}
          />
        </div>
      </div>
      )}
      </>
      )}
    </div>
  );
};
