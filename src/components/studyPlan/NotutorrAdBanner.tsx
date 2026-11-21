import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  X,
  GraduationCap,
  CheckCircle,
} from 'lucide-react';

interface NotutorrAdBannerProps {
  onEnrollClick?: () => void;
}

export const NotutorrAdBanner: React.FC<NotutorrAdBannerProps> = ({ onEnrollClick }) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [showEnrolledToast, setShowEnrolledToast] = useState(false);

  if (isDismissed) {
    return (
      <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/70 rounded-xl text-xs text-[#1E3A8A]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#2563EB]" />
          <span className="font-semibold">Special Offer:</span>
          <span>Notutorr CSE 2027 Super-50 Mentorship Batch admissions are open.</span>
        </div>
        <button
          onClick={() => setIsDismissed(false)}
          className="text-xs font-semibold text-[#2563EB] hover:underline"
        >
          View Banner
        </button>
      </div>
    );
  }

  const handleEnroll = () => {
    if (onEnrollClick) {
      onEnrollClick();
    } else {
      setShowEnrolledToast(true);
      setTimeout(() => setShowEnrolledToast(false), 4000);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A2540] text-white border border-slate-700/60 shadow-md">
      {/* Subtle decorative background glow & grid lines */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute left-1/3 -bottom-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Close button */}
      <button
        onClick={() => setIsDismissed(true)}
        className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-md transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
        {/* Left Column: Offer Details */}
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 font-semibold tracking-wide uppercase text-[10px]">
              <Sparkles className="w-3 h-3 text-blue-400" />
              Notutorr IAS CSE 2027
            </span>
            <span className="text-slate-400 text-xs hidden sm:inline">•</span>
            <span className="text-slate-300 text-xs font-medium hidden sm:inline flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
              Top Ranker Guided Mentorship
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
            Super-50 Intensive Mentorship &amp; Daily GS Evaluation
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Elevate your preparation with 1-on-1 personalized strategy blueprints, 48-hour mains answer evaluation, and high-yield Prelims-cum-Mains test series.
          </p>

          {/* Key Bullet Features */}
          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 pt-1 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              Daily Answer Evaluation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              Personal Mentor Calls
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              Complete Syllabus Tracking
            </span>
          </div>
        </div>

        {/* Right Column: CTA & Pricing Badge */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0">
          <div className="text-left lg:text-right">
            <div className="text-[11px] text-blue-300 font-medium">Early Bird Scholar Grant</div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-extrabold text-white">Flat 30% OFF</span>
              <span className="text-xs text-slate-400 line-through">₹24,999</span>
            </div>
            <div className="text-[10px] text-slate-400">Coupon Code: <span className="text-amber-300 font-mono font-bold">NOTUTORR2027</span></div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleEnroll}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-sm active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Enroll Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {showEnrolledToast && (
        <div className="bg-emerald-600 text-white text-xs px-4 py-2 text-center font-medium flex items-center justify-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4" />
          Scholar coupon NOTUTORR2027 copied! Academic Counselor will connect with you within 2 business hours.
        </div>
      )}
    </div>
  );
};
