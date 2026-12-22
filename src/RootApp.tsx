import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AdminPageId } from './types/admin';

const App = lazy(() => import('./App'));
const WebsiteApp = lazy(() =>
  import('./website/WebsiteApp').then((m) => ({ default: m.WebsiteApp }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

type AppMode = 'website' | 'app' | 'admin';

const RouteLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-medium">
    Loading Notutorr...
  </div>
);

export const RootApp: React.FC = () => {
  const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;
  const isCapacitorNative =
    typeof window !== 'undefined' &&
    Boolean((window as any).Capacitor?.isNativePlatform?.());

  const detectMode = (): AppMode => {
    const p = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    if (p.includes('/admin') || hash.includes('/admin') || search.includes('mode=admin')) {
      return 'admin';
    }
    if (isElectron || isCapacitorNative) return 'app';
    if (
      p.includes('/app') ||
      hash.includes('/app') ||
      p === '/register' ||
      p.startsWith('/register/') ||
      p === '/signup' ||
      p.startsWith('/signup/') ||
      p === '/create-account' ||
      search.includes('action=register') ||
      search.includes('mode=register') ||
      search.includes('auth=register')
    ) {
      return 'app';
    }
    return 'website';
  };

  const detectInitialAdminPage = (): AdminPageId => {
    const combined = `${window.location.pathname} ${window.location.hash}`.toLowerCase();
    if (combined.includes('/admin/website')) return 'website-manager';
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
      <Suspense fallback={<RouteLoader />}>
        <AdminDashboard
          onClose={() => launchWebsite('/')}
          initialPageId={detectInitialAdminPage()}
        />
      </Suspense>
    );
  }

  if (mode === 'app') {
    return (
      <Suspense fallback={<RouteLoader />}>
        <App onNavigateToWebsite={launchWebsite} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<RouteLoader />}>
      <WebsiteApp onLaunchApp={launchApp} />
    </Suspense>
  );
};

export default RootApp;
