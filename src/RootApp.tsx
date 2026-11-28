import React, { useState, useEffect } from 'react';
import App from './App';
import { WebsiteApp } from './website/WebsiteApp';

export const RootApp: React.FC = () => {
  const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;

  const [mode, setMode] = useState<'website' | 'app'>(() => {
    // If inside Electron desktop app, default to Study Space App
    if (isElectron) return 'app';

    // If browser pathname starts with /app, open Study Space App
    if (window.location.pathname.startsWith('/app')) return 'app';

    // Otherwise, open Company Website
    return 'website';
  });

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/app')) {
        setMode('app');
      } else if (!isElectron) {
        setMode('website');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isElectron]);

  const launchApp = () => {
    window.history.pushState({}, '', '/app');
    setMode('app');
    window.scrollTo(0, 0);
  };

  const launchWebsite = (pathArg?: any) => {
    const path = typeof pathArg === 'string' && pathArg ? pathArg : '/';
    window.history.pushState({}, '', path);
    setMode('website');
    window.scrollTo(0, 0);
  };

  if (mode === 'app') {
    return <App onNavigateToWebsite={launchWebsite} />;
  }

  return <WebsiteApp onLaunchApp={launchApp} />;
};

export default RootApp;
