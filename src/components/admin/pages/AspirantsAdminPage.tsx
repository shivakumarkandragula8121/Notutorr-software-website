import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Award,
  ShieldCheck,
  Check,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  BookOpen,
  MapPin,
  GraduationCap,
  Trophy,
  Send,
  Bell,
  ExternalLink,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  UserCheck,
  UserX,
  MessageSquare,
  Clock,
  Filter,
  Eye,
  RefreshCw,
  Plus,
  Download,
  Trash2,
  UserPlus,
  Edit3,
} from 'lucide-react';
import {
  AdminAspirantUser,
  AspirantCustomNotification,
} from '../../../types/admin';
import { AspirantProfile } from '../../../types';
import { adminService } from '../../../services/adminService';

type PlanFilter = 'all' | 'free' | 'basic' | 'pro' | 'premium';

export const AspirantsAdminPage: React.FC = () => {
  const [aspirants, setAspirants] = useState<AdminAspirantUser[]>(() =>
    adminService.getAspirants()
  );
  const [activePlanFilter, setActivePlanFilter] = useState<PlanFilter>('all');
  const [mentorshipFilter, setMentorshipFilter] = useState<'all' | 'joined' | 'notJoined'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Suspended' | 'Under Review'>('all');
  const [search, setSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add User modal state
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<AdminAspirantUser | null>(null);

  // New User Form fields
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('+91 ');
  const [newUserStreet, setNewUserStreet] = useState('');
  const [newUserCity, setNewUserCity] = useState('');
  const [newUserState, setNewUserState] = useState('');
  const [newUserPincode, setNewUserPincode] = useState('');
  const [newUserDegree, setNewUserDegree] = useState('B.Tech in Computer Science & Engineering');
  const [newUserCollege, setNewUserCollege] = useState('Delhi University');
  const [newUserPassingYear, setNewUserPassingYear] = useState(2024);
  const [newUserScore, setNewUserScore] = useState('8.4 CGPA');
  const [newUserTargetYear, setNewUserTargetYear] = useState(2027);
  const [newUserAttempts, setNewUserAttempts] = useState(1);
  const [newUserOptional, setNewUserOptional] = useState('Geography');
  const [newUserPref1, setNewUserPref1] = useState('Indian Administrative Service (IAS)');
  const [newUserPlan, setNewUserPlan] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Basic');
  const [newUserCycle, setNewUserCycle] = useState<'Monthly' | 'Annual'>('Monthly');
  const [newUserAutoSub, setNewUserAutoSub] = useState(true);
  const [newUserMentorshipJoined, setNewUserMentorshipJoined] = useState(false);
  const [newUserMentorName, setNewUserMentorName] = useState('Dr. M. S. Rao');
  const [newUserHandle, setNewUserHandle] = useState('');

  // Selected aspirant for deep-dive dossier drawer
  const [selectedAspirant, setSelectedAspirant] = useState<AdminAspirantUser | null>(null);
  const [dossierTab, setDossierTab] = useState<
    'profile' | 'upsc' | 'officersSpace' | 'subscription' | 'mentorship' | 'notification' | 'controls'
  >('profile');

  // Quick notification modal state (for sending directly to a specific user)
  const [notificationTarget, setNotificationTarget] = useState<AdminAspirantUser | null>(null);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifImageUrl, setNotifImageUrl] = useState('');
  const [notifLinkUrl, setNotifLinkUrl] = useState('study-plan');

  useEffect(() => {
    const handleUpdate = () => {
      setAspirants(adminService.getAspirants());
      // Keep selected aspirant in sync if open
      if (selectedAspirant) {
        const fresh = adminService.getAspirants().find((a) => a.id === selectedAspirant.id);
        if (fresh) setSelectedAspirant(fresh);
      }
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, [selectedAspirant]);

  // Active Session Candidate Profile Sync
  const [activeCandidateName, setActiveCandidateName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('notutorr_user_profile');
      if (saved) {
        const p = JSON.parse(saved);
        if (p?.name) return p.name;
      }
    } catch (e) {}
    return 'Shivakumar';
  });

  useEffect(() => {
    const handleProfileSync = () => {
      try {
        const saved = localStorage.getItem('notutorr_user_profile');
        if (saved) {
          const p = JSON.parse(saved);
          if (p?.name) setActiveCandidateName(p.name);
        }
      } catch (e) {}
    };
    window.addEventListener('notutorr:profile_updated', handleProfileSync);
    window.addEventListener('storage', handleProfileSync);
    return () => {
      window.removeEventListener('notutorr:profile_updated', handleProfileSync);
      window.removeEventListener('storage', handleProfileSync);
    };
  }, []);

  const handleSetActiveCandidate = (cand: AdminAspirantUser) => {
    const studentProfile: AspirantProfile = {
      name: cand.name,
      avatarUrl: cand.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      email: cand.email,
      examTarget: `UPSC CSE ${cand.upscCseDetails.yearOfAppearing}`,
      optionalSubject: `${cand.upscCseDetails.optionalSubject} Optional`,
      aspirantId: cand.id,
      attemptTarget: `Attempt #${cand.upscCseDetails.totalAttempts}`,
      mentorName: cand.personalMentorship?.assignedMentorName || 'Dr. Vikas Divyakirti',
      currentStreakDays: 1,
      planName: `${cand.membership.plan} Plan`,
      phone: cand.phone,
      state: cand.address.state,
      servicePreference: cand.upscCseDetails.postPreferences,
    };
    try {
      localStorage.setItem('notutorr_user_profile', JSON.stringify(studentProfile));
      window.dispatchEvent(new CustomEvent('notutorr:profile_updated', { detail: studentProfile }));
      setActiveCandidateName(cand.name);
      showToast(`✓ Active candidate session switched to ${cand.name}! Home greeting now displays "Hi, ${cand.name}"`);
    } catch (e) {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- Handlers ---
  const handleUpdatePlan = (aspirantId: string, newPlan: 'Free' | 'Basic' | 'Pro' | 'Premium') => {
    adminService.updateAspirantPlan(aspirantId, newPlan);
    setAspirants(adminService.getAspirants());
    if (selectedAspirant && selectedAspirant.id === aspirantId) {
      setSelectedAspirant({
        ...selectedAspirant,
        membership: { ...selectedAspirant.membership, plan: newPlan },
      });
    }
    showToast(`✓ Plan updated to ${newPlan} for student ${aspirantId}!`);
  };

  const handleToggleAutoSub = (aspirantId: string, currentAutoSub: boolean) => {
    const nextAuto = !currentAutoSub;
    adminService.toggleAspirantAutoSubscription(aspirantId, nextAuto);
    setAspirants(adminService.getAspirants());
    if (selectedAspirant && selectedAspirant.id === aspirantId) {
      setSelectedAspirant({
        ...selectedAspirant,
        membership: { ...selectedAspirant.membership, autoSubscription: nextAuto },
      });
    }
    showToast(
      `✓ Auto-Subscription turned ${nextAuto ? 'ON' : 'OFF'} for ${aspirantId}!`
    );
  };

  const handleToggleMentorship = (aspirantId: string, currentJoined: boolean) => {
    const nextJoined = !currentJoined;
    adminService.updateAspirantMentorship(aspirantId, {
      hasJoined: nextJoined,
      assignedMentorName: nextJoined ? 'Dr. Vikas Divyakirti' : undefined,
      mentorshipBatch: nextJoined ? '2027 Officer Guidance Batch' : undefined,
    });
    setAspirants(adminService.getAspirants());
    if (selectedAspirant && selectedAspirant.id === aspirantId) {
      setSelectedAspirant({
        ...selectedAspirant,
        personalMentorship: {
          ...selectedAspirant.personalMentorship,
          hasJoined: nextJoined,
          assignedMentorName: nextJoined ? 'Dr. Vikas Divyakirti' : undefined,
          mentorshipBatch: nextJoined ? '2027 Officer Guidance Batch' : undefined,
        },
      });
    }
    showToast(
      `✓ Mentorship ${nextJoined ? 'ACTIVATED (Dr. Vikas Divyakirti assigned)' : 'DEACTIVATED'} for ${aspirantId}!`
    );
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationTarget || !notifTitle.trim() || !notifMessage.trim()) return;

    adminService.sendCustomNotificationToAspirant(notificationTarget.id, {
      title: notifTitle.trim(),
      message: notifMessage.trim(),
      imageUrl: notifImageUrl.trim() || undefined,
      linkUrl: notifLinkUrl || undefined,
    });

    showToast(`✓ Custom notification sent successfully to ${notificationTarget.name}!`);
    setNotificationTarget(null);
    setNotifTitle('');
    setNotifMessage('');
    setNotifImageUrl('');
  };

  const handleSaveDossier = (updatedAspirant: AdminAspirantUser) => {
    adminService.updateAspirant(updatedAspirant.id, updatedAspirant);
    setSelectedAspirant(updatedAspirant);
    showToast(`✓ Student dossier for ${updatedAspirant.name} saved successfully!`);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      showToast('⚠️ Please provide candidate full name and email address');
      return;
    }

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const newId = `ASP-2027-${randomSuffix}`;
    const cleanHandle = newUserHandle.trim()
      ? newUserHandle.startsWith('@')
        ? newUserHandle
        : `@${newUserHandle}`
      : `@officer_${newUserName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    const newAspirant: AdminAspirantUser = {
      id: newId,
      sNo: aspirants.length + 1,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      phone: newUserPhone.trim() || '+91 98000 00000',
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80`,
      enrolledDate: new Date().toISOString().split('T')[0],
      address: {
        street: newUserStreet.trim() || 'Civic Center Road',
        city: newUserCity.trim() || 'New Delhi',
        state: newUserState.trim() || 'Delhi (NCT)',
        pincode: newUserPincode.trim() || '110001',
      },
      education: {
        degree: newUserDegree.trim() || 'Bachelor of Arts',
        institution: newUserCollege.trim() || 'Central University',
        college: newUserCollege.trim() || 'Central University',
        graduationYear: Number(newUserPassingYear) || 2024,
        passingYear: Number(newUserPassingYear) || 2024,
        scoreOrCgpa: newUserScore.trim() || '75%',
      },
      upscCseDetails: {
        targetYear: Number(newUserTargetYear) || 2027,
        yearOfAppearing: Number(newUserTargetYear) || 2027,
        totalAttempts: Number(newUserAttempts) || 1,
        prelimsQualifiedCount: 0,
        pastPrelimsQualified: 0,
        mainsQualifiedCount: 0,
        pastMainsQualified: 0,
        interviewAttendedCount: 0,
        pastInterviewAttended: 0,
        optionalSubject: newUserOptional.trim() || 'Geography',
        postPreferences: [
          newUserPref1 || 'Indian Administrative Service (IAS)',
          'Indian Foreign Service (IFS)',
          'Indian Police Service (IPS)',
          'Indian Revenue Service (IRS)',
          'Indian Audit and Accounts Service (IAAS)',
        ],
        prelimsMarks: {
          gs1Score: 0,
          csatScore: 0,
        },
        mainsMarks: {
          essay: 0,
          gs1: 0,
          gs2: 0,
          gs3: 0,
          gs4Ethics: 0,
          optional1: 0,
          optional2: 0,
          interview: 0,
          totalMainsScore: 0,
          finalRank: 'Awaiting Examination',
        },
        paperWiseMarks: {
          prelims: { gsPaper1: 0, csatPaper2: 0 },
          mains: {
            essay: 0,
            gsPaper1: 0,
            gsPaper2: 0,
            gsPaper3: 0,
            gsPaper4Ethics: 0,
            optionalPaper1: 0,
            optionalPaper2: 0,
            personalityTestInterview: 0,
            totalMarks: 0,
          },
        },
      },
      membership: {
        plan: newUserPlan,
        billingCycle: newUserCycle,
        autoSubscription: newUserAutoSub,
        status: 'Active',
      },
      references: {
        source: 'Direct Portal Registration',
        referralCode: `NOTUTORR_${newUserName.slice(0, 4).toUpperCase()}`,
      },
      subscriptionInvoices: [
        {
          invoiceNumber: `INV-2026-${randomSuffix}`,
          plan: newUserPlan,
          date: new Date().toISOString().split('T')[0],
          amount: newUserPlan === 'Premium' ? 499 : newUserPlan === 'Pro' ? 249 : newUserPlan === 'Basic' ? 99 : 0,
          paymentMethod: newUserPlan === 'Free' ? 'Free Tier' : 'UPI / Razorpay',
          status: 'Paid',
        },
      ],
      personalMentorship: {
        hasJoined: newUserMentorshipJoined,
        assignedMentorName: newUserMentorshipJoined ? newUserMentorName : undefined,
        cohortBatch: newUserMentorshipJoined ? '2027 Officer Guidance Batch' : undefined,
        nextOneOnOneSlot: newUserMentorshipJoined ? 'TBD' : undefined,
      },
      officersSpaceAvatar: {
        handle: cleanHandle,
        cadre: `${newUserPref1.includes('IAS') ? 'IAS' : newUserPref1.includes('IPS') ? 'IPS' : 'IFS'} 2027`,
        reputationPoints: 100,
        totalDebates: 0,
        officerBadgeUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=120&h=120&q=80',
        conductStanding: 'Account verified. Active candidate with zero conduct violations.',
      },
      customNotificationsSent: [],
      adminControls: {
        accountStatus: 'Active',
        canAttemptMockTests: true,
        canAskAiProfessor: true,
        canParticipateOfficersSpace: true,
        internalNotes: 'Onboarded via Admin Portal.',
      },
    };

    adminService.addAspirant(newAspirant);

    // Automatically bind newly registered candidate as the active session profile so Home Dashboard greets them
    const registeredProfile: AspirantProfile = {
      name: newAspirant.name,
      avatarUrl: newAspirant.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      email: newAspirant.email,
      examTarget: `UPSC CSE ${newAspirant.upscCseDetails.yearOfAppearing}`,
      optionalSubject: `${newAspirant.upscCseDetails.optionalSubject} Optional`,
      aspirantId: newAspirant.id,
      attemptTarget: `Attempt #${newAspirant.upscCseDetails.totalAttempts}`,
      mentorName: newAspirant.personalMentorship?.assignedMentorName || 'Dr. Vikas Divyakirti',
      currentStreakDays: 1,
      planName: `${newAspirant.membership.plan} Plan`,
      phone: newAspirant.phone,
      state: newAspirant.address.state,
      servicePreference: newAspirant.upscCseDetails.postPreferences,
    };
    try {
      localStorage.setItem('notutorr_user_profile', JSON.stringify(registeredProfile));
      window.dispatchEvent(new CustomEvent('notutorr:profile_updated', { detail: registeredProfile }));
      setActiveCandidateName(newAspirant.name);
    } catch (e) {}

    showToast(`✓ Registered candidate ${newAspirant.name}! Home greeting automatically bound to "Hi, ${newAspirant.name}".`);
    setIsAddUserModalOpen(false);
    // Reset form
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('+91 ');
    setNewUserStreet('');
    setNewUserCity('');
    setNewUserState('');
    setNewUserPincode('');
    setNewUserHandle('');
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    const name = userToDelete.name;
    const id = userToDelete.id;
    adminService.deleteAspirant(id);
    if (selectedAspirant?.id === id) {
      setSelectedAspirant(null);
    }
    setUserToDelete(null);
    showToast(`✓ Candidate ${name} (${id}) removed from database.`);
  };

  const handleExportCSV = () => {
    const csvContent = adminService.exportAspirantsCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `notutorr_users_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`✓ Users data exported to notutorr_users_data.csv!`);
  };

  // --- Filtering & Calculations ---
  const totalCount = aspirants.length;
  const freeCount = aspirants.filter((a) => a.membership.plan === 'Free').length;
  const basicCount = aspirants.filter((a) => a.membership.plan === 'Basic').length;
  const proCount = aspirants.filter((a) => a.membership.plan === 'Pro').length;
  const premiumCount = aspirants.filter((a) => a.membership.plan === 'Premium').length;

  const filteredAspirants = aspirants.filter((a) => {
    // Plan filter
    if (activePlanFilter !== 'all') {
      if (a.membership.plan.toLowerCase() !== activePlanFilter) return false;
    }

    // Mentorship filter
    if (mentorshipFilter === 'joined' && !a.personalMentorship.hasJoined) return false;
    if (mentorshipFilter === 'notJoined' && a.personalMentorship.hasJoined) return false;

    // Status filter
    if (statusFilter !== 'all' && a.adminControls.accountStatus !== statusFilter) return false;

    // Search query
    const q = search.toLowerCase().trim();
    if (!q) return true;

    return (
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.phone.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      a.address.city.toLowerCase().includes(q) ||
      a.address.state.toLowerCase().includes(q) ||
      a.upscCseDetails.optionalSubject.toLowerCase().includes(q) ||
      a.officersSpaceAvatar.handle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl select-none">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              USERS DATA & OPERATIONS
            </span>
            <span className="text-[12px] text-slate-500 font-medium">UPSC CSE Candidate Database</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight">
            Users Data — Manage Registered Candidates
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete database to onboard, search, inspect, edit, and manage all registered UPSC CSE aspirants, qualifications, paper-wise marks, plans, auto-subscriptions, and direct notifications.
          </p>
        </div>

        {/* Global User Management Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Export all candidates to CSV spreadsheet"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddUserModalOpen(true)}
            className="px-4 py-2 bg-[#0052CC] hover:bg-[#0040A8] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Register a new student / candidate"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add New User</span>
          </button>
        </div>
      </div>

      {/* 1. OVERVIEW STATISTICS CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Users */}
        <button
          type="button"
          onClick={() => setActivePlanFilter('all')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            activePlanFilter === 'all'
              ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-md ring-2 ring-slate-400'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${activePlanFilter === 'all' ? 'text-blue-300' : 'text-slate-500'}`}>
              Total Users
            </span>
            <Users className={`w-4 h-4 ${activePlanFilter === 'all' ? 'text-blue-300' : 'text-slate-400'}`} />
          </div>
          <div className="text-2xl font-black mt-2">{totalCount}</div>
          <span className={`text-[10px] ${activePlanFilter === 'all' ? 'text-slate-300' : 'text-slate-400'}`}>
            100% Registered Aspirants
          </span>
        </button>

        {/* Free Plan */}
        <button
          type="button"
          onClick={() => setActivePlanFilter('free')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            activePlanFilter === 'free'
              ? 'bg-slate-700 text-white border-slate-700 shadow-md ring-2 ring-slate-400'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${activePlanFilter === 'free' ? 'text-slate-200' : 'text-slate-600'}`}>
              Free Users
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          </div>
          <div className="text-2xl font-black mt-2 text-slate-800" style={{ color: activePlanFilter === 'free' ? 'white' : undefined }}>
            {freeCount}
          </div>
          <span className={`text-[10px] ${activePlanFilter === 'free' ? 'text-slate-300' : 'text-slate-500'}`}>
            {Math.round((freeCount / totalCount) * 100) || 0}% of Candidate Base
          </span>
        </button>

        {/* Basic Plan */}
        <button
          type="button"
          onClick={() => setActivePlanFilter('basic')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            activePlanFilter === 'basic'
              ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-md ring-2 ring-blue-300'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${activePlanFilter === 'basic' ? 'text-blue-100' : 'text-blue-700'}`}>
              Basic (₹99)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          </div>
          <div className="text-2xl font-black mt-2 text-[#0052CC]" style={{ color: activePlanFilter === 'basic' ? 'white' : undefined }}>
            {basicCount}
          </div>
          <span className={`text-[10px] ${activePlanFilter === 'basic' ? 'text-blue-100' : 'text-slate-500'}`}>
            Smart Notebook & AI Tutor
          </span>
        </button>

        {/* Pro Plan */}
        <button
          type="button"
          onClick={() => setActivePlanFilter('pro')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            activePlanFilter === 'pro'
              ? 'bg-purple-700 text-white border-purple-700 shadow-md ring-2 ring-purple-300'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${activePlanFilter === 'pro' ? 'text-purple-100' : 'text-purple-700'}`}>
              Pro (₹249)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          </div>
          <div className="text-2xl font-black mt-2 text-purple-700" style={{ color: activePlanFilter === 'pro' ? 'white' : undefined }}>
            {proCount}
          </div>
          <span className={`text-[10px] ${activePlanFilter === 'pro' ? 'text-purple-100' : 'text-slate-500'}`}>
            Test Series Simulator
          </span>
        </button>

        {/* Premium Plan */}
        <button
          type="button"
          onClick={() => setActivePlanFilter('premium')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            activePlanFilter === 'premium'
              ? 'bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
              : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${activePlanFilter === 'premium' ? 'text-amber-100' : 'text-amber-700'}`}>
              Premium (₹499)
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          </div>
          <div className="text-2xl font-black mt-2 text-amber-700" style={{ color: activePlanFilter === 'premium' ? 'white' : undefined }}>
            {premiumCount}
          </div>
          <span className={`text-[10px] ${activePlanFilter === 'premium' ? 'text-amber-100' : 'text-slate-500'}`}>
            Officers Space & Videos
          </span>
        </button>
      </div>

      {/* 2. PLAN FILTER TABS BAR & ADVANCED FILTERS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        {/* Left: Plan Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'free', 'basic', 'pro', 'premium'] as PlanFilter[]).map((tab) => {
            const isActive = activePlanFilter === tab;
            const labels: Record<PlanFilter, string> = {
              all: `All Users (${totalCount})`,
              free: `Free Users (${freeCount})`,
              basic: `Basic Plan (${basicCount})`,
              pro: `Pro Plan (${proCount})`,
              premium: `Premium Plan (${premiumCount})`,
            };
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActivePlanFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0052CC] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Right: Search, Mentorship, & Status Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mentorship Filter */}
          <select
            value={mentorshipFilter}
            onChange={(e) => setMentorshipFilter(e.target.value as any)}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 outline-none focus:border-[#0052CC]"
            title="Filter by Mentorship enrollment"
          >
            <option value="all">All Mentorship</option>
            <option value="joined">Mentorship Enrolled</option>
            <option value="notJoined">Self Study</option>
          </select>

          {/* Account Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 outline-none focus:border-[#0052CC]"
            title="Filter by account status"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Suspended">Suspended</option>
            <option value="Under Review">Under Review</option>
          </select>

          {/* Real-time search bar */}
          <div className="relative min-w-[200px] sm:min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search candidate name, phone, optional..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 outline-none focus:border-[#0052CC] focus:bg-white"
            />
          </div>

          <div className="text-[11px] text-slate-500 font-semibold px-1 whitespace-nowrap">
            <span className="font-bold text-slate-800">{filteredAspirants.length}</span> found
          </div>
        </div>
      </div>

      {/* 3. REGISTERED USERS MASTER DATA TABLE WITH SCROLLBAR & ROW POPUP */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {/* Scroll Bar Notice & Instruction Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>
              Showing <strong className="text-slate-900">{filteredAspirants.length}</strong> Aspirant Records
            </span>
            <span className="text-slate-400 hidden md:inline">·</span>
            <span className="text-blue-700 font-bold hidden md:inline">
              Click anywhere on a candidate row to open all details in popup window
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
            <span className="px-2 py-0.5 rounded bg-white border border-slate-200 shadow-2xs font-bold text-slate-700">
              ↔ Horizontal & Vertical Scrollbar Active
            </span>
          </div>
        </div>

        {/* Scrollable Table Viewport with Dedicated Scrollbars */}
        <div className="overflow-x-auto overflow-y-auto max-h-[700px] scrollbar-thin scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400 bg-white">
          <table className="w-full text-left border-collapse min-w-[1450px]">
            <thead className="sticky top-0 z-20 bg-slate-100/95 backdrop-blur-xs border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider shadow-2xs">
              <tr>
                <th className="py-3.5 px-3 text-center w-14 sticky left-0 bg-slate-100 z-30 border-r border-slate-200">
                  S.No
                </th>
                <th className="py-3.5 px-4 min-w-[260px]">
                  Aspirants Name & Contact
                </th>
                <th className="py-3.5 px-4 min-w-[240px]">
                  Location & Education
                </th>
                <th className="py-3.5 px-3.5 min-w-[170px]">
                  Membership Plan
                </th>
                <th className="py-3.5 px-3 min-w-[150px] text-center">
                  Auto Subscription
                </th>
                <th className="py-3.5 px-3.5 min-w-[190px]">
                  Mentorship
                </th>
                <th className="py-3.5 px-4 min-w-[230px]">
                  Avatar Details (Officers Space)
                </th>
                <th className="py-3.5 px-4 min-w-[180px] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAspirants.map((aspirant) => {
                const planBadge =
                  aspirant.membership.plan === 'Premium'
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : aspirant.membership.plan === 'Pro'
                    ? 'bg-purple-100 text-purple-800 border-purple-300'
                    : aspirant.membership.plan === 'Basic'
                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                    : 'bg-slate-100 text-slate-700 border-slate-300';

                return (
                  <tr
                    key={aspirant.id}
                    onClick={() => {
                      setSelectedAspirant(aspirant);
                      setDossierTab('profile');
                    }}
                    className="hover:bg-blue-50/70 transition-colors group cursor-pointer border-b border-slate-100"
                    title={`Click to open full dossier popup for ${aspirant.name}`}
                  >
                    {/* 1. S.No (Pinned Left) */}
                    <td className="py-3.5 px-3 text-center font-bold text-slate-500 font-mono sticky left-0 bg-white group-hover:bg-blue-50/70 z-10 border-r border-slate-100">
                      {aspirant.sNo}
                    </td>

                    {/* 2. Aspirants Name & Contact with Profile Picture */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={aspirant.avatarUrl}
                          alt={aspirant.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-slate-200 shrink-0 shadow-xs ring-1 ring-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 group-hover:text-[#0052CC] text-sm truncate flex items-center gap-1.5 transition-colors">
                            <span>{aspirant.name}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                              {aspirant.id}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-mono mt-0.5">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{aspirant.phone}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate max-w-[220px] mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{aspirant.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 3. Location & Education */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 truncate max-w-[210px]">
                              {aspirant.address.city}, {aspirant.address.state}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[210px]">
                              {aspirant.address.street} {aspirant.address.pincode ? `- ${aspirant.address.pincode}` : ''}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-1.5 pt-1 border-t border-slate-100">
                          <GraduationCap className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-700 truncate max-w-[210px]" title={aspirant.education.degree}>
                              {aspirant.education.degree}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[210px]">
                              {aspirant.education.institution || aspirant.education.college} · {aspirant.education.scoreOrCgpa} (Class of {aspirant.education.graduationYear || aspirant.education.passingYear})
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 4. Membership Plan */}
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${planBadge}`}>
                        {aspirant.membership.plan} Plan
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1 font-medium">
                        {aspirant.membership.billingCycle} · <span className="text-emerald-700 font-bold">{aspirant.membership.status}</span>
                      </div>
                      <div className="mt-1.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={aspirant.membership.plan}
                          onChange={(e) =>
                            handleUpdatePlan(aspirant.id, e.target.value as AdminAspirantUser['membership']['plan'])
                          }
                          className="text-[10px] font-bold py-1 px-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 cursor-pointer outline-none focus:border-[#0052CC] shadow-2xs"
                          title="Instant membership plan override"
                        >
                          <option value="Free">Free</option>
                          <option value="Basic">Basic (₹99)</option>
                          <option value="Pro">Pro (₹249)</option>
                          <option value="Premium">Premium (₹499)</option>
                        </select>
                      </div>
                    </td>

                    {/* 5. Auto Subscription Toggle */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleAutoSub(aspirant.id, aspirant.membership.autoSubscription);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border transition-all cursor-pointer shadow-2xs ${
                          aspirant.membership.autoSubscription
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border-slate-300 hover:bg-slate-200'
                        }`}
                        title="Click to toggle Auto-Subscription ON / OFF"
                      >
                        <span className={`w-2 h-2 rounded-full ${aspirant.membership.autoSubscription ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                        <span>{aspirant.membership.autoSubscription ? 'AUTO-RENEW ON' : 'DISABLED'}</span>
                      </button>
                    </td>

                    {/* 6. Mentorship */}
                    <td className="py-3.5 px-3.5">
                      {aspirant.personalMentorship?.hasJoined ? (
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleMentorship(aspirant.id, true);
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300 transition-colors cursor-pointer"
                            title="Click to toggle mentorship status"
                          >
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Joined Mentorship</span>
                          </button>
                          <div className="text-[11px] font-semibold text-slate-800 truncate max-w-[170px]" title={aspirant.personalMentorship.assignedMentorName}>
                            {aspirant.personalMentorship.assignedMentorName?.split(',')[0] || 'Dr. Vikas Divyakirti'}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {aspirant.personalMentorship.mentorshipBatch || 'Officer Guidance Batch'}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleMentorship(aspirant.id, false);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-full border border-slate-300 transition-colors cursor-pointer"
                          title="Click to enroll candidate in Personal Mentorship"
                        >
                          <span>Not Joined</span>
                          <span className="text-[9px] text-slate-400">(Self Study)</span>
                        </button>
                      )}
                    </td>

                    {/* 7. Avatar Details (Officers Space) */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-400/10 to-amber-600/30 border border-amber-300 text-amber-800 font-black text-sm flex items-center justify-center shrink-0 shadow-2xs overflow-hidden relative">
                          {aspirant.officersSpaceAvatar?.avatarPic && aspirant.officersSpaceAvatar.avatarPic.startsWith('http') ? (
                            <img
                              src={aspirant.officersSpaceAvatar.avatarPic}
                              alt={aspirant.officersSpaceAvatar.handle}
                              className="w-full h-full object-cover absolute inset-0"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : null}
                          <span className="text-amber-700 font-black text-base select-none">
                            ★
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-slate-900 text-xs flex items-center gap-1.5 flex-wrap">
                            <span className="truncate">{aspirant.officersSpaceAvatar?.handle || `@officer_${aspirant.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                              {aspirant.officersSpaceAvatar?.cadre || 'UPSC 2027'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-semibold">
                            <span className="text-amber-700 font-bold">★ {aspirant.officersSpaceAvatar?.reputationPoints ?? 100} pts</span>
                            <span>·</span>
                            <span>{aspirant.officersSpaceAvatar?.totalDebates ?? 0} Debates</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 8. Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* View Details Popup Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAspirant(aspirant);
                            setDossierTab('profile');
                          }}
                          className="px-2.5 py-1 bg-[#0052CC] hover:bg-[#0040A8] text-white text-[11px] font-bold rounded-lg shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                          title="Open complete candidate dossier in popup window"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>

                        {/* Send Notification Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationTarget(aspirant);
                            setNotifTitle(`Message from Academy Director`);
                            setNotifMessage('');
                          }}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer border border-slate-200"
                          title="Send targeted custom notification (text + image)"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>

                        {/* Active Candidate Session Switcher */}
                        {activeCandidateName === aspirant.name ? (
                          <span className="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetActiveCandidate(aspirant)}
                            className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-[#0052CC] text-[10px] font-bold rounded-lg border border-blue-200 transition-colors cursor-pointer"
                            title={`Switch candidate session to ${aspirant.name} (Updates Home greeting)`}
                          >
                            Login
                          </button>
                        )}

                        {/* Delete User Button */}
                        <button
                          type="button"
                          onClick={() => setUserToDelete(aspirant)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete / Deactivate Candidate"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. COMPLETE CANDIDATE PROFILE DOSSIER MODAL / DRAWER */}
      {selectedAspirant && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200 select-none">
          <div
            className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src={selectedAspirant.avatarUrl}
                  alt={selectedAspirant.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md ring-2 ring-blue-500/30"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-slate-900">{selectedAspirant.name}</h2>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 font-bold">
                      {selectedAspirant.id}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold border ${
                      selectedAspirant.membership.plan === 'Premium' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                      selectedAspirant.membership.plan === 'Pro' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                      selectedAspirant.membership.plan === 'Basic' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                      'bg-slate-100 text-slate-700 border-slate-300'
                    }`}>
                      {selectedAspirant.membership.plan} Tier
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                      selectedAspirant.membership.autoSubscription ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      Auto-Sub: {selectedAspirant.membership.autoSubscription ? 'ON' : 'OFF'}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                      selectedAspirant.personalMentorship?.hasJoined ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500'
                    }`}>
                      Mentorship: {selectedAspirant.personalMentorship?.hasJoined ? 'Joined' : 'Self-Study'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-700">{selectedAspirant.phone}</span>
                    <span>·</span>
                    <span className="text-slate-600">{selectedAspirant.email}</span>
                    <span>·</span>
                    <span>{selectedAspirant.address.city}, {selectedAspirant.address.state}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeCandidateName === selectedAspirant.name ? (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Active Session</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetActiveCandidate(selectedAspirant)}
                    className="px-2.5 py-1.5 bg-[#0052CC] hover:bg-[#0040A8] text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    title="Login as this candidate & bind greeting"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Login as this Candidate</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setUserToDelete(selectedAspirant)}
                  className="px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  title="Delete candidate from platform"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAspirant(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Dossier Tabs Navigation */}
            <div className="flex items-center gap-1 border-b border-slate-200 px-5 bg-white overflow-x-auto shrink-0 text-xs font-bold">
              {[
                { id: 'profile', label: '1. Personal & Education' },
                { id: 'upsc', label: '2. UPSC CSE & Marks' },
                { id: 'officersSpace', label: '3. Officers Space Avatar' },
                { id: 'subscription', label: '4. Subscriptions & Billing' },
                { id: 'mentorship', label: '5. Personal Mentorship' },
                { id: 'notification', label: '6. Send Custom Alert' },
                { id: 'controls', label: '7. Admin Controls' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDossierTab(tab.id as typeof dossierTab)}
                  className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    dossierTab === tab.id
                      ? 'border-[#0052CC] text-[#0052CC]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: PERSONAL & EDUCATION */}
              {dossierTab === 'profile' && (
                <div className="space-y-6">
                  {/* Address */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-rose-500" />
                      Residential Address & Location
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Street Address:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.address.street}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">City & State:</span>
                        <span className="font-semibold text-slate-800">
                          {selectedAspirant.address.city}, {selectedAspirant.address.state} - {selectedAspirant.address.pincode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Educational Qualifications */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      Educational Qualifications
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Degree / Major:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.education.degree}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">College / University:</span>
                        <span className="font-semibold text-slate-800">
                          {selectedAspirant.education.institution || (selectedAspirant.education as any).college || 'Central University'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Graduation Year:</span>
                        <span className="font-semibold text-slate-800">
                          {selectedAspirant.education.graduationYear || (selectedAspirant.education as any).passingYear || 2024}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Score / CGPA:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.education.scoreOrCgpa}</span>
                      </div>
                    </div>
                  </div>

                  {/* References */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <ExternalLink className="w-4 h-4 text-purple-600" />
                      Referral Source & Enrollment Channel
                    </h3>
                    <p className="text-xs font-semibold text-slate-800">
                      {selectedAspirant.references.source}
                      {selectedAspirant.references.referralCodeUsed && (
                        <span className="ml-2 text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                          Code: {selectedAspirant.references.referralCodeUsed}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: UPSC CSE & MARKS */}
              {dossierTab === 'upsc' && (() => {
                const upsc = selectedAspirant.upscCseDetails;
                const prelimsMarks = upsc.prelimsMarks || (upsc as any).paperWiseMarks?.prelims || { gs1Score: 0, csatScore: 0 };
                const mainsMarks = upsc.mainsMarks || (upsc as any).paperWiseMarks?.mains || {
                  essay: 0, gs1: 0, gs2: 0, gs3: 0, gs4Ethics: 0, optional1: 0, optional2: 0, interview: 0, totalMainsScore: 0, finalRank: 'Awaiting 2027'
                };
                return (
                  <div className="space-y-6">
                    {/* Preparation Track Record */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center">
                        <span className="text-[11px] text-slate-500 block">Total Attempts</span>
                        <span className="text-xl font-bold text-slate-900">{upsc.totalAttempts}</span>
                      </div>
                      <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                        <span className="text-[11px] text-emerald-700 block">Prelims Cleared</span>
                        <span className="text-xl font-bold text-emerald-800">{upsc.prelimsQualifiedCount ?? (upsc as any).pastPrelimsQualified ?? 0}</span>
                      </div>
                      <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-200 text-center">
                        <span className="text-[11px] text-blue-700 block">Mains Cleared</span>
                        <span className="text-xl font-bold text-blue-800">{upsc.mainsQualifiedCount ?? (upsc as any).pastMainsQualified ?? 0}</span>
                      </div>
                      <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-center">
                        <span className="text-[11px] text-amber-700 block">Personality Test</span>
                        <span className="text-xl font-bold text-amber-800">{upsc.interviewAttendedCount ?? (upsc as any).pastInterviewAttended ?? 0}</span>
                      </div>
                    </div>

                    {/* Optional & Post Preferences */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Optional Subject
                        </span>
                        <div className="text-base font-bold text-indigo-700">
                          {upsc.optionalSubject}
                        </div>
                        <p className="text-xs text-slate-500">
                          Enrolled in faculty answer writing review cycle.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Post Preferences Hierarchy
                        </span>
                        <ol className="text-xs space-y-1 text-slate-700 font-medium">
                          {(upsc.postPreferences || []).map((pref, idx) => (
                            <li key={idx}>{idx + 1}. {pref}</li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Paper-Wise Marks Breakdown Table */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-50 p-3 border-b border-slate-200 font-bold text-xs text-slate-800">
                        Paper-Wise Marks Breakdown (Last Examination Track Record)
                      </div>
                      <table className="w-full text-xs">
                        <thead className="bg-slate-100 text-[11px] text-slate-600 uppercase">
                          <tr>
                            <th className="py-2 px-3 text-left">Exam / Paper</th>
                            <th className="py-2 px-3 text-right">Marks Obtained</th>
                            <th className="py-2 px-3 text-right">Qualifying / Max</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="py-2 px-3 font-semibold">Prelims GS Paper-1</td>
                            <td className="py-2 px-3 text-right font-bold text-blue-700">
                              {prelimsMarks.gs1Score ?? (prelimsMarks as any).gsPaper1 ?? 0}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-400">200</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Prelims CSAT Paper-2</td>
                            <td className="py-2 px-3 text-right font-bold text-emerald-700">
                              {prelimsMarks.csatScore ?? (prelimsMarks as any).csatPaper2 ?? 0}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-400">200 (Qualifying &gt; 66.7)</td>
                          </tr>
                          <tr className="bg-slate-50/50">
                            <td className="py-2 px-3 font-semibold">Mains Essay (Paper-I)</td>
                            <td className="py-2 px-3 text-right font-bold">{mainsMarks.essay ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Mains GS-1 (Paper-II)</td>
                            <td className="py-2 px-3 text-right font-bold">{mainsMarks.gs1 ?? (mainsMarks as any).gsPaper1 ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Mains GS-2 (Paper-III)</td>
                            <td className="py-2 px-3 text-right font-bold">{mainsMarks.gs2 ?? (mainsMarks as any).gsPaper2 ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Mains GS-3 (Paper-IV)</td>
                            <td className="py-2 px-3 text-right font-bold">{mainsMarks.gs3 ?? (mainsMarks as any).gsPaper3 ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Mains GS-4 Ethics (Paper-V)</td>
                            <td className="py-2 px-3 text-right font-bold">{mainsMarks.gs4Ethics ?? (mainsMarks as any).gsPaper4Ethics ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Optional Paper 1</td>
                            <td className="py-2 px-3 text-right font-bold text-indigo-700">{mainsMarks.optional1 ?? (mainsMarks as any).optionalPaper1 ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-semibold">Optional Paper 2</td>
                            <td className="py-2 px-3 text-right font-bold text-indigo-700">{mainsMarks.optional2 ?? (mainsMarks as any).optionalPaper2 ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">250</td>
                          </tr>
                          <tr className="bg-amber-50/50">
                            <td className="py-2 px-3 font-semibold">Personality Test / Interview</td>
                            <td className="py-2 px-3 text-right font-bold text-amber-800">{mainsMarks.interview ?? (mainsMarks as any).personalityTestInterview ?? 0}</td>
                            <td className="py-2 px-3 text-right text-slate-400">275</td>
                          </tr>
                          <tr className="bg-slate-100 font-bold">
                            <td className="py-2 px-3">Total Aggregate Score & Standing</td>
                            <td className="py-2 px-3 text-right text-sm text-[#0052CC]">
                              {mainsMarks.totalMainsScore ?? (mainsMarks as any).totalMarks ?? 0}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-[11px] text-slate-600">
                              {mainsMarks.finalRank || 'Awaiting 2027'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* TAB 3: OFFICERS SPACE AVATAR */}
              {dossierTab === 'officersSpace' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl border border-slate-200 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 text-2xl font-bold">
                        ★
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-white">
                            {selectedAspirant.officersSpaceAvatar.handle}
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            {selectedAspirant.officersSpaceAvatar.cadre}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1">
                          Officer Identity created for India’s Premier Civil Service Peer Debates.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <span className="text-[10px] text-slate-400 block uppercase">Reputation</span>
                        <span className="text-xl font-bold text-amber-400">
                          {selectedAspirant.officersSpaceAvatar.reputationPoints}
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-slate-400 block uppercase">Debates</span>
                        <span className="text-xl font-bold text-white">
                          {selectedAspirant.officersSpaceAvatar.totalDebates}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-700">
                    <span className="font-bold block">Officer Charter Standing:</span>
                    <p className="leading-relaxed">
                      Account has zero moderation flags. All posts comply with the Officer Conduct & Debating Charter.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 4: SUBSCRIPTIONS & BILLING */}
              {dossierTab === 'subscription' && (
                <div className="space-y-6">
                  {/* Subscription Controls Card */}
                  <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Active Plan Tier
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-lg font-bold text-[#0052CC]">
                            {selectedAspirant.membership.plan} Plan
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {selectedAspirant.membership.status}
                          </span>
                        </div>
                      </div>

                      {/* Auto Subscription Toggle */}
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-700">Auto-Subscription:</span>
                        <button
                          type="button"
                          onClick={() => {
                            const newAuto = !selectedAspirant.membership.autoSubscription;
                            handleToggleAutoSub(selectedAspirant.id, selectedAspirant.membership.autoSubscription);
                            setSelectedAspirant({
                              ...selectedAspirant,
                              membership: { ...selectedAspirant.membership, autoSubscription: newAuto },
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedAspirant.membership.autoSubscription
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          Auto-Renew: {selectedAspirant.membership.autoSubscription ? 'ENABLED (ON)' : 'DISABLED (OFF)'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Billing Cycle:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.membership.billingCycle}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Enrolled Date:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.membership.joinedDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Next Renewal Date:</span>
                        <span className="font-semibold text-slate-800">{selectedAspirant.membership.nextBillingDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Billing Invoices Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 p-3 border-b border-slate-200 font-bold text-xs text-slate-800 flex items-center justify-between">
                      <span>Subscription Invoices & Payment History</span>
                      <span className="text-[11px] font-mono text-slate-500 font-normal">
                        {(selectedAspirant.subscriptionHistory || []).length} Transactions
                      </span>
                    </div>
                    {(selectedAspirant.subscriptionHistory || []).length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No billing transactions recorded (Free Tier Account).
                      </div>
                    ) : (
                      <table className="w-full text-xs">
                        <thead className="bg-slate-100 text-[11px] text-slate-600 uppercase">
                          <tr>
                            <th className="py-2.5 px-3 text-left">Invoice No</th>
                            <th className="py-2.5 px-3 text-left">Plan</th>
                            <th className="py-2.5 px-3 text-left">Date</th>
                            <th className="py-2.5 px-3 text-left">Method</th>
                            <th className="py-2.5 px-3 text-right">Amount</th>
                            <th className="py-2.5 px-3 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(selectedAspirant.subscriptionHistory || []).map((inv, idx) => (
                            <tr key={inv.id || idx}>
                              <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">{inv.invoiceNo}</td>
                              <td className="py-2.5 px-3">{inv.plan}</td>
                              <td className="py-2.5 px-3 text-slate-500">{inv.date}</td>
                              <td className="py-2.5 px-3 text-slate-600">{inv.paymentMethod}</td>
                              <td className="py-2.5 px-3 text-right font-bold text-slate-900">₹{inv.amount}</td>
                              <td className="py-2.5 px-3 text-center">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  {inv.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: PERSONAL MENTORSHIP */}
              {dossierTab === 'mentorship' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">1-on-1 Faculty Mentorship</h4>
                        <p className="text-xs text-slate-400">Personalized guidance and answer evaluation</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-700">Mentorship Status:</span>
                        <button
                          type="button"
                          onClick={() => {
                            handleToggleMentorship(selectedAspirant.id, selectedAspirant.personalMentorship?.hasJoined);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedAspirant.personalMentorship?.hasJoined
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          Mentorship: {selectedAspirant.personalMentorship?.hasJoined ? 'ACTIVE (ENROLLED)' : 'NOT ENROLLED (OFF)'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Assigned Mentor:</span>
                        <span className="font-semibold text-slate-800">
                          {selectedAspirant.personalMentorship.assignedMentorName || 'None assigned yet'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Mentorship Cohort:</span>
                        <span className="font-semibold text-slate-800">
                          {selectedAspirant.personalMentorship.mentorshipBatch || 'Open Aspirants Group'}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-slate-400 block text-[11px]">Next Scheduled 1-on-1 Session:</span>
                        <span className="font-semibold text-[#0052CC]">
                          {selectedAspirant.personalMentorship.nextOneOnOneSlot || 'No slot booked'}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-slate-400 block text-[11px] mb-1">Mentor Evaluation Notes:</span>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 leading-relaxed">
                          {selectedAspirant.personalMentorship.mentorNotes || 'No notes added yet.'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: SEND TARGETED CUSTOM NOTIFICATION */}
              {dossierTab === 'notification' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        Send Direct Alert / Notification to {selectedAspirant.name}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Deliver tailored academic feedback, custom image banner, or urgent instructions directly to this aspirant's dashboard.
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!notifTitle.trim() || !notifMessage.trim()) return;
                        adminService.sendCustomNotificationToAspirant(selectedAspirant.id, {
                          title: notifTitle.trim(),
                          message: notifMessage.trim(),
                          imageUrl: notifImageUrl.trim() || undefined,
                          linkUrl: notifLinkUrl || undefined,
                        });
                        showToast(`✓ Custom notification dispatched to ${selectedAspirant.name}!`);
                        setNotifTitle('');
                        setNotifMessage('');
                        setNotifImageUrl('');
                      }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Notification Heading *
                        </label>
                        <input
                          type="text"
                          value={notifTitle}
                          onChange={(e) => setNotifTitle(e.target.value)}
                          placeholder="e.g. Model Answer Feedback: GS-2 International Relations"
                          className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Custom Message Text *
                        </label>
                        <textarea
                          rows={3}
                          value={notifMessage}
                          onChange={(e) => setNotifMessage(e.target.value)}
                          placeholder="Write the personalized message or instructions for this aspirant..."
                          className="w-full text-xs p-3 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Optional Image Banner URL
                        </label>
                        <input
                          type="text"
                          value={notifImageUrl}
                          onChange={(e) => setNotifImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/... (Optional attached visual banner)"
                          className="w-full text-xs px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] font-mono text-[11px]"
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch Alert to Aspirant</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Previous Custom Notifications Sent */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Notification History ({selectedAspirant.customNotificationsSent?.length || 0})
                    </h5>
                    {(!selectedAspirant.customNotificationsSent || selectedAspirant.customNotificationsSent.length === 0) ? (
                      <p className="text-xs text-slate-400 italic">No custom notifications sent to this aspirant yet.</p>
                    ) : (
                      selectedAspirant.customNotificationsSent.map((n) => (
                        <div key={n.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <span className="font-bold text-slate-900 block">{n.title}</span>
                            <p className="text-slate-600 leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-400 block">{n.sentAt}</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            {n.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 7: ADMIN CONTROLS & GOVERNANCE */}
              {dossierTab === 'controls' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Administrative Governance & Permissions</h4>
                      <p className="text-xs text-slate-500">Govern user access boundaries and suspension state</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Account Standing</span>
                          <span className="text-[11px] text-slate-500">Allow active login and session validity</span>
                        </div>
                        <select
                          value={selectedAspirant.adminControls.accountStatus}
                          onChange={(e) => {
                            const newStatus = e.target.value as AdminAspirantUser['adminControls']['accountStatus'];
                            handleSaveDossier({
                              ...selectedAspirant,
                              adminControls: { ...selectedAspirant.adminControls, accountStatus: newStatus },
                            });
                          }}
                          className="text-xs font-bold py-1 px-2.5 rounded-lg border border-slate-300 bg-white"
                        >
                          <option value="Active">Active Standing</option>
                          <option value="Suspended">Suspended</option>
                          <option value="Under Review">Under Review</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Mock Test Series Simulator</span>
                          <span className="text-[11px] text-slate-500">Permission to participate in timed exams</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedAspirant.adminControls.canAccessMockTests}
                          onChange={(e) => {
                            handleSaveDossier({
                              ...selectedAspirant,
                              adminControls: { ...selectedAspirant.adminControls, canAccessMockTests: e.target.checked },
                            });
                          }}
                          className="w-4 h-4 text-[#0052CC] rounded cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Officers Space Debates Access</span>
                          <span className="text-[11px] text-slate-500">Permission to post messages and create rooms</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedAspirant.adminControls.canPostInOfficersSpace}
                          onChange={(e) => {
                            handleSaveDossier({
                              ...selectedAspirant,
                              adminControls: { ...selectedAspirant.adminControls, canPostInOfficersSpace: e.target.checked },
                            });
                          }}
                          className="w-4 h-4 text-[#0052CC] rounded cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                          Confidential Admin Remarks
                        </label>
                        <textarea
                          rows={3}
                          value={selectedAspirant.adminControls.adminNotes}
                          onChange={(e) => {
                            setSelectedAspirant({
                              ...selectedAspirant,
                              adminControls: { ...selectedAspirant.adminControls, adminNotes: e.target.value },
                            });
                          }}
                          className="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveDossier(selectedAspirant)}
                          className="mt-2 px-4 py-1.5 bg-[#0A2540] text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Save Admin Remarks
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500 font-mono">
                Student Record ID: {selectedAspirant.id} · Enrolled {selectedAspirant.membership.joinedDate}
              </span>
              <button
                type="button"
                onClick={() => setSelectedAspirant(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. QUICK SEND NOTIFICATION MODAL */}
      {notificationTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200 select-none"
          onClick={() => setNotificationTarget(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0052CC] flex items-center justify-center font-bold">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Send Alert to {notificationTarget.name}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">{notificationTarget.id}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotificationTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendNotification} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 uppercase mb-1 text-[11px]">
                  Notification Title *
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="e.g. Mentor Session Scheduled / Answer Review"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 uppercase mb-1 text-[11px]">
                  Custom Text Message *
                </label>
                <textarea
                  rows={3}
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Type the message that will pop up on the student's dashboard..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 uppercase mb-1 text-[11px]">
                  Image Banner URL (Optional)
                </label>
                <input
                  type="text"
                  value={notifImageUrl}
                  onChange={(e) => setNotifImageUrl(e.target.value)}
                  placeholder="https://... attached image visual"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setNotificationTarget(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Notification Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. CONFIRM DELETE CANDIDATE MODAL */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200 select-none">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Delete Candidate Record</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete <strong className="text-slate-800">{userToDelete.name}</strong> ({userToDelete.id})? All UPSC marks track records, invoice histories, and mentorship allocations will be purged.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete Candidate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. ADD NEW CANDIDATE MODAL */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200 select-none">
          <div
            className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0052CC] text-white flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Onboard & Register New Candidate</h2>
                  <p className="text-xs text-slate-500">
                    Create a registered aspirant account with personal details, UPSC CSE profile, and plan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateUser} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* Section 1: Candidate Identity */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>1. Identity & Contact Information</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Candidate Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aditi Singhal"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. aditi.singhal@gmail.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Primary Phone *</label>
                    <input
                      type="text"
                      placeholder="+91 98..."
                      value={newUserPhone}
                      onChange={(e) => setNewUserPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Residential Address */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                  <span>2. Residential Address</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Street / Flat Address</label>
                    <input
                      type="text"
                      placeholder="e.g. Flat 104, Green Meadows, Civil Lines"
                      value={newUserStreet}
                      onChange={(e) => setNewUserStreet(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">City</label>
                    <input
                      type="text"
                      placeholder="e.g. Jaipur"
                      value={newUserCity}
                      onChange={(e) => setNewUserCity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">State & Pincode</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="State"
                        value={newUserState}
                        onChange={(e) => setNewUserState(e.target.value)}
                        className="w-full px-2 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                      />
                      <input
                        type="text"
                        placeholder="Pin"
                        value={newUserPincode}
                        onChange={(e) => setNewUserPincode(e.target.value)}
                        className="w-full px-2 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3: Educational Qualifications */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                  <span>3. Educational Qualifications</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Degree / Major</label>
                    <input
                      type="text"
                      placeholder="e.g. B.A. (Hons) Political Science"
                      value={newUserDegree}
                      onChange={(e) => setNewUserDegree(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">College / University</label>
                    <input
                      type="text"
                      placeholder="e.g. St. Stephen's College, DU"
                      value={newUserCollege}
                      onChange={(e) => setNewUserCollege(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Year & Score / CGPA</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        placeholder="Year"
                        value={newUserPassingYear}
                        onChange={(e) => setNewUserPassingYear(Number(e.target.value))}
                        className="w-full px-2 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                      />
                      <input
                        type="text"
                        placeholder="CGPA / %"
                        value={newUserScore}
                        onChange={(e) => setNewUserScore(e.target.value)}
                        className="w-full px-2 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 4: UPSC CSE Details */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <Trophy className="w-3.5 h-3.5 text-amber-600" />
                  <span>4. UPSC CSE Target & Preferences</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Target CSE Year</label>
                    <select
                      value={newUserTargetYear}
                      onChange={(e) => setNewUserTargetYear(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] bg-white font-medium"
                    >
                      <option value={2026}>2026</option>
                      <option value={2027}>2027</option>
                      <option value={2028}>2028</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Total Attempts</label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={newUserAttempts}
                      onChange={(e) => setNewUserAttempts(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Optional Subject</label>
                    <select
                      value={newUserOptional}
                      onChange={(e) => setNewUserOptional(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] bg-white font-medium"
                    >
                      <option value="Geography">Geography</option>
                      <option value="Sociology">Sociology</option>
                      <option value="PSIR">PSIR (Pol Science)</option>
                      <option value="Anthropology">Anthropology</option>
                      <option value="Public Administration">Public Administration</option>
                      <option value="History">History</option>
                      <option value="Philosophy">Philosophy</option>
                      <option value="Urdu Literature">Urdu Literature</option>
                      <option value="Telugu Literature">Telugu Literature</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Service Preference</label>
                    <select
                      value={newUserPref1}
                      onChange={(e) => setNewUserPref1(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] bg-white font-medium"
                    >
                      <option value="Indian Administrative Service (IAS)">1. IAS</option>
                      <option value="Indian Foreign Service (IFS)">1. IFS</option>
                      <option value="Indian Police Service (IPS)">1. IPS</option>
                      <option value="Indian Revenue Service (IRS)">1. IRS</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 5: Plan, Auto-Sub, & Mentorship */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-1 border-b border-slate-100">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>5. Membership Plan & Governance Controls</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Membership Plan</label>
                    <select
                      value={newUserPlan}
                      onChange={(e) => setNewUserPlan(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] bg-white font-bold text-[#0052CC]"
                    >
                      <option value="Free">Free Tier</option>
                      <option value="Basic">Basic (₹99)</option>
                      <option value="Pro">Pro (₹249)</option>
                      <option value="Premium">Premium (₹499)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Billing Cycle</label>
                    <select
                      value={newUserCycle}
                      onChange={(e) => setNewUserCycle(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] bg-white"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Auto-Subscription</label>
                    <button
                      type="button"
                      onClick={() => setNewUserAutoSub(!newUserAutoSub)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        newUserAutoSub
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-300'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${newUserAutoSub ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      <span>{newUserAutoSub ? 'Auto-Sub: ON' : 'Auto-Sub: OFF'}</span>
                    </button>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-[11px]">Personal Mentorship</label>
                    <button
                      type="button"
                      onClick={() => setNewUserMentorshipJoined(!newUserMentorshipJoined)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        newUserMentorshipJoined
                          ? 'bg-blue-50 text-blue-700 border-blue-300'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}
                    >
                      <span>{newUserMentorshipJoined ? 'Mentorship: Enrolled' : 'Mentorship: Not Joined'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0040A8] text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register Candidate</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0A2540] text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
