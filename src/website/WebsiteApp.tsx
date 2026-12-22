import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import './website.css';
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
import { HelpPage } from './pages/HelpPage';
import { InstallationGuidePage } from './pages/InstallationGuidePage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { WebsiteNavbar } from './components/WebsiteNavbar';
import { WebsiteFooter } from './components/WebsiteFooter';
import { WebsiteConfigProvider } from './context/WebsiteConfigContext';
import { ArrowLeft, Compass } from 'lucide-react';

interface WebsiteAppProps {
  onLaunchApp?: () => void;
}

interface ParsedRoute {
  pathname: string;
  hash: string;
}

const parseLocation = (rawPath: string, rawHash = ''): ParsedRoute => {
  if (rawHash && rawHash.startsWith('#/')) {
    const cleaned = rawHash.slice(1);
    const [p, h] = cleaned.split('#');
    return { pathname: p || '/', hash: h || '' };
  }
  const [rawP, inlineHash] = (rawPath || '/').split('#');
  let p = rawP.replace(/^\/Notutorr-software-website/, '') || '/';
  if (p.length > 1 && p.endsWith('/')) {
    p = p.slice(0, -1);
  }
  const cleanHash = (inlineHash || rawHash.replace(/^#/, '') || '').trim();
  return { pathname: p || '/', hash: cleanHash };
};

const NotFoundPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => (
  <div className="min-h-screen notutorr-site flex flex-col justify-between">
    <WebsiteNavbar currentPath="/404" onNavigate={onNavigate} />
    <main className="flex-1 flex items-center justify-center px-6 py-28">
      <div className="max-w-lg text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3EE] border border-[#E7E5DF] text-xs font-mono-code font-semibold text-[#007F88]">
          <Compass className="w-3.5 h-3.5" />
          <span>404 · PAGE NOT FOUND</span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B1728] tracking-tight">
          This study route doesn’t exist yet.
        </h1>
        <p className="text-sm sm:text-base text-[#526072] leading-relaxed">
          Let’s take you back to the main Notutorr Study Space overview or open your syllabus modules.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('/')}
            className="nt-btn-primary px-6 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Homepage</span>
          </button>
          <button
            onClick={() => onNavigate('/features')}
            className="px-6 py-3 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-sm font-semibold text-[#0B1728] transition-colors cursor-pointer"
          >
            Explore Capabilities
          </button>
        </div>
      </div>
    </main>
    <WebsiteFooter onNavigate={onNavigate} />
  </div>
);

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Notutorr - The Learning Ecosystem',
  '/product': 'Product | Notutorr - The Learning Ecosystem',
  '/features': 'Features | Notutorr - The Learning Ecosystem',
  '/for-aspirants': 'For Aspirants | Notutorr - The Learning Ecosystem',
  '/pricing': 'Pricing | Notutorr - The Learning Ecosystem',
  '/company': 'Our Vision | Notutorr - The Learning Ecosystem',
  '/about': 'About Notutorr | Notutorr - The Learning Ecosystem',
  '/contact': 'Contact Us | Notutorr - The Learning Ecosystem',
  '/download': 'Download Centre | Notutorr - The Learning Ecosystem',
  '/download/windows': 'Windows Application | Notutorr - The Learning Ecosystem',
  '/download/macos': 'macOS Application | Notutorr - The Learning Ecosystem',
  '/installation-guide': 'Installation Guide | Notutorr - The Learning Ecosystem',
  '/help': 'Help & Support | Notutorr - The Learning Ecosystem',
  '/faq': 'FAQs | Notutorr - The Learning Ecosystem',
  '/privacy': 'Privacy Policy | Notutorr - The Learning Ecosystem',
  '/terms': 'Terms of Service | Notutorr - The Learning Ecosystem',
};

export const WebsiteApp: React.FC<WebsiteAppProps> = ({ onLaunchApp }) => {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseLocation(window.location.pathname, window.location.hash)
  );

  useEffect(() => {
    const title = ROUTE_TITLES[route.pathname] || 'Notutorr - The Learning Ecosystem';
    document.title = title;
  }, [route.pathname]);

  useEffect(() => {
    const handlePopState = () => {
      const next = parseLocation(window.location.pathname, window.location.hash);
      setRoute(next);
      if (!next.hash) window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!route.hash) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(route.hash);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 115;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [route.pathname, route.hash]);

  const navigateTo = (path: string) => {
    const [targetPathRaw, targetHash] = path.split('#');
    const targetPath = targetPathRaw || '/';

    if (targetPath === '/app') {
      if (onLaunchApp) {
        onLaunchApp();
        return;
      }
    }

    const base = window.location.pathname.startsWith('/Notutorr-software-website')
      ? '/Notutorr-software-website'
      : '';
    const full = `${base}${targetPath}${targetHash ? `#${targetHash}` : ''}`.replace(/\/+/g, '/');
    window.history.pushState({}, '', full);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setRoute({ pathname: targetPath, hash: targetHash || '' });
  };

  const renderRoute = () => {
    switch (route.pathname) {
      case '/':
      case '':
        return <HomePage onNavigate={navigateTo} />;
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
      default:
        return <NotFoundPage onNavigate={navigateTo} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <WebsiteConfigProvider>{renderRoute()}</WebsiteConfigProvider>
    </MotionConfig>
  );
};
