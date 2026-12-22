import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Phone, User, ShieldCheck, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Copy } from 'lucide-react';
import { NOTUTORR_LOGO, NOTUTORR_LOGO_FALLBACK, AUTH_GALAXY_BG, AUTH_GALAXY_BG_PUBLIC } from '../../assets';
import { AspirantProfile } from '../../types';
import { studentAuthService } from '../../services/studentAuthService';
import { ExaminationSelectionScreen, ExamSelectionChoice } from './ExaminationSelectionScreen';

const TWINKLE_STARS: Array<{ top: string; left: string; size: number; delay: string; duration: string }> = [
  { top: '10%', left: '14%', size: 2, delay: '0.1s', duration: '2.6s' },
  { top: '16%', left: '28%', size: 3, delay: '0.8s', duration: '3.2s' },
  { top: '9%', left: '49%', size: 2, delay: '0.4s', duration: '2.4s' },
  { top: '14%', left: '72%', size: 3, delay: '1.1s', duration: '3.0s' },
  { top: '22%', left: '86%', size: 2, delay: '0.3s', duration: '2.9s' },
  { top: '28%', left: '19%', size: 2, delay: '1.4s', duration: '3.4s' },
  { top: '24%', left: '61%', size: 3, delay: '0.6s', duration: '2.5s' },
  { top: '36%', left: '37%', size: 2, delay: '0.9s', duration: '3.1s' },
  { top: '33%', left: '79%', size: 2, delay: '0.2s', duration: '2.7s' },
  { top: '44%', left: '12%', size: 2, delay: '1.2s', duration: '3.3s' },
  { top: '42%', left: '53%', size: 2, delay: '0.5s', duration: '2.8s' },
  { top: '49%', left: '91%', size: 2, delay: '1.0s', duration: '3.0s' },
];

interface StudentAuthScreenProps {
  expiredByInactivity?: boolean;
  onAuthenticated: (profile: AspirantProfile) => void;
}

function detectInitialAuthMode(): 'login' | 'register' {
  if (typeof window === 'undefined') return 'login';
  const p = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const action = (params.get('action') || params.get('mode') || params.get('auth') || '').toLowerCase();
  if (
    action === 'register' ||
    action === 'signup' ||
    params.get('register') === '1' ||
    params.get('signup') === '1' ||
    p === '/register' ||
    p.startsWith('/register/') ||
    p === '/signup' ||
    p.startsWith('/signup/') ||
    p === '/create-account' ||
    hash.includes('register') ||
    hash.includes('signup')
  ) {
    return 'register';
  }
  return 'login';
}

