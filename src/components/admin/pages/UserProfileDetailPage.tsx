import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  User,
  GraduationCap,
  Briefcase,
  CreditCard,
  Activity,
  Monitor,
  MessageSquare,
  Award,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Save,
  Plus,
} from 'lucide-react';
import type { PlanTier, UserDossier } from '../../../types/userManagement';
import { userManagementService } from '../../../services/userManagementService';
import { DeleteConfirmModal } from '../../views/skills/DeleteConfirmModal';
import { ADMIN_SAVE_STATE_EVENT } from '../../../services/adminService';

interface UserProfileDetailPageProps {
  userId: string;
  onBack: () => void;
  onUserUpdated: () => void;
}

type ProfileTab =
  | 'personal'
  | 'upsc'
  | 'education'
  | 'professional'
  | 'subscription'
  | 'activity'
  | 'devices'
  | 'notes';

export const UserProfileDetailPage: React.FC<UserProfileDetailPageProps> = ({
  userId,
  onBack,
  onUserUpdated,
}) => {
  const [loading, setLoading] = useState(true);
  const [dossier, setDossier] = useState<UserDossier | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const [toast, setToast] = useState<string | null>(null);

  // Editable states
  const [profileForm, setProfileForm] = useState<UserDossier['profile'] | null>(null);
  const [examForm, setExamForm] = useState<UserDossier['examProfile'] | null>(null);
  const [eduForm, setEduForm] = useState<UserDossier['education'] | null>(null);
  const [proForm, setProForm] = useState<UserDossier['professional'] | null>(null);

  // Subscription change form
  const [nextPlan, setNextPlan] = useState<PlanTier>('Free');
  const [extendDays, setExtendDays] = useState<number>(30);
  const [subNotes, setSubNotes] = useState('');

  // Admin note form
  const [noteType, setNoteType] = useState<'remark' | 'support' | 'complaint'>('remark');
  const [noteContent, setNoteContent] = useState('');

  // Status confirmation
  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2500);
  };

  const loadDossier = async () => {
    setLoading(true);
    try {
      const data = await userManagementService.getUserDossier(userId);
      setDossier(data);
      setProfileForm(data.profile);
      setExamForm(data.examProfile);
      setEduForm(data.education);
      setProForm(data.professional);
      setNextPlan(data.subscription.planTier);
    } catch (err: any) {
      showToast(err?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDossier();
  }, [userId]);

  if (loading || !dossier || !profileForm || !examForm || !eduForm || !proForm) {
    return (
      <div className="flex items-center justify-center py-20 text-[#A6B1C2] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#3294FF]" />
        <span className="text-xs font-semibold">Loading user profile...</span>
      </div>
    );
  }

  const calcAge = (dob: string) => {
    if (!dob) return '—';
    const d = new Date(dob);
    return `${Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} yrs`;
  };

  const emitGlobalSave = (state: 'saving' | 'saved' | 'error', message: string) => {
    window.dispatchEvent(new CustomEvent(ADMIN_SAVE_STATE_EVENT, { detail: { state, message } }));
  };

  const handleSaveSection = async (
    section: 'profile' | 'examProfile' | 'education' | 'professional'
  ) => {
    emitGlobalSave('saving', 'Saving user profile changes...');
    try {
      const payload =
        section === 'profile'
          ? { profile: profileForm }
          : section === 'examProfile'
          ? { examProfile: examForm }
          : section === 'education'
          ? { education: eduForm }
          : { professional: proForm };
      await userManagementService.updateUserDetails(userId, payload);
      await loadDossier();
      onUserUpdated();
      showToast('Profile saved to server ✓');
      emitGlobalSave('saved', 'User profile saved to server');
    } catch (err: any) {
      emitGlobalSave('error', err?.message || 'Failed to save user profile');
    }
  };

  const handleChangePlan = async (extendOnly = false) => {
    emitGlobalSave('saving', 'Updating user subscription...');
    try {
      await userManagementService.updateSubscription(userId, {
        planTier: extendOnly ? dossier.subscription.planTier : nextPlan,
        extendDays: extendOnly ? extendDays : undefined,
        notes: subNotes || undefined,
      });
      setSubNotes('');
      await loadDossier();
      onUserUpdated();
      const msg = extendOnly ? `Extended by ${extendDays} days ✓` : 'Subscription plan saved to server ✓';
      showToast(msg);
      emitGlobalSave('saved', msg);
    } catch (err: any) {
      emitGlobalSave('error', err?.message || 'Failed to update subscription');
    }
  };

  const handleToggleSuspend = async () => {
    emitGlobalSave('saving', 'Updating account status...');
    try {
      const nextStatus =
        dossier.profile.accountStatus === 'Suspended' ? 'Active' : 'Suspended';
      await userManagementService.updateAccountStatus(userId, nextStatus);
      setStatusConfirmOpen(false);
      await loadDossier();
      onUserUpdated();
      showToast(`Account status set to ${nextStatus} ✓`);
      emitGlobalSave('saved', `Account status saved (${nextStatus})`);
    } catch (err: any) {
      emitGlobalSave('error', err?.message || 'Failed to update status');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    emitGlobalSave('saving', 'Saving admin note...');
    try {
      await userManagementService.addAdminNote(userId, noteType, noteContent.trim());
      setNoteContent('');
      await loadDossier();
      showToast('Admin note saved ✓');
      emitGlobalSave('saved', 'Admin note saved to server');
    } catch (err: any) {
      emitGlobalSave('error', err?.message || 'Failed to save note');
    }
  };

  const tabs: Array<{ id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'upsc', label: 'UPSC Profile', icon: Award },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'professional', label: 'Professional', icon: Briefcase },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'activity', label: 'Learning Activity', icon: Activity },
    { id: 'devices', label: 'Account & Devices', icon: Monitor },
    { id: 'notes', label: 'Admin Notes & Audit', icon: MessageSquare },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top Header */}
      <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-[#101319] border border-[#293A52] hover:bg-[#172235] text-[#A6B1C2] hover:text-[#F4F7FC] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 rounded-xl bg-[#172235] border border-[#293A52] overflow-hidden flex items-center justify-center text-lg font-bold text-[#3294FF] shrink-0">
            {dossier.profile.avatarUrl ? (
              <img
                src={dossier.profile.avatarUrl}
                alt={dossier.profile.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              dossier.profile.fullName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-[#F4F7FC] truncate">
                {dossier.profile.fullName}
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#101319] border border-[#293A52] text-[#3294FF]">
                {dossier.profile.uniqueUserCode}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  dossier.profile.accountStatus === 'Active'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {dossier.profile.accountStatus}
              </span>
            </div>
            <p className="text-xs text-[#A6B1C2] truncate">
              {dossier.profile.email} · {dossier.subscription.planDisplayName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {dossier.profile.mobileNumber && (
            <a
              href={(() => {
                const digits = String(dossier.profile.mobileNumber || '').replace(/[^\d]/g, '');
                const norm = digits.length === 10 ? `91${digits}` : digits;
                const text = encodeURIComponent(
                  `Hello ${dossier.profile.fullName}! 🎓\n\nWelcome to *Notutorr Study Space*.\nYour Official Registration Code: *${dossier.profile.uniqueUserCode}*\nTarget: UPSC CSE ${dossier.examProfile.targetAttemptYear}\nOptional: ${dossier.examProfile.optionalSubject}\n\nOpen Study Space: https://www.notutorr.com/app\n\n— Team Notutorr (hello@notutorr.com)`
                );
                return `https://wa.me/${norm}?text=${text}`;
              })()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-400 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp User</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setStatusConfirmOpen(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
              dossier.profile.accountStatus === 'Suspended'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>
              {dossier.profile.accountStatus === 'Suspended'
                ? 'Reactivate Account'
                : 'Suspend Account'}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#293A52] pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              type="button"
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#141B26] text-[#3294FF] border-b-2 border-[#1677F8]'
                  : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'personal' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Mobile Number</label>
              <input
                type="text"
                value={profileForm.mobileNumber}
                onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Email Address</label>
              <input
                type="text"
                disabled
                value={profileForm.email}
                className="w-full h-9 px-3 rounded-xl bg-[#101319]/60 border border-[#293A52] text-[#778397]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">
                Date of Birth (Age: {calcAge(profileForm.dateOfBirth)})
              </label>
              <input
                type="date"
                value={profileForm.dateOfBirth}
                onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Gender</label>
              <input
                type="text"
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                placeholder="Optional"
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">City</label>
              <input
                type="text"
                value={profileForm.addressCity}
                onChange={(e) => setProfileForm({ ...profileForm, addressCity: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">State</label>
              <input
                type="text"
                value={profileForm.addressState}
                onChange={(e) => setProfileForm({ ...profileForm, addressState: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Pincode</label>
              <input
                type="text"
                value={profileForm.addressPincode}
                onChange={(e) => setProfileForm({ ...profileForm, addressPincode: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleSaveSection('profile')}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Personal Info</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'upsc' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Target Exam</label>
              <input
                type="text"
                value={examForm.targetExam}
                onChange={(e) => setExamForm({ ...examForm, targetExam: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Target Attempt Year</label>
              <input
                type="number"
                value={examForm.targetAttemptYear}
                onChange={(e) =>
                  setExamForm({ ...examForm, targetAttemptYear: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Optional Subject</label>
              <input
                type="text"
                value={examForm.optionalSubject}
                onChange={(e) => setExamForm({ ...examForm, optionalSubject: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Preferred Service</label>
              <input
                type="text"
                value={examForm.preferredService}
                onChange={(e) => setExamForm({ ...examForm, preferredService: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Preparation Stage</label>
              <input
                type="text"
                value={examForm.preparationStage}
                onChange={(e) => setExamForm({ ...examForm, preparationStage: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Prelims Attempts</label>
              <input
                type="number"
                value={examForm.totalPrelimsAttempts}
                onChange={(e) =>
                  setExamForm({ ...examForm, totalPrelimsAttempts: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Prelims Cleared</label>
              <input
                type="number"
                value={examForm.prelimsCleared}
                onChange={(e) =>
                  setExamForm({ ...examForm, prelimsCleared: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Mains Attempts</label>
              <input
                type="number"
                value={examForm.totalMainsAttempts}
                onChange={(e) =>
                  setExamForm({ ...examForm, totalMainsAttempts: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Interview Attempts</label>
              <input
                type="number"
                value={examForm.interviewAttempts}
                onChange={(e) =>
                  setExamForm({ ...examForm, interviewAttempts: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleSaveSection('examProfile')}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save UPSC Profile</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'education' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Highest Qualification</label>
              <input
                type="text"
                value={eduForm.highestQualification}
                onChange={(e) => setEduForm({ ...eduForm, highestQualification: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Degree</label>
              <input
                type="text"
                value={eduForm.degree}
                onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Specialization</label>
              <input
                type="text"
                value={eduForm.specialization}
                onChange={(e) => setEduForm({ ...eduForm, specialization: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Institution</label>
              <input
                type="text"
                value={eduForm.institution}
                onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Graduation Year</label>
              <input
                type="number"
                value={eduForm.graduationYear || ''}
                onChange={(e) =>
                  setEduForm({ ...eduForm, graduationYear: Number(e.target.value) || null })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Additional Qualifications</label>
              <input
                type="text"
                value={eduForm.additionalQualifications}
                onChange={(e) =>
                  setEduForm({ ...eduForm, additionalQualifications: e.target.value })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleSaveSection('education')}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Education</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'professional' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Current Profession</label>
              <input
                type="text"
                value={proForm.profession}
                onChange={(e) => setProForm({ ...proForm, profession: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Employment Status</label>
              <input
                type="text"
                value={proForm.employmentStatus}
                onChange={(e) => setProForm({ ...proForm, employmentStatus: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Organization</label>
              <input
                type="text"
                value={proForm.organization}
                onChange={(e) => setProForm({ ...proForm, organization: e.target.value })}
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
            <div>
              <label className="block text-[#A6B1C2] font-semibold mb-1">Experience (Years)</label>
              <input
                type="number"
                step="0.5"
                value={proForm.experienceYears}
                onChange={(e) =>
                  setProForm({ ...proForm, experienceYears: Number(e.target.value) })
                }
                className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleSaveSection('professional')}
              className="px-4 py-2 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Professional Details</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'subscription' && (
        <div className="space-y-5">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#3294FF]">
                  Active Entitlement
                </span>
                <h3 className="text-lg font-bold text-[#F4F7FC] mt-0.5">
                  {dossier.subscription.planDisplayName}
                </h3>
                <p className="text-xs text-[#A6B1C2]">
                  Status: {dossier.subscription.status} · Expires:{' '}
                  {dossier.subscription.expiryDate || 'No expiry'} · Amount: ₹
                  {dossier.subscription.paymentAmount}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#293A52] text-xs">
              <div>
                <label className="block text-[#A6B1C2] font-semibold mb-1">Change Plan</label>
                <select
                  value={nextPlan}
                  onChange={(e) => setNextPlan(e.target.value as PlanTier)}
                  className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
                >
                  <option value="Free">Free Plan</option>
                  <option value="Basic">Essential Plan (₹99)</option>
                  <option value="Pro">Pro Scholar (₹249)</option>
                  <option value="Premium">Premium Officer (₹499)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#A6B1C2] font-semibold mb-1">
                  Admin Note (Optional)
                </label>
                <input
                  type="text"
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  placeholder="Reason for plan change..."
                  className="w-full h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-[#F4F7FC]"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => handleChangePlan(false)}
                  className="px-4 h-9 rounded-xl bg-[#1677F8] hover:bg-[#1365D6] text-xs font-bold text-white cursor-pointer"
                >
                  Update Plan
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-[#A6B1C2]">Extend Validity:</span>
              <input
                type="number"
                min={1}
                value={extendDays}
                onChange={(e) => setExtendDays(Number(e.target.value))}
                className="w-20 h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
              />
              <span className="text-xs text-[#A6B1C2]">days</span>
              <button
                type="button"
                onClick={() => handleChangePlan(true)}
                className="px-3 h-8 rounded-lg bg-[#172235] border border-[#293A52] text-xs font-semibold text-[#2DD4BF] cursor-pointer"
              >
                Extend Validity
              </button>
            </div>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-3">
            <h4 className="text-sm font-bold text-[#F4F7FC]">Subscription &amp; Payment History</h4>
            {dossier.subscriptionHistory.length === 0 ? (
              <p className="text-xs text-[#778397]">No subscription changes recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {dossier.subscriptionHistory.map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-xl bg-[#101319] border border-[#293A52] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#F4F7FC]">{h.planDisplayName}</span>
                      <span className="text-[#A6B1C2] ml-2">
                        {h.notes || h.paymentMethod} · Ref: {h.transactionReference || '—'}
                      </span>
                    </div>
                    <span className="font-bold text-[#2DD4BF]">
                      ₹{h.amount} · {h.purchaseDate ? new Date(h.purchaseDate).toLocaleDateString() : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            { label: 'Study Plan Progress', value: `${dossier.activity.studyPlanProgress}%` },
            { label: 'Study Hours', value: `${dossier.activity.studyHours}h` },
            { label: 'Learning Space Done', value: dossier.activity.learningSpaceCompleted },
            { label: 'Video Completion', value: `${dossier.activity.videoCompletionPercent}%` },
            { label: 'Notebook Documents', value: dossier.activity.notebookDocsCount },
            { label: 'PYQs Attempted', value: dossier.activity.pyqsAttempted },
            { label: 'MCQs Attempted', value: dossier.activity.mcqsAttempted },
            { label: 'Mock Tests Taken', value: dossier.activity.mockTestsTaken },
            { label: 'Active Habits', value: dossier.activity.habitsActive },
            { label: 'Active Skills', value: dossier.activity.skillsActive },
            { label: 'Journal Entries', value: dossier.activity.journalEntriesCount },
            {
              label: 'Last Active',
              value: dossier.activity.lastActiveAt
                ? new Date(dossier.activity.lastActiveAt).toLocaleDateString()
                : '—',
            },
          ].map((m) => (
            <div key={m.label} className="bg-[#141B26] border border-[#293A52] rounded-2xl p-4">
              <span className="text-[11px] text-[#A6B1C2]">{m.label}</span>
              <div className="text-xl font-bold text-[#F4F7FC] mt-1">{m.value}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'devices' && (
        <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#101319] border border-[#293A52]">
              <span className="text-[#778397]">Platform:</span>{' '}
              <span className="font-bold text-[#F4F7FC]">{dossier.profile.registrationPlatform}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#101319] border border-[#293A52]">
              <span className="text-[#778397]">Verification:</span>{' '}
              <span className="font-bold text-emerald-400">{dossier.profile.verificationStatus}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#101319] border border-[#293A52]">
              <span className="text-[#778397]">Last Login:</span>{' '}
              <span className="font-bold text-[#F4F7FC]">
                {dossier.profile.lastLoginAt
                  ? new Date(dossier.profile.lastLoginAt).toLocaleString()
                  : '—'}
              </span>
            </div>
          </div>

          <h4 className="text-sm font-bold text-[#F4F7FC]">Devices &amp; Sessions</h4>
          <div className="space-y-2">
            {dossier.devices.map((d) => (
              <div
                key={d.id}
                className="p-3 rounded-xl bg-[#101319] border border-[#293A52] flex items-center justify-between text-xs"
              >
                <span>
                  {d.deviceName} · {d.platform}
                </span>
                <span className="text-[#A6B1C2]">
                  {d.lastLoginAt ? new Date(d.lastLoginAt).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#F4F7FC]">Internal Remarks &amp; Support Notes</h3>
            <form onSubmit={handleAddNote} className="space-y-2.5">
              <div className="flex gap-2">
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as any)}
                  className="h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                >
                  <option value="remark">Internal Remark</option>
                  <option value="support">Support History</option>
                  <option value="complaint">Complaint</option>
                </select>
                <input
                  type="text"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write internal note..."
                  className="flex-1 h-9 px-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs text-[#F4F7FC]"
                />
                <button
                  type="submit"
                  className="px-3.5 h-9 rounded-xl bg-[#1677F8] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {dossier.adminNotes.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs space-y-1"
                >
                  <div className="flex justify-between text-[10px] text-[#3294FF] font-bold uppercase">
                    <span>{n.noteType} · {n.authorAdmin}</span>
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-[#F4F7FC]">{n.content}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#141B26] border border-[#293A52] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#F4F7FC]">Administrative Audit Log</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {dossier.auditLogs.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-[#101319] border border-[#293A52] text-xs space-y-1"
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-[#2DD4BF]">{a.action}</span>
                    <span className="text-[10px] text-[#778397]">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#A6B1C2]">
                    By {a.adminActor} ({a.adminRole})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#172235] border border-[#1677F8] text-xs font-bold text-[#F4F7FC] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF]" />
          <span>{toast}</span>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={statusConfirmOpen}
        onClose={() => setStatusConfirmOpen(false)}
        onConfirm={handleToggleSuspend}
        title={
          dossier.profile.accountStatus === 'Suspended'
            ? 'Reactivate Account?'
            : 'Suspend Account?'
        }
        message={
          dossier.profile.accountStatus === 'Suspended'
            ? 'This user will regain access to Notutorr.'
            : 'This user will be blocked from signing in until reactivated.'
        }
      />
    </div>
  );
};
