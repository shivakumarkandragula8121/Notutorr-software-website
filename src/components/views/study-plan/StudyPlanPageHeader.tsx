import React, { useState, useEffect } from 'react';
import { adminService, DEFAULT_ADMIN_CONFIG } from '../../../services/adminService';
import { StudyPlanPageKey, StudyPlanPageHeadingConfig } from '../../../types/admin';

interface StudyPlanPageHeaderProps {
  pageKey: StudyPlanPageKey;
  icon: React.ReactNode;
  iconBgClass?: string;
}

export const StudyPlanPageHeader: React.FC<StudyPlanPageHeaderProps> = ({
  pageKey,
  icon,
  iconBgClass = 'bg-blue-100 text-blue-600',
}) => {
  const getHeading = (): StudyPlanPageHeadingConfig => {
    const fallback = DEFAULT_ADMIN_CONFIG.studyPlan.pageHeadings![pageKey];
    const custom = adminService.getConfig().studyPlan?.pageHeadings?.[pageKey];
    return {
      title: custom?.title || fallback.title,
      subtitle: custom?.subtitle || fallback.subtitle,
      bgColor: custom?.bgColor || fallback.bgColor,
      textColor: custom?.textColor || fallback.textColor,
      bgImageUrl: custom?.bgImageUrl || '',
    };
  };

  const [heading, setHeading] = useState<StudyPlanPageHeadingConfig>(() => getHeading());

  useEffect(() => {
    const handleSync = () => setHeading(getHeading());
    window.addEventListener('notutorr:admin_updated', handleSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleSync);
  }, [pageKey]);

  const hasBgImage = Boolean(heading.bgImageUrl && heading.bgImageUrl.trim().length > 0);

  return (
    <div
      style={{
        backgroundColor: heading.bgColor,
        color: heading.textColor,
        ...(hasBgImage
          ? {
              backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.55)), url(${heading.bgImageUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : {}),
      }}
      className="relative flex items-center gap-4 p-6 rounded-3xl border border-[#E8E5DF] shadow-[0_4px_14px_rgba(0,0,0,0.03)] overflow-hidden transition-all"
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${iconBgClass}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <h1
          style={{ color: hasBgImage ? '#FFFFFF' : heading.textColor }}
          className="text-xl sm:text-2xl font-bold tracking-tight"
        >
          {heading.title}
        </h1>
        <p
          style={{ color: hasBgImage ? 'rgba(255,255,255,0.88)' : heading.textColor, opacity: hasBgImage ? 1 : 0.72 }}
          className="text-xs mt-0.5 font-medium"
        >
          {heading.subtitle}
        </p>
      </div>
    </div>
  );
};
