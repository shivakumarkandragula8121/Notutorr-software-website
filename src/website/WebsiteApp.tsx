import React, { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { ForAspirantsPage } from './pages/ForAspirantsPage';
import { PricingPage } from './pages/PricingPage';
import { CompanyPage } from './pages/CompanyPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DownloadHubPage } from './pages/DownloadHubPage';
import { WindowsDownloadPage } from './pages/WindowsDownloadPage';
import { MacDownloadPage } from './pages/MacDownloadPage';
import { ReleaseNotesPage } from './pages/ReleaseNotesPage';
import { HelpPage } from './pages/HelpPage';
import { InstallationGuidePage } from './pages/InstallationGuidePage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';

interface WebsiteAppProps {
  onLaunchApp?: () => void;
}

const normalizePath = (raw: string): string => {
  if (window.location.hash) {
    const hash = window.location.hash.replace(/^#\/?/, '/');
    return hash || '/';
  }
  let p = raw || '/';
  p = p.replace(/^\/Notutorr-software-website/, '') || '/';
  if (p.length > 1 && p.endsWith('/')) {
    p = p.slice(0, -1);
  }
  return p || '/';
};

export const WebsiteApp: React.FC<WebsiteAppProps> = ({ onLaunchApp }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return normalizePath(window.location.pathname);
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    if (path === '/app') {
      if (onLaunchApp) {
        onLaunchApp();
        return;
      }
    }

    const base = window.location.pathname.startsWith('/Notutorr-software-website')
      ? '/Notutorr-software-website'
      : '';
    const full = `${base}${path}`.replace(/\/+/g, '/');
    window.history.pushState({}, '', full);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  // Route matching
  const renderRoute = () => {
    switch (currentPath) {
      case '/product':
        return <ProductPage onNavigate={navigateTo} />;
      case '/features':
        return <FeaturesPage onNavigate={navigateTo} />;
      case '/for-aspirants':
        return <ForAspirantsPage onNavigate={navigateTo} />;
      case '/pricing':
        return <PricingPage onNavigate={navigateTo} />;
      case '/company':
        return <CompanyPage onNavigate={navigateTo} />;
      case '/about':
        return <AboutPage onNavigate={navigateTo} />;
      case '/contact':
        return <ContactPage onNavigate={navigateTo} />;
      case '/download':
        return <DownloadHubPage onNavigate={navigateTo} />;
      case '/download/windows':
        return <WindowsDownloadPage onNavigate={navigateTo} />;
      case '/download/macos':
        return <MacDownloadPage onNavigate={navigateTo} />;
      case '/release-notes':
        return <ReleaseNotesPage onNavigate={navigateTo} />;
      case '/help':
        return <HelpPage onNavigate={navigateTo} />;
      case '/installation-guide':
        return <InstallationGuidePage onNavigate={navigateTo} />;
      case '/faq':
        return <FaqPage onNavigate={navigateTo} />;
      case '/privacy':
        return <PrivacyPage onNavigate={navigateTo} />;
      case '/terms':
        return <TermsPage onNavigate={navigateTo} />;
      case '/':
      default:
        return <HomePage onNavigate={navigateTo} />;
    }
  };

  return <>{renderRoute()}</>;
};
