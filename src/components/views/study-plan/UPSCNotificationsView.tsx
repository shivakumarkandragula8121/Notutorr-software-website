import React, { useState, useEffect } from 'react';
import { ArrowLeft, Bell } from 'lucide-react';
import { ModuleHeaderBanner } from '../../layout/ModuleHeaderBanner';
import { STUDY_PLAN_BANNER, STUDY_PLAN_BANNER_PUBLIC } from '../../../assets';
import { UPSCNotificationsSection } from './UPSCNotificationsSection';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { adminService } from '../../../services/adminService';

interface UPSCNotificationsViewProps {
  onBack: () => void;
}

export const UPSCNotificationsView: React.FC<UPSCNotificationsViewProps> = ({ onBack }) => {
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().studyPlan.bannerUrl || STUDY_PLAN_BANNER;
  });

  useEffect(() => {
    const handleUpdate = () => {
      setBannerUrl(adminService.getConfig().studyPlan.bannerUrl || STUDY_PLAN_BANNER);
    };
    window.addEventListener('notutorr:admin_updated', handleUpdate);
    return () => window.removeEventListener('notutorr:admin_updated', handleUpdate);
  }, []);

  return (
    <div className="w-full min-h-full flex flex-col select-none animate-in fade-in duration-200">
      {/* 1. TOP ATTACHED 175PX HERO BANNER WITH INTEGRATED BACK BUTTON */}
      <div className="relative w-full shrink-0">
        <ModuleHeaderBanner
          title="UPSC Notifications"
          badgeText="UPSC CSE 2027 · Official Circulars"
          badgeIcon={Bell}
          badgeBgColor="bg-rose-50/95"
          badgeTextColor="text-rose-800"
          subtitle="Official examination circulars, eligibility updates, and public notices."
          bannerImage={bannerUrl}
          fallbackImage={STUDY_PLAN_BANNER_PUBLIC}
          imageAlt="UPSC Notifications Banner"
        />

        {/* Back to Study Plan Navigation Button */}
        <div className="absolute top-4 left-4 sm:top-5 sm:left-6 z-10">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 text-xs font-bold shadow-md hover:shadow-lg border border-white/80 backdrop-blur-md transition-all cursor-pointer active:scale-95"
            title="Return to Study Plan Landing Page"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-slate-600 group-hover:text-slate-900" />
            <span>Back to Study Plan</span>
          </button>
        </div>
      </div>

      {/* 2. NOTIFICATIONS TABLE CONTENT */}
      <div className="flex-1 w-full pt-4 sm:pt-6">
        <UPSCNotificationsSection />
      </div>

      {/* 3. NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-8"
        text="Notutorr IAS Academy · UPSC Official Notifications & Circulars"
      />
    </div>
  );
};
