import React, { useState, useEffect } from 'react';
import {
  TestSeriesService,
  DEFAULT_TEST_SERIES_BANNER,
} from '../../../services/testSeriesService';

interface TestSeriesBannerProps {
  bannerUrl?: string;
}

/**
 * Clean Image Banner for Notutorr Test Series Module.
 * - Large full-width banner image
 * - Rounded corners
 * - Strictly NO text over the banner
 * - NO image upload or image-change buttons on the banner
 * - Fetched dynamically from admin configuration
 */
export const TestSeriesBanner: React.FC<TestSeriesBannerProps> = ({ bannerUrl }) => {
  const [imageSrc, setImageSrc] = useState<string>(() =>
    bannerUrl || TestSeriesService.getBannerImage()
  );

  useEffect(() => {
    if (bannerUrl) {
      setImageSrc(bannerUrl);
    } else {
      setImageSrc(TestSeriesService.getBannerImage());
    }
  }, [bannerUrl]);

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E7EBF0] shadow-2xs bg-[#F7F9FC] select-none transition-all">
      <img
        src={imageSrc}
        onError={() => setImageSrc(DEFAULT_TEST_SERIES_BANNER)}
        alt="Notutorr UPSC Test Series Banner"
        className="w-full h-44 sm:h-56 md:h-64 lg:h-72 object-cover object-center"
      />
    </div>
  );
};
