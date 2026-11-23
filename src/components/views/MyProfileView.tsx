import React, { useState } from 'react';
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
} from 'lucide-react';
import { AspirantProfile } from '../../types';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface MyProfileViewProps {
  profile: AspirantProfile;
  onUpdateProfile: (updated: Partial<AspirantProfile>) => void;
  onOpenUpgradePlan?: () => void;
}

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onOpenUpgradePlan,
}) => {
  // Active Tab
  const [activeTab, setActiveTab] = useState<'credentials' | 'plan' | 'analytics' | 'vault'>('credentials');

  // Form States
  const [name, setName] = useState(profile.name || 'Shivakumar Kandragula');
  const [email, setEmail] = useState(profile.email || 'shivakumar.kandragula@gmail.com');
  const [phone, setPhone] = useState(profile.phone || '+91 98765 43210');
  const [examTarget, setExamTarget] = useState(profile.examTarget || 'UPSC CSE 2027');
  const [optionalSubject, setOptionalSubject] = useState(profile.optionalSubject || 'Geography Optional');
  const [attemptTarget, setAttemptTarget] = useState(profile.attemptTarget || '1st Attempt');
  const [medium, setMedium] = useState(profile.medium || 'English');
  const [category, setCategory] = useState(profile.category || 'General');
  const [state, setState] = useState(profile.state || 'Telangana');
  const [mentorName, setMentorName] = useState(profile.mentorName || 'Dr. Rajeshwar Sharma (Retd. IAS)');

  const [savedToast, setSavedToast] = useState(false);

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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      email,
      phone,
      examTarget,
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

  const planTiers = [
    {
      tier: 'Free' as const,
      price: '₹0',
      period: 'Forever',
      desc: 'Daily study plan, habits, skills, daily journal, current affairs & PYQs.',
      perks: [
        'Download & install desktop software',
        'Daily Study Plan & Timetable Scheduler',
        'Habits Tracker & Skills Matrix',
        'Private Daily Journal & Pomodoro Focus Timer',
        'Daily Current Affairs with Word & PDF Dossiers',
        '10-Year Prelims & Mains PYQ Archive (2017–2026)',
      ],
      badgeColor: 'border-slate-200 text-slate-700 bg-slate-50',
    },
    {
      tier: 'Basic' as const,
      price: '₹99',
      period: 'per month',
      desc: 'All Free features + Notebook organizer and 24/7 AI Professor.',
      perks: [
        'Everything included in Free Plan',
        'Smart Notebook: Notion-style block editor & binders',
        '24/7 AI Professor: Instant UPSC syllabus mentor',
        'Model answer critique & topic concept clarity',
        'Personal preparation dossier & flashcard binders',
      ],
      badgeColor: 'border-blue-200 text-blue-700 bg-blue-50',
    },
    {
      tier: 'Pro' as const,
      price: '₹249',
      period: 'per month',
      popular: true,
      desc: 'Free & Basic + Learning Space study notes, revision notes, MCQs & Test Series.',
      perks: [
        'Everything in Free & Basic Plans',
        'Learning Space Core Study Notes across 19 subjects',
        'Quick Revision Notes & Mindmaps',
        'Topic-wise PYQs & Chapter MCQ Question Banks',
        'Prelims 120-min Simulator with UPSC negative marking',
        'Mains 3-hr Simulator with 20-min Answer Sheet Upload',
        '6-Parameter AI Paper Valuation & Report Card',
      ],
      badgeColor: 'border-purple-200 text-purple-700 bg-purple-50',
    },
    {
      tier: 'Premium' as const,
      price: '₹499',
      period: 'per month',
      desc: 'Unrestricted all-access: Full course lecture videos + Officers Space community.',
      perks: [
        'Everything in Pro Plan (Unrestricted all-access pass)',
        'Full Course Lecture Video Classes across all 19 subjects',
        'Officers Space: India’s premier civil service aspirant community',
        'Exclusive Live Debate Rooms with real-time participation',
        'Community Peer Star Rewards & Officer Charter Standing',
        'Priority Academic Grievance Redressal & Help Desk',
      ],
      badgeColor: 'border-amber-300 text-amber-800 bg-amber-50',
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-6 animate-in fade-in duration-200 select-none pb-12">
      {/* 1. TOP ASPIRANT MASTER CARD */}
      <div className="p-6 bg-gradient-to-r from-slate-100/90 via-white to-blue-50/50 rounded-3xl border-2 border-white shadow-[0_10px_25px_-4px_rgba(100,116,139,0.12),inset_0_2px_4px_rgba(255,255,255,0.95)] flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Avatar + Identity */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <div className="relative group">
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover ring-4 ring-white shadow-md border border-slate-200"
            />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white shadow-xs" title="Verified Candidate">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                {profile.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-2xs">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Verified Candidate #{profile.aspirantId}
              </span>
            </div>

            <p className="text-xs text-slate-500 font-medium flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {profile.email}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {profile.phone || '+91 98765 43210'}
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {profile.examTarget}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                {profile.optionalSubject}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                {profile.attemptTarget}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Active Subscription Card & Instant Switcher */}
        <div className="w-full md:w-auto p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center md:items-end gap-3 min-w-[260px]">
          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            <div className="text-left md:text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Current Plan Tier
              </span>
              <span className="text-xs text-slate-500">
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
              className="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upgrade / Change Plan</span>
            </button>
          </div>

          {/* Quick Demo Switcher Buttons */}
          <div className="flex items-center justify-between w-full pt-2 border-t border-slate-100 text-[10px]">
            <span className="text-slate-400 font-semibold">Test Tier:</span>
            <div className="flex items-center gap-1">
              {(['Free', 'Basic', 'Pro', 'Premium'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleQuickSwitchPlan(t)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    currentPlan === t
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2 border border-emerald-200 animate-in fade-in duration-150 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile & plan settings updated successfully! Header and sidebar badges are synced.</span>
        </div>
      )}

      {/* 2. TAB NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('credentials')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'credentials'
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 -mb-1 border-b-white z-10'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
          }`}
        >
          <User className="w-4 h-4" />
          <span>UPSC Credentials & DAF</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('plan')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'plan'
              ? 'bg-white text-blue-600 shadow-sm border border-slate-200/80 -mb-1 border-b-white z-10'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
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

      {/* 3. TAB 1: UPSC CREDENTIALS FORM */}
      {activeTab === 'credentials' && (
        <form onSubmit={handleSave} className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-150">
          <div>
            <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Civil Services Examination (CSE) Credentials</span>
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

            {/* Target Exam Year */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Target UPSC CSE Examination Year
              </label>
              <select
                value={examTarget}
                onChange={(e) => setExamTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                <option value="UPSC CSE 2026">UPSC CSE 2026 (May 2026)</option>
                <option value="UPSC CSE 2027">UPSC CSE 2027 (Target Year)</option>
                <option value="UPSC CSE 2028">UPSC CSE 2028 (Foundation)</option>
              </select>
            </div>

            {/* Optional Subject */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Optional Subject (Paper 1 & Paper 2)
              </label>
              <select
                value={optionalSubject}
                onChange={(e) => setOptionalSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 font-medium text-slate-800"
              >
                {upscOptionals.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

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

          {/* Service Preference Priority Bar */}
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

          <div className="pt-3 border-t border-slate-100 flex justify-end">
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
                      <h4 className="text-base font-black text-slate-800">{p.tier}</h4>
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
            <h4 className="text-sm font-black text-slate-800">
              Preparation Pacing & Readiness Index
            </h4>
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