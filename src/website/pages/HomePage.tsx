import React from 'react';
import { WebsiteNavbar } from '../components/WebsiteNavbar';
import { HeroSection } from '../components/HeroSection';
import { EcosystemSection } from '../components/EcosystemSection';
import { ProductShowcase } from '../components/ProductShowcase';
import { NotebookSection } from '../components/NotebookSection';
import { LearningSection } from '../components/LearningSection';
import { PracticeSection } from '../components/PracticeSection';
import { AiSection } from '../components/AiSection';
import { JourneySection } from '../components/JourneySection';
import { WhyNotutorrSection } from '../components/WhyNotutorrSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { PricingSection } from '../components/PricingSection';
import { CompanyStorySection } from '../components/CompanyStorySection';
import { DownloadCtaSection } from '../components/DownloadCtaSection';
import { WebsiteFooter } from '../components/WebsiteFooter';

interface HomePageProps {
  onNavigate?: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate = () => {} }) => {
  const handleLaunchApp = () => onNavigate('/app');
  return (
    <div className="min-h-screen bg-[#101319] text-[#F4F7FC] selection:bg-[#008C95]/30 selection:text-white">
      {/* 1. Global Navigation */}
      <WebsiteNavbar onNavigate={onNavigate} />

      {/* 2. Hero: UPSC preparation, reimagined */}
      <HeroSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 3. Connected Product Ecosystem */}
      <EcosystemSection onNavigate={onNavigate} />

      {/* 4. Large Desktop Software Demonstration */}
      <ProductShowcase onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 5. Notebook Showcase */}
      <NotebookSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 6. Learning Workspace */}
      <LearningSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 7. Practice and Assessment */}
      <PracticeSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 8. AI-Powered Assistance */}
      <AiSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 9. Complete UPSC Preparation Journey */}
      <JourneySection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      {/* 10. Why Notutorr Comparison */}
      <WhyNotutorrSection />

      {/* 11. Genuine Student Experiences */}
      <TestimonialsSection />

      {/* 12. Transparent Pricing */}
      <PricingSection onNavigate={onNavigate} />

      {/* 13. Company Story */}
      <CompanyStorySection />

      {/* 14. Final Download CTA */}
      <DownloadCtaSection onNavigate={onNavigate} />

      {/* 15. Premium Footer */}
      <WebsiteFooter onNavigate={onNavigate} />
    </div>
  );
};
