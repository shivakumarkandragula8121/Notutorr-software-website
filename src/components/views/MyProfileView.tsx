import React, { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Award,
  BookOpen,
  Calendar,
  Save,
  Check,
  ShieldCheck,
  Sparkles,
  Zap,
  Flame,
  Clock,
  CheckCircle2,
  Lock,
  FileText,
  Building2,
  Compass,
  GraduationCap,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Camera,
  Upload,
  Eye,
  EyeOff,
  KeyRound,
  Target,
  AlertCircle,
} from 'lucide-react';
import { AspirantProfile } from '../../types';
import { getAvailablePlans, refreshPlansFromServer, PlanDetails } from '../../services/subscriptionService';
import { studentAuthService } from '../../services/studentAuthService';
import { useExam } from '../../context/ExamContext';
import { ExamId, examIdToShortCode } from '../../types/examination';
import { toExamWorkspaceMeta } from '../../services/examCatalogService';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface MyProfileViewProps {
  profile: AspirantProfile;
  onUpdateProfile: (updated: Partial<AspirantProfile>) => void;
  onOpenUpgradePlan?: () => void;
  onOpenPerformance?: () => void;
}

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onOpenUpgradePlan,
  onOpenPerformance,
}) => {
  const { activeExam, activeMeta, availableExams, switchExam } = useExam();
  // Active Tab
  const [activeTab, setActiveTab] = useState<'credentials' | 'plan' | 'analytics' | 'vault'>('credentials');
  const [pendingExamConfirm, setPendingExamConfirm] = useState<ExamId | null>(null);
  const [changingExam, setChangingExam] = useState(false);
  const [examChangeMsg, setExamChangeMsg] = useState<string | null>(null);

  const normalizeOptional = (raw?: string): string => {
    const v = String(raw || '').trim();
    if (!v) return 'Geography Optional';
    if (v.toUpperCase() === 'PSIR') return 'Political Science & IR (PSIR)';
    if (v.toLowerCase() === 'geography') return 'Geography Optional';
    if (v.toLowerCase() === 'sociology') return 'Sociology Optional';
    if (v.toLowerCase() === 'history') return 'History Optional';
    if (v.toLowerCase() === 'anthropology') return 'Anthropology Optional';
    return v;
  };

  // Form States
  const [name, setName] = useState(profile.name || 'Shivakumar Kandragula');
  const [email, setEmail] = useState(profile.email || 'shivakumar.kandragula@gmail.com');
  const [phone, setPhone] = useState(profile.phone || '+91 98765 43210');
  const [examTarget, setExamTarget] = useState(profile.examTarget || 'UPSC CSE 2027');
  const [targetExam, setTargetExam] = useState(profile.targetExam || 'UPSC');
  const [optionalSubject, setOptionalSubject] = useState(normalizeOptional(profile.optionalSubject));
  const [attemptTarget, setAttemptTarget] = useState(profile.attemptTarget || '1st Attempt');
  const [medium, setMedium] = useState(profile.medium || 'English');
  const [category, setCategory] = useState(profile.category || 'General');
  const [state, setState] = useState(profile.state || 'Telangana');
  const [mentorName, setMentorName] = useState(profile.mentorName || 'Dr. Rajeshwar Sharma (Retd. IAS)');

  React.useEffect(() => {
    setName(profile.name || '');
    setEmail(profile.email || '');
    setPhone(profile.phone || '');
    setExamTarget(profile.examTarget || 'UPSC CSE 2027');
    setTargetExam(profile.targetExam || 'UPSC');
    setOptionalSubject(normalizeOptional(profile.optionalSubject));
    setAttemptTarget(profile.attemptTarget || '1st Attempt');
    setMedium(profile.medium || 'English');
    setCategory(profile.category || 'General');
    setState(profile.state || 'Telangana');
    setMentorName(profile.mentorName || 'Notutorr AI & Mentorship');
  }, [
    profile.name,
    profile.email,
    profile.phone,
    profile.examTarget,
    profile.targetExam,
    profile.optionalSubject,
    profile.attemptTarget,
    profile.medium,
    profile.category,
    profile.state,
    profile.mentorName,
  ]);

  const [savedToast, setSavedToast] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [pwdUpdating, setPwdUpdating] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setAvatarError(false);
  }, [profile.avatarUrl]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    setIsUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setAvatarError(false);
          onUpdateProfile({ avatarUrl: dataUrl });
          setSavedToast(true);
          setTimeout(() => setSavedToast(false), 2500);
        }
        setIsUploadingAvatar(false);
      };
      img.onerror = () => {
        setIsUploadingAvatar(false);
      };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => setIsUploadingAvatar(false);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Normalize Plan
  const getDisplayPlan = (planName?: string) => {
    if (!planName) return 'Free';
    const lower = planName.toLowerCase();
    if (lower.includes('premium')) return 'Premium';
    if (lower.includes('pro')) return 'Pro';
    if (lower.includes('basic')) return 'Basic';
    if (lower.includes('free')) return 'Free';
    return planName.replace(/ Plan/i, '');
  };

  const currentPlan = getDisplayPlan(profile.planName);

  const getPlanBadgeClass = (plan: string) => {
    switch (plan) {
      case 'Premium':
        return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-400/50';
      case 'Pro':
        return 'bg-purple-100 text-purple-700 border border-purple-200/80';
      case 'Basic':
        return 'bg-blue-100 text-blue-700 border border-blue-200/80';
      case 'Free':
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const handleConfirmExamChange = async () => {
    if (!pendingExamConfirm) return;
    setChangingExam(true);
    try {
      const shortCode = examIdToShortCode(pendingExamConfirm);
      const updated = await studentAuthService.updateExamPreference(pendingExamConfirm);
      switchExam(pendingExamConfirm);
      setTargetExam(shortCode);
      if (updated) {
        onUpdateProfile(updated);
      } else {
        onUpdateProfile({
          targetExam: shortCode,
          needsExamSelection: false,
          examPreferences: {
            activeExam: pendingExamConfirm,
            prepMode: 'single',
            enrolledExams: [pendingExamConfirm],
          },
        });
      }
      setPendingExamConfirm(null);
      setExamChangeMsg(`Examination preference updated to ${shortCode}. All learning modules have been aligned while preserving your personal notes & historical records.`);
      setTimeout(() => setExamChangeMsg(null), 5000);
    } catch {
      // ignore
    } finally {
      setChangingExam(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      email,
      phone,
      examTarget,
      targetExam,
      optionalSubject,
      attemptTarget,
      medium,
      category,
      state,
      mentorName,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);
    if (newPasswordInput.length < 6) {
      setPwdError('New password must be at least 6 characters.');
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      setPwdError('New password and Confirm Password do not match.');
      return;
    }
    setPwdUpdating(true);
    try {
      await studentAuthService.changePassword({
        currentPassword: currentPasswordInput || undefined,
        newPassword: newPasswordInput,
      });
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      setPwdSuccess('Your password has been updated securely.');
      onUpdateProfile({ mustChangePassword: false });
    } catch (err: any) {
      setPwdError(err?.message || 'Unable to update password.');
    } finally {
      setPwdUpdating(false);
    }
  };

  const handleQuickSwitchPlan = (tier: 'Free' | 'Basic' | 'Pro' | 'Premium') => {
    onUpdateProfile({ planName: tier });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  // Popular UPSC Optional Subjects
  const upscOptionals = [
    'Geography Optional',
    'Political Science & IR (PSIR)',
    'Sociology Optional',
    'History Optional',
    'Anthropology Optional',
    'Public Administration',
    'Philosophy Optional',
    'Economics Optional',
    'Law Optional',
    'Commerce & Accountancy',
    'Psychology Optional',
    'Mathematics Optional',
    'Agriculture Optional',
    'Kannada Literature',
    'Hindi Literature',
    'Telugu Literature',
  ];

  const optionalChoices = upscOptionals.includes(optionalSubject)
    ? upscOptionals
    : [optionalSubject, ...upscOptionals];

  const [livePlans, setLivePlans] = useState<PlanDetails[]>(() => getAvailablePlans());

  useEffect(() => {
    refreshPlansFromServer().then(setLivePlans).catch(() => {});
    const onUpdated = () => setLivePlans(getAvailablePlans());
    window.addEventListener('notutorr:admin_updated', onUpdated);
    return () => window.removeEventListener('notutorr:admin_updated', onUpdated);
  }, []);

  const badgeStyleByTier: Record<'Free' | 'Basic' | 'Pro' | 'Premium', string> = {
    Free: 'border-slate-200 text-slate-700 bg-slate-50',
    Basic: 'border-blue-200 text-blue-700 bg-blue-50',
    Pro: 'border-purple-200 text-purple-700 bg-purple-50',
    Premium: 'border-amber-300 text-amber-800 bg-amber-50',
  };

  const planTiers = livePlans.map((plan) => ({
    tier: plan.tier,
    name: plan.name,
    price: plan.price === 0 ? '₹0' : `₹${plan.price}`,
    period: plan.price === 0 ? 'Forever' : 'per month',
    popular: Boolean(plan.recommended),
    desc: plan.tagline || plan.description,
    perks: plan.features,
    badgeColor: badgeStyleByTier[plan.tier] || badgeStyleByTier.Free,
  }));

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-200 select-none pb-12">
      {/* 1. TOP ASPIRANT MASTER CARD */}
      <div className="p-6 bg-[#141B26] rounded-[16px] border border-[#293A52] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Avatar + Identity */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <div className="flex flex-col items-center gap-2">
            <div
              className="relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload profile picture"
            >
              {profile.avatarUrl && !avatarError ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  onError={() => setAvatarError(true)}
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover ring-4 ring-[#293A52] shadow-md border border-[#293A52]"
                />
              ) : (
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-[#1677F8] to-[#008C95] text-white font-black text-2xl flex items-center justify-center ring-4 ring-[#293A52] shadow-md border border-[#293A52]">
                  {(profile.name || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-[#141B26] shadow-xs" title="Verified Candidate">
                <ShieldCheck className="w-3.5 h-3.5" />
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#172235] hover:bg-[#1E2D45] text-[#3294FF] hover:text-white border border-[#293A52] text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3 h-3" />
              <span>{isUploadingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#F4F7FC] tracking-tight">
                {profile.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 flex items-center gap-1 shadow-xs">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Verified Candidate #{profile.registrationCode || profile.aspirantId}
              </span>
            </div>

            <p className="text-xs text-[#A6B1C2] font-medium flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#778397]" />
                {profile.email}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#778397]" />
                {profile.phone || '+91 98765 43210'}
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#172235] text-[#3294FF] border border-[#293A52]">
                {activeMeta.headerBadge}
              </span>
              {activeExam === 'UPSC_CSE' && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#172235] text-purple-400 border border-[#293A52]">
                {profile.optionalSubject}
              </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#172235] text-[#A6B1C2] border border-[#293A52]">
                {profile.attemptTarget}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Active Subscription Card & Instant Switcher */}
        <div className="w-full md:w-auto p-4 rounded-[14px] bg-[#172235] border border-[#293A52] shadow-sm flex flex-col items-center md:items-end gap-3 min-w-[260px]">
          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            <div className="text-left md:text-right">
              <span className="text-[10px] uppercase font-bold text-[#778397] tracking-wider block">
                Current Plan Tier
              </span>
              <span className="text-xs text-[#A6B1C2]">
                {currentPlan === 'Free' ? 'Free Starter Tier' : `${currentPlan} Membership`}
              </span>
            </div>

            {/* Plan Badge */}
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${getPlanBadgeClass(
                currentPlan
              )}`}
            >
              {currentPlan}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={onOpenUpgradePlan}
              className="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-[#1677F8] to-[#3294FF] hover:from-[#1677F8]/90 hover:to-[#3294FF]/90 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upgrade / Change Plan</span>
            </button>
          </div>

          {/* Quick Demo Switcher Buttons */}
          <div className="flex items-center justify-between w-full pt-2 border-t border-[#293A52] text-[10px]">
            <span className="text-[#778397] font-semibold">Test Tier:</span>
            <div className="flex items-center gap-1">
              {(['Free', 'Basic', 'Pro', 'Premium'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleQuickSwitchPlan(t)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    currentPlan === t
                      ? 'bg-[#1677F8] text-white shadow-xs'
                      : 'bg-[#101319] text-[#A6B1C2] hover:bg-[#1B293D] border border-[#293A52]'
                  }`}
                  title={`Switch active plan to ${t}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {savedToast && (
        <div className="p-3 bg-emerald-950/40 text-emerald-300 text-xs font-bold rounded-[12px] flex items-center gap-2 border border-emerald-800/40 animate-in fade-in duration-150 shadow-xs">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Profile & plan settings updated successfully! Header and sidebar badges are synced.</span>
        </div>
      )}

      {/* 2. TAB NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-[#293A52] pb-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('credentials')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'credentials'
              ? 'bg-[#1677F8] text-white shadow-sm'
              : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235]'
          }`}
        >
          <User className="w-4 h-4" />
          <span>{activeExam === 'UPSC_CSE' ? 'UPSC Credentials & DAF' : `${activeMeta.shortLabel} Profile & Preferences`}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('plan')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'plan'
              ? 'bg-[#1677F8] text-white shadow-sm'
              : 'text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>My Plan & Subscription</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[9px] uppercase font-black ${getPlanBadgeClass(currentPlan)}`}>
            {currentPlan}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 -mb-1 border-b-white z-10'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
          }`}
        >
          <Clock className="w-4 h-4 text-purple-500" />
          <span>Academic Analytics</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vault')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'vault'
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 -mb-1 border-b-white z-10'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
          }`}
        >
          <Lock className="w-4 h-4 text-emerald-500" />
          <span>Document Vault</span>
        </button>
      </div>

      {/* 3. TAB 1: EXAMINATION PREFERENCES + CREDENTIALS FORM */}
      {activeTab === 'credentials' && (
        <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
                <Target className="w-4 h-4 text-[#008C95]" />
                <span>Examination Preferences</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                One active examination per account. Switching re-aligns Learning Space, Study Plan, Current Affairs, and Practice modules while preserving personal notes and past history.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!availableExams.some((e) => e.id === activeExam) && (
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                  Paused for New Enrollment
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full bg-teal-50 text-[#008C95] border border-teal-200 text-[11px] font-bold">
                Active: {activeMeta.code || examIdToShortCode(activeExam)}
              </span>
            </div>
          </div>

          {examChangeMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{examChangeMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {availableExams.map((exam) => {
              const meta = toExamWorkspaceMeta(exam);
              const isSelected = activeExam === exam.id;
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => {
                    if (!isSelected) setPendingExamConfirm(exam.id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-blue-50/90 border-blue-500 shadow-xs'
                      : 'bg-slate-50/80 border-slate-200 hover:border-blue-300 hover:bg-blue-50/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-slate-900">{meta.code}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-600'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Switch'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-700">{exam.name}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">{exam.description}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {pendingExamConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Switch Examination to {examIdToShortCode(pendingExamConfirm)}?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changing your examination preference affects your active Study Plan, Learning Space subjects, Current Affairs, and Practice Analytics views. Your existing personal notes, completed progress records, and subscription will be preserved.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={changingExam}
                onClick={() => setPendingExamConfirm(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={changingExam}
                onClick={handleConfirmExamChange}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {changingExam ? 'Switching...' : `Confirm Switch to ${examIdToShortCode(pendingExamConfirm)}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'credentials' && (
        <form onSubmit={handleSave} className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-150">
          <div>
            <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>
                {activeExam === 'UPSC_CSE'
                  ? 'Civil Services Examination (CSE) Credentials'
                  : `${activeMeta.name} Aspirant Credentials`}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              These details configure your syllabus roadmap, question papers, and mentor allocation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            {/* Legal Name */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Full Legal Name (as per 10th Certificate)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Registered Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
                required
              />
            </div>

            {/* Mobile Phone */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Mobile Number (SMS / OTP Verified)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              />
            </div>

            {/* Target Exam (read-only indicator — change via Examination Preferences above) */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Active Examination Track
              </label>
              <input
                type="text"
                readOnly
                value={examIdToShortCode(activeExam)}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700 cursor-not-allowed"
              />
            </div>

            {/* Target Exam Year */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Target {examIdToShortCode(activeExam)} Examination Year
              </label>
              <select
                value={examTarget}
                onChange={(e) => setExamTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                {activeExam === 'UPSC_CSE' ? (
                  <>
                    <option value="UPSC CSE 2026">UPSC CSE 2026 (May 2026)</option>
                    <option value="UPSC CSE 2027">UPSC CSE 2027 (Target Year)</option>
                    <option value="UPSC CSE 2028">UPSC CSE 2028 (Foundation)</option>
                  </>
                ) : (
                  <>
                    <option value={`${examIdToShortCode(activeExam)} Group I (2026)`}>{examIdToShortCode(activeExam)} 2026</option>
                    <option value={`${examIdToShortCode(activeExam)} Group I (2027)`}>{examIdToShortCode(activeExam)} 2027 (Target Year)</option>
                    <option value={`${examIdToShortCode(activeExam)} Group I (2028)`}>{examIdToShortCode(activeExam)} 2028 (Foundation)</option>
                  </>
                )}
              </select>
            </div>

            {/* Optional Subject (UPSC Only) */}
            {activeExam === 'UPSC_CSE' && (
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Optional Subject (Paper 1 &amp; Paper 2)
              </label>
              <select
                value={optionalSubject}
                onChange={(e) => setOptionalSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                {optionalChoices.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            )}

            {/* Attempt Status */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Attempt Category
              </label>
              <select
                value={attemptTarget}
                onChange={(e) => setAttemptTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                <option value="1st Attempt">1st Attempt (Fresh Aspirant)</option>
                <option value="2nd Attempt">2nd Attempt</option>
                <option value="3rd Attempt">3rd Attempt</option>
                <option value="4th+ Attempt">4th+ Attempt (Veteran)</option>
              </select>
            </div>

            {/* Examination Medium */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Medium of Examination
              </label>
              <select
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                <option value="English">English Medium</option>
                <option value="Hindi">Hindi Medium</option>
                <option value="Telugu">Telugu Medium</option>
                <option value="Tamil">Tamil Medium</option>
                <option value="Marathi">Marathi Medium</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Reservation Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                <option value="General">General / Unreserved</option>
                <option value="EWS">Economically Weaker Section (EWS)</option>
                <option value="OBC">Other Backward Class (OBC-NCL)</option>
                <option value="SC">Scheduled Caste (SC)</option>
                <option value="ST">Scheduled Tribe (ST)</option>
              </select>
            </div>

            {/* State of Domicile */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Home State / Cadre Preference
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              />
            </div>
          </div>

          {/* Service Preference Priority Bar (UPSC Only) */}
          {activeExam === 'UPSC_CSE' && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-700 block mb-2">
              Service Preference Priority (DAF Cadre Order):
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-blue-700 shadow-2xs">
                1. Indian Administrative Service (IAS)
              </span>
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-indigo-700 shadow-2xs">
                2. Indian Foreign Service (IFS)
              </span>
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-emerald-700 shadow-2xs">
                3. Indian Police Service (IPS)
              </span>
              <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-600 shadow-2xs">
                4. Indian Revenue Service (IRS - IT)
              </span>
            </div>
          </div>
          )}

          {/* Strategy Mentor Allocation */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider block">
                Assigned Officer Strategy Mentor
              </span>
              <span className="text-sm font-bold text-slate-800">
                {mentorName}
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                Retd. IAS Officer · Weekly answer strategy and guidance.
              </p>
            </div>
            <button
              type="button"
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-800 text-xs font-bold shadow-2xs hover:bg-amber-100/50 transition-all cursor-pointer"
            >
              Request Mentor Session
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
            {savedToast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <Check className="w-4 h-4" />
                Profile details saved!
              </span>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Credentials</span>
            </button>
          </div>
        </form>
      )}

      {/* Account Security & Password Update inside Profile */}
      {activeTab === 'credentials' && (
        <form
          onSubmit={handlePasswordUpdate}
          className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4 animate-in fade-in duration-150"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-800">Account Security & Password</h2>
                <p className="text-xs text-slate-500">
                  Update your login password anytime to keep your Notutorr Study Space secure.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPwdFields((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              {showPwdFields ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPwdFields ? 'Hide Passwords' : 'Show Passwords'}</span>
            </button>
          </div>

          {pwdError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pwdError}</span>
            </div>
          )}

          {pwdSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pwdSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Current Password {profile.mustChangePassword ? '(Optional after recovery)' : ''}
              </label>
              <input
                type={showPwdFields ? 'text' : 'password'}
                value={currentPasswordInput}
                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                New Password (min 6 chars)
              </label>
              <input
                type={showPwdFields ? 'text' : 'password'}
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Enter new password"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Confirm New Password
              </label>
              <input
                type={showPwdFields ? 'text' : 'password'}
                value={confirmNewPasswordInput}
                onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={pwdUpdating}
              className="px-5 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{pwdUpdating ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 4. TAB 2: MY PLAN & SUBSCRIPTION TIERS */}
      {activeTab === 'plan' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-slate-800">
                  Your Current Membership:
                </span>
                <span className={`px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${getPlanBadgeClass(currentPlan)}`}>
                  {currentPlan}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {currentPlan === 'Free'
                  ? 'You are on the Free Starter plan. Upgrade to unlock the 3-hour Mains Simulator & AI Paper Valuation.'
                  : `You are enjoying full access to all features in the ${currentPlan} Plan.`}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenUpgradePlan}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer shrink-0 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Open Upgrade Dialog</span>
            </button>
          </div>

          {/* All 4 Plans Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {planTiers.map((p) => {
              const isCurrent = currentPlan.toLowerCase() === p.tier.toLowerCase();
              return (
                <div
                  key={p.tier}
                  className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-blue-50/30 border-blue-500 ring-2 ring-blue-100 shadow-md relative'
                      : p.popular
                      ? 'bg-white border-purple-300 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-3 right-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-2xs">
                        Active Plan
                      </span>
                    </div>
                  )}

                  {!isCurrent && p.popular && (
                    <div className="absolute -top-3 right-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase tracking-wider shadow-2xs">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="text-base font-black text-slate-800">{p.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.badgeColor}`}>
                        {p.tier}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 min-h-[32px] leading-relaxed">
                      {p.desc}
                    </p>

                    <div className="my-4 flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900">{p.price}</span>
                      <span className="text-xs text-slate-500 font-medium">/{p.period}</span>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        Included Features:
                      </span>
                      {p.perks.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span className="leading-tight">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => handleQuickSwitchPlan(p.tier)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                        isCurrent
                          ? 'bg-slate-100 text-slate-400 cursor-default'
                          : p.popular
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {isCurrent ? 'Current Plan' : `Choose ${p.tier}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. TAB 3: ACADEMIC ANALYTICS & PREP METRICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Streak */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 shadow-inner">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Study Streak
                </span>
                <span className="text-xl font-black text-slate-800">
                  {profile.currentStreakDays} Days
                </span>
                <span className="text-[10px] text-emerald-600 font-bold block">
                  Active Daily Habit
                </span>
              </div>
            </div>

            {/* Total Hours */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-inner">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Total Logged Hours
                </span>
                <span className="text-xl font-black text-slate-800">
                  {profile.totalHoursLogged || 342} hrs
                </span>
                <span className="text-[10px] text-blue-600 font-bold block">
                  Syllabus Focused
                </span>
              </div>
            </div>

            {/* Mock Tests Completed */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 shadow-inner">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Prelims Mocks
                </span>
                <span className="text-xl font-black text-slate-800">
                  {profile.mockTestsCompleted || 14} Tests
                </span>
                <span className="text-[10px] text-purple-600 font-bold block">
                  Avg. Score: 108.5
                </span>
              </div>
            </div>

            {/* Mains Evaluated */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-inner">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Mains Evaluated
                </span>
                <span className="text-xl font-black text-slate-800">
                  {profile.mainsEvaluated || 8} Papers
                </span>
                <span className="text-[10px] text-emerald-600 font-bold block">
                  Avg. Score: 134/250
                </span>
              </div>
            </div>
          </div>

          {/* Performance Overview Banner */}
          <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black text-slate-800">
                Preparation Pacing & Readiness Index
              </h4>
              {onOpenPerformance && (
                <button
                  type="button"
                  onClick={onOpenPerformance}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Open Full Aspirants Performance</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>General Studies (GS 1-4) Syllabus Coverage</span>
                <span>64% Completed</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full" style={{ width: '64%' }} />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Optional Subject (Geography Paper 1 & 2) Coverage</span>
                <span>52% Completed</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: '52%' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB 4: DOCUMENT VAULT & IDENTITY LOCKER */}
      {activeTab === 'vault' && (
        <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4 animate-in fade-in duration-150">
          <div>
            <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>Aspirant Document Vault & Verification Records</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Securely synchronized for UPSC examination application and mentor validation.
            </p>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {/* ID Item 1 */}
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  ID
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Government Photo ID (Aadhaar / Voter ID)</span>
                  <span className="text-[11px] text-slate-400">UIDAI Verified · Linked with Candidate ID</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Verified
              </span>
            </div>

            {/* ID Item 2 */}
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  DEG
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">Graduation Degree Certificate</span>
                  <span className="text-[11px] text-slate-400">Bachelor of Engineering / Science / Arts Record</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Verified
              </span>
            </div>

            {/* ID Item 3 */}
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  DAF
                </div>
                <div>
                  <span className="font-bold text-slate-800 block">UPSC CSE Detailed Application Form (DAF) Checklist</span>
                  <span className="text-[11px] text-slate-400">Hobbies, Achievements, and Service Allocation Pre-drafted</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                Draft Ready
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 7. PINNED NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · Verified Aspirant Credentials & Profile Management"
      />
    </div>
  );
};