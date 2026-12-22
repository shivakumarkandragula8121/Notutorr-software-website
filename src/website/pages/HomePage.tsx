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
    <div className="min-h-screen notutorr-site">
      {/* 1. Global Navigation */}
      <WebsiteNavbar currentPath="/" onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />

      <main>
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
        <DownloadCtaSection onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />
      </main>

      {/* 15. Footer */}
      <WebsiteFooter onNavigate={onNavigate} onLaunchApp={handleLaunchApp} />
    </div>
  );
};
