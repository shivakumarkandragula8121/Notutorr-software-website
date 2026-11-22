import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { UPSCNotificationsSection } from './UPSCNotificationsSection';

interface UPSCNotificationsViewProps {
  onBack: () => void;
}

export const UPSCNotificationsView: React.FC<UPSCNotificationsViewProps> = ({ onBack }) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          title="Return to Study Plan Landing Page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Study Plan</span>
        </button>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          Module 1 of 6
        </span>
      </div>

      {/* Render Full Notifications Section */}
      <UPSCNotificationsSection />
    </div>
  );
};