export const StudentAuthScreen: React.FC<StudentAuthScreenProps> = ({
  expiredByInactivity = false,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(() => detectInitialAuthMode());
  const [bgSrc, setBgSrc] = useState<string>(AUTH_GALAXY_BG);
  const [introStage, setIntroStage] = useState<'playing' | 'fading' | 'done'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'done';
    }
    return 'playing';
  });

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [promptExamOnSignIn, setPromptExamOnSignIn] = useState(false);
  const promptExamOnSignInRef = React.useRef(false);
  promptExamOnSignInRef.current = promptExamOnSignIn;

  // Register fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [targetYear, setTargetYear] = useState(2027);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerStep, setRegisterStep] = useState<'details' | 'select-exam'>('details');
  const [pendingOnboardingProfile, setPendingOnboardingProfile] = useState<AspirantProfile | null>(null);

  // Forgot password fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string>(() =>
    String((import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '').trim()
  );
  const [googleConfigLoaded, setGoogleConfigLoaded] = useState(false);
  const [showGmailOtpModal, setShowGmailOtpModal] = useState(false);
  const [gmailOtpStep, setGmailOtpStep] = useState<'email' | 'otp'>('email');
  const [gmailOtpEmail, setGmailOtpEmail] = useState('');
  const [gmailOtpCode, setGmailOtpCode] = useState('');
  const [gmailOtpName, setGmailOtpName] = useState('');
  const [gmailOtpIsExisting, setGmailOtpIsExisting] = useState(true);
  const [gmailOtpInfo, setGmailOtpInfo] = useState<string | null>(null);
  const [gmailOtpError, setGmailOtpError] = useState<string | null>(null);
  const [gmailOtpSending, setGmailOtpSending] = useState(false);
  const [gmailOtpCooldown, setGmailOtpCooldown] = useState(0);
  const [registeredProfile, setRegisteredProfile] = useState<AspirantProfile | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (gmailOtpCooldown <= 0) return;
    const t = window.setTimeout(() => setGmailOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [gmailOtpCooldown]);

  // Load Google OAuth Client ID dynamically from server runtime config (supports Hostinger env vars without rebuild)
  useEffect(() => {
    let active = true;
    studentAuthService
      .getGoogleConfig()
      .then((cfg) => {
        if (!active) return;
        if (cfg.clientId) setGoogleClientId(cfg.clientId);
      })
      .finally(() => {
        if (active) setGoogleConfigLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const ensureGoogleGsiLoaded = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') return reject(new Error('Window unavailable'));
      const existing = (window as any).google;
      if (existing?.accounts?.oauth2 || existing?.accounts?.id) {
        return resolve(existing);
      }
      let script = document.querySelector<HTMLScriptElement>('script[src*="accounts.google.com/gsi/client"]');
      const waitReady = () => {
        const started = Date.now();
        const timer = window.setInterval(() => {
          const g = (window as any).google;
          if (g?.accounts?.oauth2 || g?.accounts?.id) {
            window.clearInterval(timer);
            resolve(g);
          } else if (Date.now() - started > 6000) {
            window.clearInterval(timer);
            reject(new Error('Google Sign-In service did not load. Please check your internet connection or ad blocker.'));
          }
        }, 120);
      };
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onerror = () => reject(new Error('Unable to load Google Sign-In script.'));
        document.head.appendChild(script);
      }
      waitReady();
    });
  };

  // Auto-surface Google One Tap account selector for already-signed-in Gmail accounts once intro finishes
  useEffect(() => {
    if (introStage !== 'done' || !googleClientId || mode === 'forgot' || pendingOnboardingProfile || registeredProfile) {
      return;
    }
    let cancelled = false;
    ensureGoogleGsiLoaded()
      .then((g) => {
        if (cancelled || !g?.accounts?.id) return;
        g.accounts.id.initialize({
          client_id: googleClientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: true,
          callback: async (response: any) => {
            if (!response?.credential || cancelled) return;
            setIsLoading(true);
            setErrorMsg(null);
            try {
              const profile = await studentAuthService.loginWithGoogle({ idToken: response.credential });
              if (profile.needsExamSelection || promptExamOnSignInRef.current) {
                setPendingOnboardingProfile(profile);
              } else {
                onAuthenticated(profile);
              }
            } catch (err: any) {
              setErrorMsg(err?.message || 'Google sign-in failed.');
            } finally {
              setIsLoading(false);
            }
          },
        });
        g.accounts.id.prompt();
      })
      .catch(() => {
        // Non-fatal: user can still click Continue with Google button
      });
    return () => {
      cancelled = true;
      try {
        (window as any).google?.accounts?.id?.cancel?.();
      } catch {
        // ignore
      }
    };
  }, [introStage, googleClientId, mode, pendingOnboardingProfile, registeredProfile]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.onerror = () => setBgSrc(AUTH_GALAXY_BG_PUBLIC);
    img.src = AUTH_GALAXY_BG;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIntroStage('done');
      return;
    }

    const fadeTimer = window.setTimeout(() => setIntroStage('fading'), 2150);
    const doneTimer = window.setTimeout(() => setIntroStage('done'), 2650);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter your username, email, or mobile number and password.');
      return;
    }
    setIsLoading(true);
    try {
      const profile = await studentAuthService.login(identifier.trim(), password);
      if (profile.needsExamSelection || promptExamOnSignIn) {
        setPendingOnboardingProfile(profile);
      } else {
        onAuthenticated(profile);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMsg('Please enter your email address or mobile number.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Password and Confirm Password do not match.');
      return;
    }

    setRegisterStep('select-exam');
  };

  const handleCompleteRegistrationWithExam = async (choice: ExamSelectionChoice) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const profile = await studentAuthService.register({
        name: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        username: username.trim() || undefined,
        password,
        targetYear,
        targetExam: choice.shortCode,
      });
      setRegisterStep('details');
      setRegisteredProfile(profile);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteOnboardingExam = async (choice: ExamSelectionChoice) => {
    if (!pendingOnboardingProfile) return;
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const updated = await studentAuthService.updateExamPreference(choice.examId);
      const nextProfile: AspirantProfile = updated || {
        ...pendingOnboardingProfile,
        targetExam: choice.shortCode,
        needsExamSelection: false,
        examPreferences: {
          activeExam: choice.examId,
          prepMode: 'single',
          enrolledExams: [choice.examId],
        },
      };
      setPendingOnboardingProfile(null);
      onAuthenticated(nextProfile);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save your examination preference.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setForgotSuccessMsg(null);
    const cleaned = forgotEmail.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await studentAuthService.forgotPassword(cleaned);
      setForgotSuccessMsg(
        res.message ||
          'If an account exists for that email, a temporary login credential has been sent to your registered email.'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to process password recovery request.');
    } finally {
      setIsLoading(false);
    }
  };

  const openGmailOtpModal = () => {
    setErrorMsg(null);
    setGmailOtpError(null);
    setGmailOtpInfo(null);
    setGmailOtpCode('');
    setGmailOtpStep('email');
    if (identifier.includes('@') && !gmailOtpEmail) {
      setGmailOtpEmail(identifier.trim());
    } else if (email.includes('@') && !gmailOtpEmail) {
      setGmailOtpEmail(email.trim());
    }
    setShowGmailOtpModal(true);
  };

  const handleSendGmailOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = gmailOtpEmail.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setGmailOtpError('Please enter a valid Gmail address (e.g. yourname@gmail.com).');
      return;
    }
    setGmailOtpSending(true);
    setGmailOtpError(null);
    setGmailOtpInfo(null);
    try {
      const res = await studentAuthService.sendGmailOtp(cleaned);
      setGmailOtpEmail(cleaned);
      setGmailOtpIsExisting(Boolean(res.isExistingUser));
      setGmailOtpStep('otp');
      setGmailOtpCooldown(30);
      setGmailOtpInfo(
        res.message || `6-digit OTP sent to ${cleaned}. Check your Gmail inbox (and spam folder).`
      );
    } catch (err: any) {
      setGmailOtpError(err?.message || 'Unable to send OTP to this Gmail. Please try again.');
    } finally {
      setGmailOtpSending(false);
    }
  };

  const handleVerifyGmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = gmailOtpCode.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setGmailOtpError('Please enter the complete 6-digit OTP sent to your Gmail.');
      return;
    }
    setGmailOtpSending(true);
    setGmailOtpError(null);
    try {
      const { profile } = await studentAuthService.verifyGmailOtp({
        email: gmailOtpEmail.trim().toLowerCase(),
        otp: cleanOtp,
        name: !gmailOtpIsExisting && gmailOtpName.trim() ? gmailOtpName.trim() : undefined,
      });
      setShowGmailOtpModal(false);
      if (profile.needsExamSelection || promptExamOnSignInRef.current) {
        setPendingOnboardingProfile(profile);
      } else {
        onAuthenticated(profile);
      }
    } catch (err: any) {
      setGmailOtpError(err?.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setGmailOtpSending(false);
    }
  };

  const handleGoogleButtonClick = async () => {
    setErrorMsg(null);
    let activeClientId = googleClientId;
    if (!activeClientId && !googleConfigLoaded) {
      const cfg = await studentAuthService.getGoogleConfig();
      activeClientId = cfg.clientId;
      if (cfg.clientId) setGoogleClientId(cfg.clientId);
      setGoogleConfigLoaded(true);
    }

    if (!activeClientId) {
      openGmailOtpModal();
      return;
    }

    setIsLoading(true);
    try {
      const g = await ensureGoogleGsiLoaded();
      if (g?.accounts?.oauth2) {
        const tokenClient = g.accounts.oauth2.initTokenClient({
          client_id: activeClientId,
          scope: 'email profile openid',
          prompt: 'select_account',
          callback: async (tokenResponse: any) => {
            if (tokenResponse?.error || !tokenResponse?.access_token) {
              setIsLoading(false);
              if (tokenResponse?.error !== 'access_denied') {
                setErrorMsg('Google sign-in was cancelled or could not be completed.');
              }
              return;
            }
            try {
              const profile = await studentAuthService.loginWithGoogle({
                accessToken: tokenResponse.access_token,
              });
              if (profile.needsExamSelection || promptExamOnSignInRef.current) {
                setPendingOnboardingProfile(profile);
              } else {
                onAuthenticated(profile);
              }
            } catch (err: any) {
              setErrorMsg(err?.message || 'Google sign-in failed.');
            } finally {
              setIsLoading(false);
            }
          },
          error_callback: () => {
            setIsLoading(false);
          },
        });
        tokenClient.requestAccessToken();
        return;
      }

      if (g?.accounts?.id) {
        g.accounts.id.initialize({
          client_id: activeClientId,
          callback: async (response: any) => {
            if (!response?.credential) {
              setIsLoading(false);
              return;
            }
            try {
              const profile = await studentAuthService.loginWithGoogle({ idToken: response.credential });
              if (profile.needsExamSelection || promptExamOnSignInRef.current) {
                setPendingOnboardingProfile(profile);
              } else {
                onAuthenticated(profile);
              }
            } catch (err: any) {
              setErrorMsg(err?.message || 'Google sign-in failed.');
            } finally {
              setIsLoading(false);
            }
          },
        });
        g.accounts.id.prompt();
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setErrorMsg('Google Sign-In could not initialize in this browser. Please allow popups and try again.');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err?.message || 'Unable to connect to Google Sign-In.');
    }
  };

  if (pendingOnboardingProfile) {
    return (
      <ExaminationSelectionScreen
        candidateName={pendingOnboardingProfile.name}
        initialSelectedExamId={pendingOnboardingProfile.examPreferences?.activeExam || null}
        title="Choose Your Target Examination"
        subtitle="Select the examination you are preparing for. Notutorr will configure your personalized Study Space immediately."
        isLoading={isLoading}
        errorMsg={errorMsg}
        continueLabel="Continue to Study Space"
        backLabel="Sign Out"
        onBack={() => {
          studentAuthService.logout();
          setPendingOnboardingProfile(null);
          setErrorMsg(null);
        }}
        onContinue={handleCompleteOnboardingExam}
      />
    );
  }

  if (mode === 'register' && registerStep === 'select-exam' && !registeredProfile) {
    return (
      <ExaminationSelectionScreen
        candidateName={fullName.trim() || undefined}
        title="Select Your Target Examination"
        subtitle="Step 2 of 2 — Pick ONE examination track to personalize your Study Plan, Learning Space, Current Affairs, and Assessments."
        isLoading={isLoading}
        errorMsg={errorMsg}
        continueLabel="Continue & Create Account"
        backLabel="Back to Details"
        onBack={() => {
          setRegisterStep('details');
          setErrorMsg(null);
        }}
        onContinue={handleCompleteRegistrationWithExam}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] w-screen bg-[#050C1C] flex items-center justify-center p-4 sm:p-6 pt-safe pb-safe text-[#F4F7FC] select-none relative overflow-x-hidden overflow-y-auto">
      {/* Persistent Full-Screen Galaxy & Mountain Landscape Background */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 w-screen h-screen pointer-events-none ${introStage !== 'done' ? 'auth-galaxy-intro' : ''}`}
        style={{
          backgroundImage: `url("${bgSrc}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      {/* Subtle Dark Navy Readability Overlay preserving starry sky and mountain horizon */}
      <div
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen pointer-events-none bg-gradient-to-b from-[#040B1A]/45 via-[#071226]/38 to-[#040B1A]/62"
      />
      {/* Gentle Upper-Sky Twinkling Stars */}
      <div aria-hidden="true" className="fixed inset-0 w-screen h-screen pointer-events-none overflow-hidden">
        {TWINKLE_STARS.map((star, idx) => (
          <span
            key={idx}
            className="auth-star-twinkle absolute rounded-full bg-[#DCEBFF] shadow-[0_0_8px_rgba(147,197,253,0.9)]"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      {/* Cinematic 2.5s Full-Screen Notutorr Logo Introduction Overlay */}
      {introStage !== 'done' && (
        <div
          className={`fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ease-out ${
            introStage === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Centered Beam + Halo + Pulse + Official Notutorr Logo */}
          <div className="relative flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60">
            {/* Vertical Blue-White Beam Behind Logo */}
            <div
              className="auth-beam-rise absolute -top-24 bottom-2 w-24 sm:w-28 rounded-full blur-2xl pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(191,219,254,0.02) 0%, rgba(125,211,252,0.52) 48%, rgba(37,99,235,0.28) 82%, rgba(5,12,28,0) 100%)',
              }}
            />
            {/* Illuminated Halo */}
            <div
              className="auth-beam-rise absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full blur-xl pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(224,242,254,0.5) 0%, rgba(56,189,248,0.26) 45%, rgba(22,119,248,0) 75%)',
              }}
            />
            {/* Outward Expanding Light Pulse */}
            <div className="auth-pulse-ring absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-[#7DD3FC]/65 shadow-[0_0_28px_rgba(56,189,248,0.55)] pointer-events-none" />

            {/* Official Notutorr Logo */}
            <div className="auth-logo-emerge relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#071329]/75 border border-[#7DD3FC]/45 shadow-[0_0_40px_rgba(22,119,248,0.5)] backdrop-blur-md p-2.5 flex items-center justify-center">
              <img
                src={NOTUTORR_LOGO}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                }}
                alt="NOTUTORR"
                className="w-full h-full object-contain rounded-2xl"
              />
            </div>
          </div>

          {/* Stage 3 Tagline */}
          <p className="auth-tagline-reveal mt-4 text-sm sm:text-base md:text-lg font-medium tracking-wide text-[#F4F8FF] drop-shadow-[0_2px_14px_rgba(8,24,56,0.9)]">
            Built by Aspirants Built for Aspirants.
          </p>
        </div>
      )}

      {/* Centered Translucent Dark Navy Glassmorphism Authentication Card */}
      {introStage !== 'playing' && (
        <div
          className={`auth-card-enter w-full max-w-md bg-[#091429]/78 backdrop-blur-xl rounded-2xl border border-[#3294FF]/30 shadow-[0_24px_80px_rgba(3,9,22,0.85)] overflow-hidden relative z-10 my-4 transition-opacity duration-500 ${
            introStage === 'fading' ? 'opacity-95' : 'opacity-100'
          }`}
        >
          {/* Header */}
          <div className="px-7 pt-6 pb-5 text-center border-b border-[#3294FF]/20 bg-[#071124]/60">
            <div className="w-14 h-14 mx-auto rounded-2xl overflow-hidden shadow-[0_0_24px_rgba(22,119,248,0.35)] border border-[#3294FF]/35 mb-3 bg-[#091429]/90 p-1">
              <img
                src={NOTUTORR_LOGO}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
                }}
                alt="NOTUTORR IAS"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-[#F4F7FC]">NOTUTORR</h1>
            <p className="text-xs text-[#A9BEDB] mt-1">
              {mode === 'forgot' ? 'Account Recovery & Password Reset' : 'The Learning Ecosystem'}
            </p>

            {/* Tabs */}
            {mode !== 'forgot' && (
              <div className="mt-5 grid grid-cols-2 gap-1.5 bg-[#060E20]/80 p-1 rounded-xl border border-[#3294FF]/25">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setRegisterStep('details');
                    setErrorMsg(null);
                    setForgotSuccessMsg(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] text-white shadow'
                      : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setRegisterStep('details');
                    setErrorMsg(null);
                    setForgotSuccessMsg(null);
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] text-white shadow'
                      : 'text-[#A6B1C2] hover:text-[#F4F7FC]'
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          <div className="p-7">
            {expiredByInactivity && (
              <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-200 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  You were automatically logged out after <strong>7 days of inactivity</strong>. Please sign in again to continue.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 flex items-start gap-2.5 text-rose-200 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {forgotSuccessMsg && mode === 'forgot' && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/35 flex items-start gap-2.5 text-emerald-200 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{forgotSuccessMsg}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1.5">
                    Username, Email, or Mobile Number
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. shiva@gmail.com or 9876543210"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-semibold text-[#B4C6DF]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg(null);
                        setForgotSuccessMsg(null);
                        if (identifier.includes('@')) setForgotEmail(identifier.trim());
                      }}
                      className="text-[11px] font-medium text-[#38BDF8] hover:text-[#7DD3FC] transition-colors cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7F94B4] hover:text-[#F4F7FC] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-[#0C1932]/55 border border-[#3294FF]/20 hover:border-[#38BDF8]/40 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promptExamOnSignIn}
                    onChange={(e) => setPromptExamOnSignIn(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-[#3294FF]/40 bg-[#081226] text-[#0EA5E9] focus:ring-[#38BDF8] accent-[#0EA5E9] cursor-pointer"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold text-[#D6E4F8]">
                      Select or change target examination
                    </span>
                    <span className="block text-[10px] text-[#8AA2C4]">
                      Choose UPSC, APPSC, or TGPSC after signing in
                    </span>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-[0_6px_20px_rgba(22,119,248,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isLoading
                      ? 'Signing in...'
                      : promptExamOnSignIn
                        ? 'Sign In & Select Examination'
                        : 'Sign In to Study Space'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : mode === 'forgot' ? (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-[#A9BEDB] leading-relaxed">
                  Enter your registered email address. We will send you a temporary single-use login credential that expires in 15 minutes.
                </p>
                <div>
                  <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-[0_6px_20px_rgba(22,119,248,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isLoading ? 'Sending Temporary Password...' : 'Send Recovery Credential'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className="w-full py-2 text-xs font-semibold text-[#94B3DB] hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Email & Mobile Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@gmail.com"
                        className="w-full pl-10 pr-3 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                      Mobile Number (WhatsApp)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 9876543210"
                        className="w-full pl-10 pr-3 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                      Username (Optional)
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. shiva_ias"
                      className="w-full px-3 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                      Target Year
                    </label>
                    <select
                      value={targetYear}
                      onChange={(e) => setTargetYear(Number(e.target.value))}
                      className="w-full px-3 py-2.5 bg-[#0C1932]/85 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                    >
                      <option value={2026} className="bg-[#091429]">2026</option>
                      <option value={2027} className="bg-[#091429]">2027</option>
                      <option value={2028} className="bg-[#091429]">2028</option>
                      <option value={2029} className="bg-[#091429]">2029</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                    Password (min 6 chars)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7F94B4] hover:text-[#F4F7FC] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#B4C6DF] mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F94B4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#0C1932]/75 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#7388A8] focus:outline-none focus:border-[#38BDF8] backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7F94B4] hover:text-[#F4F7FC] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-[0_6px_20px_rgba(22,119,248,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue &amp; Select Examination</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {mode !== 'forgot' && (
              <>
                {/* Divider */}
                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#3294FF]/20" />
                  <span className="text-[10px] uppercase tracking-wider text-[#7F94B4] font-semibold">or</span>
                  <div className="h-px flex-1 bg-[#3294FF]/20" />
                </div>

                {/* Continue with Google (Gmail) */}
                <button
                  type="button"
                  onClick={handleGoogleButtonClick}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-[#0C1932]/80 hover:bg-[#142748] border border-[#3294FF]/25 text-[#F4F7FC] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2.5 cursor-pointer backdrop-blur-sm"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.79 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.81-2.4 3.68l3.71 2.88c2.17-2 3.71-4.94 3.71-8.8z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.71-2.88c-1.03.69-2.34 1.1-3.57 1.1-2.86 0-5.29-2.31-6.16-4.91H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                  </svg>
                  <span>{mode === 'login' ? 'Continue with Google (Gmail)' : 'Register with Google (Gmail)'}</span>
                </button>
              </>
            )}

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#8DA2C0]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Auto-locks after 7 days of inactivity for your account security</span>
            </div>
          </div>
        </div>
      )}

      {/* Registration Success & Code Notification Modal */}
      {registeredProfile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#172235] rounded-2xl border border-emerald-500/35 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F4F7FC]">Registration Successful!</h3>
                <p className="text-[11px] text-[#A6B1C2]">
                  Welcome to Notutorr Study Space, {registeredProfile.name}.
                </p>
              </div>
            </div>

            <div className="bg-[#101319] border border-[#293A52] rounded-xl p-4 text-center space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                Your Official Notutorr Registration Code
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-xl font-extrabold tracking-wider text-[#38BDF8]">
                  {registeredProfile.registrationCode || registeredProfile.aspirantId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const code = registeredProfile.registrationCode || registeredProfile.aspirantId;
                    navigator.clipboard?.writeText(code).catch(() => {});
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="p-1.5 rounded-lg bg-[#1B293D] hover:bg-[#293A52] text-[#A6B1C2] hover:text-white transition-colors cursor-pointer"
                  title="Copy Registration Code"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              {copiedCode && (
                <div className="text-[10px] text-emerald-400 font-medium">Copied to clipboard</div>
              )}
            </div>

            <p className="text-[11px] text-[#A6B1C2] leading-relaxed">
              Your welcome notification has been sent{registeredProfile.email && !registeredProfile.email.endsWith('@mobile.notutorr.local') ? ` to ${registeredProfile.email}` : ''}. Keep this code for mentorship and academic support.
            </p>

            <button
              type="button"
              onClick={() => onAuthenticated(registeredProfile)}
              className="w-full py-2.5 px-4 bg-[#1677F8] hover:bg-[#3294FF] text-white rounded-xl text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Notutorr Study Space</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Gmail OTP Verification Modal (Passwordless Sign In / Auto-Create Account) */}
      {showGmailOtpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !gmailOtpSending && setShowGmailOtpModal(false)}
        >
          <div
            className="w-full max-w-sm bg-[#0A1830] rounded-2xl border border-[#3294FF]/30 p-5 space-y-4 shadow-[0_24px_70px_rgba(2,8,23,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#102341] border border-[#3294FF]/30 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F4F7FC]">Continue with Gmail (OTP)</h3>
                <p className="text-[11px] text-[#94A8C7]">
                  {gmailOtpStep === 'email'
                    ? 'Enter your Gmail to sign in or create an account.'
                    : `Enter the 6-digit OTP sent to ${gmailOtpEmail}`}
                </p>
              </div>
            </div>

            {gmailOtpError && (
              <div className="p-2.5 rounded-xl bg-rose-500/12 border border-rose-500/35 flex items-start gap-2 text-rose-300 text-[11px]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{gmailOtpError}</span>
              </div>
            )}

            {gmailOtpInfo && (
              <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 flex items-start gap-2 text-emerald-300 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{gmailOtpInfo}</span>
              </div>
            )}

            {gmailOtpStep === 'email' ? (
              <form onSubmit={handleSendGmailOtp} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8D8F0] mb-1.5">
                    Gmail Address
                  </label>
                  <input
                    type="email"
                    value={gmailOtpEmail}
                    onChange={(e) => setGmailOtpEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    required
                    autoFocus
                    className="w-full px-3.5 py-2.5 bg-[#071124]/90 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#6F86A8] focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={gmailOtpSending}
                    onClick={() => setShowGmailOtpModal(false)}
                    className="flex-1 py-2.5 border border-[#3294FF]/25 rounded-xl text-xs font-semibold text-[#A6B1C2] hover:bg-[#132645] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={gmailOtpSending}
                    className="flex-1 py-2.5 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{gmailOtpSending ? 'Sending...' : 'Send OTP'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyGmailOtp} className="space-y-3">
                {!gmailOtpIsExisting && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#C8D8F0] mb-1">
                      Full Name (New Account)
                    </label>
                    <input
                      type="text"
                      value={gmailOtpName}
                      onChange={(e) => setGmailOtpName(e.target.value)}
                      placeholder="Your Full Name (optional)"
                      className="w-full px-3.5 py-2 bg-[#071124]/90 border border-[#3294FF]/25 rounded-xl text-xs text-[#F4F7FC] placeholder-[#6F86A8] focus:outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-[#C8D8F0]">6-Digit OTP</label>
                    <button
                      type="button"
                      onClick={() => {
                        setGmailOtpStep('email');
                        setGmailOtpError(null);
                        setGmailOtpInfo(null);
                      }}
                      className="text-[10px] font-semibold text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      Change Gmail
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={gmailOtpCode}
                    onChange={(e) => setGmailOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    required
                    autoFocus
                    className="w-full px-3.5 py-2.5 bg-[#071124]/90 border border-[#3294FF]/35 rounded-xl text-center font-mono text-lg font-bold tracking-[0.35em] text-[#38BDF8] placeholder-[#334B6E] focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#8DA2C0]">Expires in 10 minutes</span>
                  <button
                    type="button"
                    disabled={gmailOtpSending || gmailOtpCooldown > 0}
                    onClick={() => handleSendGmailOtp()}
                    className="font-semibold text-[#38BDF8] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {gmailOtpCooldown > 0 ? `Resend in ${gmailOtpCooldown}s` : 'Resend OTP'}
                  </button>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={gmailOtpSending}
                    onClick={() => setShowGmailOtpModal(false)}
                    className="flex-1 py-2.5 border border-[#3294FF]/25 rounded-xl text-xs font-semibold text-[#A6B1C2] hover:bg-[#132645] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={gmailOtpSending || gmailOtpCode.length !== 6}
                    className="flex-1 py-2.5 bg-gradient-to-r from-[#1677F8] to-[#0EA5E9] hover:from-[#2684FF] hover:to-[#22D3EE] disabled:opacity-60 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {gmailOtpSending
                        ? 'Verifying...'
                        : gmailOtpIsExisting
                        ? 'Verify & Sign In'
                        : 'Verify & Create'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
