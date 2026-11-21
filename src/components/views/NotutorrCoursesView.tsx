import React, { useState } from 'react';
import { LEARNING_SPACE_BANNER, LEARNING_SPACE_BANNER_PUBLIC } from '../../assets';

interface NotutorrCoursesViewProps {
  onEnrollOrOpen?: (courseId: string) => void;
  onUpgradePlan?: () => void;
  userTier?: 'basic' | 'pro' | 'elite';
}

export const NotutorrCoursesView: React.FC<NotutorrCoursesViewProps> = () => {
  const [imageSrc, setImageSrc] = useState<string>(LEARNING_SPACE_BANNER);

  return (
    <div className="w-full min-h-full bg-white select-text animate-in fade-in duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* 1. SELF-LEARNING STUDENT IMAGE BANNER */}
        <section aria-label="Learning Space Banner" className="w-full">
          <div className="w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E7EBF0] shadow-2xs bg-[#F7F9FC]">
            <img
              src={imageSrc}
              onError={() => setImageSrc(LEARNING_SPACE_BANNER_PUBLIC)}
              alt="Self Learning Student - Learning Space Banner"
              className="w-full h-36 sm:h-44 md:h-52 lg:h-60 object-cover object-[center_32%] transition-all duration-300"
            />
          </div>
        </section>

        {/* 2. HORIZONTAL DIVIDER UNDER BANNER */}
        <hr className="border-t border-[#E8EBF0] my-6 sm:my-8 w-full" />

        {/* 3. CLEAN WORKSPACE CANVAS (READY TO BUILD FROM SCRATCH) */}
        <div className="min-h-[300px] w-full" />
      </div>
    </div>
  );
};
