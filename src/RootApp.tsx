import React, { useState, useEffect } from 'react';
import App from './App';
import { WebsiteApp } from './website/WebsiteApp';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminPageId } from './types/admin';

type AppMode = 'website' | 'app' | 'admin';

export const RootApp: React.FC = () => {
  const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;

  const detectMode = (): AppMode => {
    if (isElectron) return 'app';
    const p = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (p.includes('/admin') || hash.includes('/admin')) {
      return 'admin';
    }
    if (p.includes('/app') || hash.includes('/app')) {
      return 'app';
    }
    return 'website';
  };

  const detectInitialAdminPage = (): AdminPageId => {
    const combined = `${window.location.pathname} ${window.location.hash}`.toLowerCase();
    if (combined.includes('/admin/website')) return 'website';
    return 'home';
  };

  const [mode, setMode] = useState<AppMode>(() => detectMode());

  useEffect(() => {
    const syncFromUrl = () => {
      setMode(detectMode());
    };

    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [isElectron]);

  const getBase = () =>
    window.location.pathname.startsWith('/Notutorr-software-website')
      ? '/Notutorr-software-website'
      : '';

  const launchApp = () => {
    window.history.pushState({}, '', `${getBase()}/app`.replace(/\/+/g, '/'));
    setMode('app');
    window.scrollTo(0, 0);
  };

  const launchWebsite = (pathArg?: any) => {
    const target = typeof pathArg === 'string' && pathArg ? pathArg : '/';
    window.history.pushState({}, '', `${getBase()}${target}`.replace(/\/+/g, '/'));
    setMode('website');
    window.scrollTo(0, 0);
  };

  if (mode === 'admin') {
    return (
      <AdminDashboard
        onClose={() => launchWebsite('/')}
        initialPageId={detectInitialAdminPage()}
      />
    );
  }

  if (mode === 'app') {
    return <App onNavigateToWebsite={launchWebsite} />;
  }

  return <WebsiteApp onLaunchApp={launchApp} />;
};

export default RootApp;
