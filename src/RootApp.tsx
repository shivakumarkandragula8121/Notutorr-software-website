import React, { useState, useEffect } from 'react';
import App from './App';
import { WebsiteApp } from './website/WebsiteApp';

export const RootApp: React.FC = () => {
  const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;

  const checkIsApp = (): boolean => {
    if (isElectron) return true;
    const p = window.location.pathname;
    const hash = window.location.hash;
    return p.includes('/app') || hash.includes('/app');
  };

  const [mode, setMode] = useState<'website' | 'app'>(() => {
    return checkIsApp() ? 'app' : 'website';
  });

  useEffect(() => {
    const handlePopState = () => {
      if (checkIsApp()) {
        setMode('app');
      } else if (!isElectron) {
        setMode('website');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isElectron]);

  const launchApp = () => {
    const base = window.location.pathname.startsWith('/Notutorr-software-website')
      ? '/Notutorr-software-website'
      : '';
    window.history.pushState({}, '', `${base}/app`.replace(/\/+/g, '/'));
    setMode('app');
    window.scrollTo(0, 0);
  };

  const launchWebsite = (pathArg?: any) => {
    const target = typeof pathArg === 'string' && pathArg ? pathArg : '/';
    const base = window.location.pathname.startsWith('/Notutorr-software-website')
      ? '/Notutorr-software-website'
      : '';
    window.history.pushState({}, '', `${base}${target}`.replace(/\/+/g, '/'));
    setMode('website');
    window.scrollTo(0, 0);
  };

  if (mode === 'app') {
    return <App onNavigateToWebsite={launchWebsite} />;
  }

  return <WebsiteApp onLaunchApp={launchApp} />;
};

export default RootApp;

