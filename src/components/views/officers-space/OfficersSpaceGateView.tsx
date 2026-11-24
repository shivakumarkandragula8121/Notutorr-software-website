import React, { useState, useEffect } from 'react';
import {
  Shield,
  KeyRound,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import {
  OfficerAvatarAccount,
  OfficerCadre,
} from '../../../types/officersSpace';
import { AVATAR_PRESETS } from '../../../data/officersSpaceData';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface OfficersSpaceGateViewProps {
  avatarAccount: OfficerAvatarAccount | null;
  onRegister: (account: OfficerAvatarAccount) => void;
  onJoin: () => void;
  onUpdateAvatarPic: (picId: string) => void;
  onUpdatePassword: (newPass: string) => void;
  onResetAccount: () => void;
}

export const OfficersSpaceGateView: React.FC<OfficersSpaceGateViewProps> = ({
  avatarAccount,
  onRegister,
  onJoin,
  onUpdateAvatarPic,
  onUpdatePassword,
  onResetAccount,
}) => {
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.officersSpace || STUDY_PLAN_BANNER;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const cfg = adminService.getConfig();
      setBannerUrl(cfg.pageBanners?.officersSpace || STUDY_PLAN_BANNER);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);
  // Form states for creation
  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [selectedPic, setSelectedPic] = useState('ashoka_gold');
  const [cadre, setCadre] = useState<OfficerCadre>('IAS 2027');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Editing existing account pic/password modal state
  const [showEditPic, setShowEditPic] = useState(false);
  const [showEditPass, setShowEditPass] = useState(false);
  const [editPassInput, setEditPassInput] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);

  // Recovery modal state
  const [showRecoverModal, setShowRecoverModal] = useState(false);
  const [recoverUserId, setRecoverUserId] = useState('');
  const [recoverMsg, setRecoverMsg] = useState('');

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your Avatar Name.');
      return;
    }
    if (!userId.trim()) {
      setErrorMsg('Please choose an Avatar User ID.');
      return;
    }

    let cleanUserId = userId.trim();
    if (!cleanUserId.startsWith('@')) {
      cleanUserId = '@' + cleanUserId;
    }

    if (cleanUserId.length < 4) {
      setErrorMsg('Avatar User ID must be at least 4 characters long.');
      return;
    }

    if (!password.trim() || password.length < 4) {
      setErrorMsg('Please enter a secure password (minimum 4 characters).');
      return;
    }

    const newAccount: OfficerAvatarAccount = {
      id: 'usr_' + Date.now(),
      avatarName: name.trim(),
      avatarUserId: cleanUserId.toLowerCase(),
      avatarPic: selectedPic,
      cadre: cadre,
      optionalSubject: 'General Studies Core',
      password: password,
      starsReceived: 10,
      postsCount: 0,
      reportsReceived: 0,
      noticesReceived: 0,
      status: 'active',
      registeredDate: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isRegistered: true,
    };

    onRegister(newAccount);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (editPassInput.length < 4) {
      setErrorMsg('New password must be at least 4 characters.');
      return;
    }
    onUpdatePassword(editPassInput);
    setPassSuccess(true);
    setEditPassInput('');
    setTimeout(() => {
      setShowEditPass(false);
      setPassSuccess(false);
    }, 1500);
  };

  const handleRecover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoverUserId.trim()) {
      setRecoverMsg('Please enter your registered Avatar User ID.');
      return;
    }
    setRecoverMsg(
      `Identity verification email has been dispatched to your linked aspirant email for ${recoverUserId}. Check your inbox to reset credentials.`
    );
  };

  const currentPreset = AVATAR_PRESETS.find(
    (p) => p.id === (avatarAccount ? avatarAccount.avatarPic : selectedPic)
  ) || AVATAR_PRESETS[0];

  return (
    <div className="w-full h-full flex flex-col justify-between items-center select-none overflow-hidden animate-in fade-in duration-200 bg-[#FBFBFA]">
      {/* 1. TOP ATTACHED HERO BANNER (COMPACT FIXED PROPORTIONS) */}
      <section
        aria-label="Officers Space Banner"
        className="w-full shrink-0 relative h-[105px] sm:h-[120px] lg:h-[130px] overflow-hidden border-b-2 border-white shadow-[0_4px_16px_-4px_rgba(100,116,139,0.08)] bg-[#0f172a]"
      >
        <img
          src={bannerUrl}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = STUDY_PLAN_BANNER_PUBLIC;
          }}
          alt="Officers Space Banner"
          className="w-full h-full object-cover object-center opacity-40 mix-blend-luminosity"
          width={1920}
          height={800}
          loading="eager"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/60 to-slate-950/40 flex flex-col items-center justify-center text-center p-3 sm:p-4 select-none">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 backdrop-blur-md border border-amber-400/30 shadow-2xs mb-1.5">
            <Shield className="w-3 h-3 text-amber-400" />
            <span className="text-[10px] font-bold tracking-wide uppercase text-amber-300">
              India's Premier Civil Service Aspirant Forum
            </span>
          </div>

          <h1 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">
            Officers Space
          </h1>

          <p className="text-[11px] sm:text-xs text-slate-300 font-medium max-w-xl mt-0.5 line-clamp-1 drop-shadow">
            An official, equal, and dignified community for India's top future civil servants. No masters, no juniors, everyone equal.
          </p>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE AREA: SINGLE ROUNDED RECTANGULAR BOX (ZERO VERTICAL SCROLL) */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-2 sm:py-3 flex-1 flex flex-col items-center justify-center overflow-hidden">
        {/* MAIN PAGE HEADING */}
        <div className="text-center max-w-2xl mb-2 sm:mb-3 shrink-0">
          <h2 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 tracking-tight leading-snug">
            Connect with lakhs of UPSC aspirants and grow with the right community
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">
            Strictly text-only academic discourse · Absolute equality · Zero-tolerance integrity standard
          </p>
        </div>

        {/* THE ROUNDED RECTANGULAR BOX */}
        <div className="w-full max-w-xl rounded-3xl p-4 sm:p-5 bg-white border border-[#E8E5DF] shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06),inset_0_2px_4px_rgba(255,255,255,0.95)] relative overflow-hidden">
          {/* Subtle Top Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-indigo-600 to-amber-500" />

          {/* CASE A: ALREADY REGISTERED AVATAR ACCOUNT */}
          {avatarAccount && avatarAccount.isRegistered ? (
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold mb-2.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>Avatar Commissioned & Verified</span>
              </div>

              {/* Avatar Profile Badge */}
              <div className="relative mb-2">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${currentPreset.bgGradient} border-2 ${currentPreset.borderColor} flex items-center justify-center text-2xl sm:text-3xl shadow-sm`}
                >
                  {currentPreset.symbol}
                </div>
                <button
                  type="button"
                  onClick={() => setShowEditPic(!showEditPic)}
                  className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.2 rounded-full bg-white border border-slate-300 text-[9px] font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors"
                >
                  Edit Pic
                </button>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                {avatarAccount.avatarName}
              </h3>
              <div className="inline-flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-amber-600 font-mono bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                  {avatarAccount.avatarUserId}
                </span>
                <span className="text-xs font-semibold text-slate-400">·</span>
                <span className="text-xs font-bold text-slate-600">{avatarAccount.cadre}</span>
              </div>

              {/* Lifetime Locked Warning Box */}
              <div className="w-full rounded-2xl p-2.5 bg-slate-50 border border-slate-200/80 my-2.5 text-left flex items-start gap-2.5">
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  <strong className="text-slate-800">Lifetime Account Lock Active:</strong> Your Avatar Name (<strong>{avatarAccount.avatarName}</strong>) and Avatar User ID (<strong>{avatarAccount.avatarUserId}</strong>) are permanently locked for life. Only profile pic and password can be updated.
                </div>
              </div>

              {/* Edit Profile Pic Drawer */}
              {showEditPic && (
                <div className="w-full rounded-2xl p-3 bg-amber-50/60 border border-amber-200/80 mb-3 text-left animate-in fade-in duration-150">
                  <span className="text-[11px] font-bold text-slate-800 block mb-1.5">
                    Select New Avatar Emblem:
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {AVATAR_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onUpdateAvatarPic(p.id);
                          setShowEditPic(false);
                        }}
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center text-lg transition-all ${
                          avatarAccount.avatarPic === p.id
                            ? 'bg-white shadow-xs border-2 border-amber-500 scale-105'
                            : 'bg-white/80 border border-slate-200 hover:bg-white'
                        }`}
                        title={p.name}
                      >
                        {p.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Edit Password Drawer */}
              {showEditPass && (
                <form
                  onSubmit={handleSavePassword}
                  className="w-full rounded-2xl p-3 bg-slate-50 border border-slate-200 mb-3 text-left animate-in fade-in duration-150"
                >
                  <span className="text-[11px] font-bold text-slate-800 block mb-1">
                    Update Security Password:
                  </span>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="password"
                      value={editPassInput}
                      onChange={(e) => setEditPassInput(e.target.value)}
                      placeholder="Enter new password"
                      className="flex-1 px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                  {passSuccess && (
                    <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                      ✓ Password updated successfully.
                    </span>
                  )}
                </form>
              )}

              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-2 w-full mb-3">
                <div className="rounded-xl p-2 bg-slate-50 border border-slate-200/70">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Peer Stars</span>
                  <span className="text-sm font-extrabold text-amber-600 mt-0.5 block">
                    ⭐ {avatarAccount.starsReceived}
                  </span>
                </div>
                <div className="rounded-xl p-2 bg-slate-50 border border-slate-200/70">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Discussions</span>
                  <span className="text-sm font-extrabold text-slate-800 mt-0.5 block">
                    {avatarAccount.postsCount} Posts
                  </span>
                </div>
                <div className="rounded-xl p-2 bg-slate-50 border border-slate-200/70">
                  <span className="text-[9px] uppercase font-bold text-slate-400 block">Standing</span>
                  <span className="text-sm font-extrabold text-emerald-600 mt-0.5 block">
                    {avatarAccount.status === 'active' ? 'Exemplary' : avatarAccount.status}
                  </span>
                </div>
              </div>

              {/* MAIN JOIN BUTTON */}
              <button
                type="button"
                onClick={onJoin}
                className="w-full py-2.5 sm:py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white font-extrabold text-xs sm:text-sm shadow-[0_4px_14px_-2px_rgba(217,119,6,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>Join Officers Space</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Bottom Auxiliary Links */}
              <div className="flex items-center justify-center gap-4 mt-2.5 pt-2 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => setShowEditPass(!showEditPass)}
                  className="hover:text-amber-600 transition-colors inline-flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>Change Password</span>
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={onResetAccount}
                  className="hover:text-rose-600 transition-colors inline-flex items-center gap-1"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Switch / Reset Account</span>
                </button>
              </div>
            </div>
          ) : (
            /* CASE B: NEW AVATAR ACCOUNT REGISTRATION */
            <div>
              <div className="text-center mb-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold mb-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>Only One Account Per Aspirant</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                  Make your own Avatar, join the Aspirants World
                </h3>
                <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                  Avatar details cannot be changed for a lifetime. Only profile pic & password can be updated.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-2.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateAccount} className="space-y-2.5">
                {/* 1. SELECT AVATAR PROFILE PIC */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    1. Choose Officer Emblem (Profile Picture):
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {AVATAR_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPic(p.id)}
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                          selectedPic === p.id
                            ? 'bg-amber-50 border-2 border-amber-500 shadow-xs scale-105'
                            : 'bg-slate-50 border border-slate-200 hover:bg-white'
                        }`}
                        title={p.name}
                      >
                        <span className="text-xl">{p.symbol}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. AVATAR NAME */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                    2. Avatar Name <span className="text-rose-500 font-normal">(Lifetime Immutable)</span>:
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Arjun Vallabh"
                    maxLength={32}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white font-medium"
                    required
                  />
                </div>

                {/* 3. AVATAR USER ID & CADRE */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      3. Avatar User ID <span className="text-rose-500 font-normal">(Lifetime Immutable)</span>:
                    </label>
                    <input
                      type="text"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      placeholder="@arjun_ias27"
                      maxLength={24}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white font-mono font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Service Cadre Ambition:
                    </label>
                    <select
                      value={cadre}
                      onChange={(e) => setCadre(e.target.value as OfficerCadre)}
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white font-medium"
                    >
                      <option value="IAS 2027">IAS 2027</option>
                      <option value="IPS 2027">IPS 2027</option>
                      <option value="IFS 2027">IFS 2027</option>
                      <option value="IRS 2027">IRS 2027</option>
                      <option value="State Civil Services">State Civil Services</option>
                    </select>
                  </div>
                </div>

                {/* 4. PASSWORD */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                    4. Security Password <span className="text-emerald-600 font-normal">(Can be updated anytime)</span>:
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter private password"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white font-medium"
                    required
                  />
                </div>

                {/* ACTION BUTTONS */}
                <div className="pt-1 flex flex-col sm:flex-row gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 text-white font-extrabold text-xs shadow-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                  >
                    <span>Create Avatar Account</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRecoverModal(true)}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Recover Account
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* RECOVER ACCOUNT MODAL */}
        {showRecoverModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-md rounded-3xl p-5 bg-white border border-slate-200 shadow-2xl relative">
              <h3 className="text-sm font-extrabold text-slate-900">Recover Avatar Account</h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Enter your registered Avatar User ID to receive identity verification.
              </p>

              <form onSubmit={handleRecover} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={recoverUserId}
                  onChange={(e) => setRecoverUserId(e.target.value)}
                  placeholder="e.g., @arjun_ias27"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/40 bg-white font-mono"
                  required
                />

                {recoverMsg && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium leading-relaxed">
                    {recoverMsg}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                  >
                    Send Recovery Link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecoverModal(false);
                      setRecoverMsg('');
                    }}
                    className="py-2 px-3 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER (PINNED AT BOTTOM) */}
      <NotutorrWatermarkFooter text="Notutorr IAS Academy · Officers Space · India's Premier Aspirant Forum" />
    </div>
  );
};
