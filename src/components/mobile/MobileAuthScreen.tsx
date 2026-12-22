import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK } from '../../assets';
import officersBannerDome from '../../assets/images/officers_banner_dome.jpg';
import { AspirantProfile } from '../../types';
import { studentAuthService } from '../../services/studentAuthService';
import { ExaminationSelectionScreen, ExamSelectionChoice } from '../auth/ExaminationSelectionScreen';
import { AppLaunchIntro } from './AppLaunchIntro';
import { hapticNotify, hapticTap } from '../../utils/mobileNative';

interface MobileAuthScreenProps {
  expiredByInactivity?: boolean;
  onAuthenticated: (profile: AspirantProfile) => void;
}

const LAST_GMAIL_KEY = 'notutorr_last_gmail';

export const MobileAuthScreen: React.FC<MobileAuthScreenProps> = ({
  expiredByInactivity = false,
  onAuthenticated,
}) => {
  const [showIntro, setShowIntro] = useState(true);
  const [step, setStep] = useState<'gmail' | 'otp' | 'password'>('gmail');

  const [email, setEmail] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_GMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [fullName, setFullName] = useState('');
  const [isExistingUser, setIsExistingUser] = useState(true);

  // 6-digit OTP boxes
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [autoAbsorbNotice, setAutoAbsorbNotice] = useState<string | null>(null);
  const lastConsumedClipboardRef = useRef<string>('');
  const verifyingRef = useRef<boolean>(false);

  // Password fallback
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingExamProfile, setPendingExamProfile] = useState<AspirantProfile | null>(null);

  // Resend countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  const verifyOtpCode = async (code: string) => {
    if (verifyingRef.current || code.length !== 6) return;
    verifyingRef.current = true;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const { profile, isNewAccount } = await studentAuthService.verifyGmailOtp({
        email: email.trim().toLowerCase(),
        otp: code,
        name: !isExistingUser && fullName.trim() ? fullName.trim() : undefined,
      });
      hapticNotify('success');
      if (isNewAccount || profile.needsExamSelection) {
        setPendingExamProfile(profile);
      } else {
        onAuthenticated(profile);
      }
    } catch (err: any) {
      hapticNotify('error');
      setErrorMsg(err?.message || 'Invalid or expired OTP. Please try again.');
      setOtpDigits(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      verifyingRef.current = false;
      setIsLoading(false);
    }
  };

  // Auto-absorb 6-digit OTP from clipboard when user returns from Gmail app
  useEffect(() => {
    if (step !== 'otp') return;

    const tryAbsorbClipboardOtp = async () => {
      if (verifyingRef.current) return;
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') return;
        const clip = (await navigator.clipboard.readText()) || '';
        const match = clip.match(/\b(\d{6})\b/);
        if (match && match[1] && match[1] !== lastConsumedClipboardRef.current) {
          const code = match[1];
          lastConsumedClipboardRef.current = code;
          setOtpDigits(code.split(''));
          setAutoAbsorbNotice(`OTP ${code} detected automatically — signing you in...`);
          hapticNotify('success');
          verifyOtpCode(code);
        }
      } catch {
        // Clipboard permission denied or unavailable; ignore gracefully
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tryAbsorbClipboardOtp();
      }
    };
    window.addEventListener('focus', tryAbsorbClipboardOtp);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', tryAbsorbClipboardOtp);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [step, email, isExistingUser, fullName]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setErrorMsg('Please enter a valid Gmail address.');
      return;
    }
    setIsLoading(true);
    hapticTap('light');
    try {
      const res = await studentAuthService.sendGmailOtp(cleaned);
      try {
        localStorage.setItem(LAST_GMAIL_KEY, cleaned);
      } catch {
        // ignore
      }
      setIsExistingUser(Boolean(res.isExistingUser));
      setStep('otp');
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(30);
      setAutoAbsorbNotice(null);
      hapticNotify('success');
      window.setTimeout(() => otpRefs.current[0]?.focus(), 160);
    } catch (err: any) {
      hapticNotify('error');
      setErrorMsg(err?.message || 'Unable to send OTP. Please check your Gmail address.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyOtpString = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < digits.length; i++) {
      next[i] = digits[i];
    }
    setOtpDigits(next);
    if (digits.length === 6) {
      verifyOtpCode(digits);
    } else {
      otpRefs.current[Math.min(digits.length, 5)]?.focus();
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      applyOtpString(digits);
      return;
    }
    const next = [...otpDigits];
    next[index] = digits;
    setOtpDigits(next);
    if (digits && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    const joined = next.join('');
    if (joined.length === 6) {
      verifyOtpCode(joined);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter your email/username and password.');
      return;
    }
    setIsLoading(true);
    hapticTap('light');
    try {
      const profile = await studentAuthService.login(identifier.trim(), password);
      hapticNotify('success');
      if (profile.needsExamSelection) {
        setPendingExamProfile(profile);
      } else {
        onAuthenticated(profile);
      }
    } catch (err: any) {
      hapticNotify('error');
      setErrorMsg(err?.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteOnboardingExam = async (choice: ExamSelectionChoice) => {
    if (!pendingExamProfile) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const updated = await studentAuthService.updateExamPreference(choice.examId);
      const nextProfile: AspirantProfile = updated || {
        ...pendingExamProfile,
        targetExam: choice.shortCode,
        needsExamSelection: false,
        examPreferences: {
          activeExam: choice.examId,
          prepMode: 'single',
          enrolledExams: [choice.examId],
        },
      };
      setPendingExamProfile(null);
      onAuthenticated(nextProfile);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save examination selection.');
    } finally {
      setIsLoading(false);
    }
  };

  if (pendingExamProfile) {
    return (
      <ExaminationSelectionScreen
        candidateName={pendingExamProfile.name}
        initialSelectedExamId={pendingExamProfile.examPreferences?.activeExam || null}
        title="Choose Your Target Examination"
        subtitle="Select your examination track to personalize your Notutorr mobile Study Space."
        isLoading={isLoading}
        errorMsg={errorMsg}
        continueLabel="Continue to Study Space"
        backLabel="Sign Out"
        onBack={() => {
          studentAuthService.logout();
          setPendingExamProfile(null);
          setErrorMsg(null);
        }}
        onContinue={handleCompleteOnboardingExam}
      />
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-screen mobile-edtech-grid text-[#0F172A] flex flex-col justify-between pt-safe pb-safe overflow-x-hidden select-none">
      {/* Signature Notutorr 2.65s Cinematic Galaxy & Beam Opening */}
      {showIntro && <AppLaunchIntro onComplete={() => setShowIntro(false)} />}

      {/* TOP DECORATIVE HERO COLLAGE (SuperKalam Onboarding Style) */}
      <div className="relative px-5 pt-6 pb-2 flex flex-col items-center">
        {/* Brand Row */}
        <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#E2E8F0] px-4 py-2 shadow-xs">
          <img
            src={NOTUTORR_LOGO}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
            }}
            alt="Notutorr"
            className="h-7 w-7 rounded-lg object-contain"
          />
          <span className="sprint-heading text-[18px] font-extrabold tracking-tight text-[#2563EB]">
            notutorr
          </span>
        </div>

        {/* Floating Feature Preview Badges + Webapp Heritage Visual */}
        <div className="mt-5 w-full max-w-sm space-y-2.5">
          <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] h-24 shadow-xs">
            <img
              src={officersBannerDome}
              alt="Notutorr UPSC Ecosystem"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent flex items-end p-3">
              <span className="mobile-keep-white text-[11.5px] font-bold tracking-wide text-white">
                Built by Aspirants · Built for Aspirants
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="mobile-card-elevated p-3 -rotate-1 flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold text-[#0F172A] truncate">Prelims Practice</p>
                <p className="text-[10.5px] text-[#64748B] truncate">Daily PYQs &amp; MCQs</p>
              </div>
            </div>
            <div className="mobile-card-elevated p-3 rotate-1 flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold text-[#0F172A] truncate">Notutorr AI</p>
                <p className="text-[10.5px] text-[#64748B] truncate">24/7 Personal Mentor</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bold Hero Headline */}
        <div className="mt-6 text-center max-w-xs">
          <h1 className="sprint-heading text-[30px] font-black leading-[1.12] tracking-tight text-[#0F172A]">
            Crack UPSC with your{' '}
            <span className="text-[#2563EB]">Personal Mentor</span>
          </h1>
          <p className="mt-2 text-[13.5px] font-medium text-[#64748B]">
            One-tap Gmail OTP login — automatically signs you in or creates your account.
          </p>
        </div>
      </div>

      {/* BOTTOM INTERACTIVE AUTH SHEET */}
      <div className="px-5 pb-6 pt-3 w-full max-w-md mx-auto">
        {expiredByInactivity && (
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 text-[12.5px] font-medium text-[#92400E]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Session expired due to inactivity. Sign in again to continue.
          </div>
        )}

        {errorMsg && (
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#B91C1C]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mobile-card-elevated p-5 shadow-[0_12px_32px_-10px_rgba(15,23,42,0.1)]">
          <AnimatePresence mode="wait">
            {step === 'gmail' && (
              <motion.form
                key="gmail-step"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.18 }}
                onSubmit={handleSendOtp}
                className="space-y-3.5"
              >
                <div>
                  <label className="block text-[12px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Gmail Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#64748B]" />
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      required
                      className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] pl-11 pr-4 py-3.5 text-[15px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#2563EB]/10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="sprint-press flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] py-3.5 sprint-heading text-[15.5px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(37,99,235,0.5)] disabled:opacity-60"
                >
                  {isLoading ? 'Sending OTP...' : 'Continue with Gmail OTP'}
                  {!isLoading && <ArrowRight className="h-4.5 w-4.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    setErrorMsg(null);
                    setStep('password');
                  }}
                  className="w-full py-2 text-center text-[13.5px] font-bold text-[#2563EB]"
                >
                  Login with Password instead
                </button>
              </motion.form>
            )}

            {step === 'otp' && (
              <motion.div
                key="otp-step"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap('light');
                      setErrorMsg(null);
                      setStep('gmail');
                    }}
                    className="inline-flex items-center gap-1 text-[13px] font-bold text-[#64748B]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Change Gmail
                  </button>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#2563EB]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {isExistingUser ? 'Sign In' : 'New Account'}
                  </span>
                </div>

                <div>
                  <h2 className="sprint-heading text-[18px] font-extrabold text-[#0F172A]">
                    Enter 6-digit OTP
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                    Sent to <span className="font-bold text-[#0F172A]">{email}</span>. Copy the OTP from Gmail and return here — the app absorbs it automatically!
                  </p>
                </div>

                {!isExistingUser && (
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your Full Name (optional)"
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-[14px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                )}

                {autoAbsorbNotice && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2 text-[12px] font-bold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {autoAbsorbNotice}
                  </div>
                )}

                {/* 6 Individual OTP Boxes */}
                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={idx === 0 ? 6 : 1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={(e) => {
                        e.preventDefault();
                        applyOtpString(e.clipboardData.getData('text'));
                      }}
                      className="h-13 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] text-center sprint-heading text-[22px] font-black text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#2563EB]/15"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isLoading || otpDigits.join('').length !== 6}
                  onClick={() => verifyOtpCode(otpDigits.join(''))}
                  className="sprint-press w-full rounded-2xl bg-[#2563EB] py-3.5 sprint-heading text-[15px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(37,99,235,0.45)] disabled:opacity-50"
                >
                  {isLoading
                    ? 'Verifying & Signing In...'
                    : isExistingUser
                    ? 'Verify & Sign In'
                    : 'Verify & Create Account'}
                </button>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isLoading}
                    onClick={() => handleSendOtp()}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#2563EB] disabled:text-[#94A3B8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'password' && (
              <motion.form
                key="password-step"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
                onSubmit={handlePasswordLogin}
                className="space-y-3.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    hapticTap('light');
                    setErrorMsg(null);
                    setStep('gmail');
                  }}
                  className="inline-flex items-center gap-1 text-[13px] font-bold text-[#64748B]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Gmail OTP
                </button>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#64748B]" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Gmail, username, or mobile"
                    required
                    className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] pl-11 pr-4 py-3 text-[14.5px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#64748B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] pl-11 pr-11 py-3 text-[14.5px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="sprint-press w-full rounded-2xl bg-[#2563EB] py-3.5 sprint-heading text-[15px] font-bold text-white shadow-[0_8px_20px_-4px_rgba(37,99,235,0.45)] disabled:opacity-60"
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-3 text-center text-[11.5px] text-[#94A3B8]">
          By continuing, you agree to Notutorr&apos;s Terms &amp; Privacy Policy.
        </p>
      </div>
    </div>
  );
};
