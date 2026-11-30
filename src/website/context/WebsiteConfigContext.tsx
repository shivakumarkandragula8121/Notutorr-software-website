import React, { createContext, useContext, useEffect, useState } from 'react';

export interface SocialLinksConfig {
  instagram: string;
  facebook: string;
  youtube: string;
  whatsapp: string;
  telegram: string;
  twitter: string;
  linkedin: string;
}

export interface PricingTierOverride {
  price: number;
  annualPrice: number;
  label: string;
}

export interface WebsitePricingConfig {
  annualDiscountPercent: number;
  free: PricingTierOverride;
  basic: PricingTierOverride;
  pro: PricingTierOverride;
  officer: PricingTierOverride;
}

export interface SoftwarePlatformInfo {
  filename: string;
  size: string;
  sha256: string;
  externalUrl: string;
  uploadedAt: string;
}

export interface WebsiteSoftwareConfig {
  version: string;
  releaseDate: string;
  channel: string;
  windows: SoftwarePlatformInfo;
  macos: SoftwarePlatformInfo;
}

export interface WebsiteConfig {
  heroTagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementTicker: string;
  socialLinks: SocialLinksConfig;
  pricing: WebsitePricingConfig;
  software: WebsiteSoftwareConfig;
}

export const DEFAULT_WEBSITE_CONFIG: WebsiteConfig = {
  heroTagline: 'Version 2.5.0 Released · Standalone Desktop Software',
  heroHeadline: 'UPSC preparation, reimagined.',
  heroSubheadline:
    'A distraction-free desktop operating space developed for civil services aspirants. Structured Notutorr binders, daily editorial analysis, 15-year past papers, and a 24/7 AI syllabus mentor.',
  announcementTicker:
    'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
  socialLinks: {
    instagram: 'https://instagram.com/notutorr',
    facebook: 'https://facebook.com/notutorr',
    youtube: 'https://youtube.com/@notutorr',
    whatsapp: 'https://whatsapp.com/channel/notutorr',
    telegram: 'https://t.me/notutorr',
    twitter: '',
    linkedin: '',
  },
  pricing: {
    annualDiscountPercent: 20,
    free: { price: 0, annualPrice: 0, label: 'Free Tier' },
    basic: { price: 149, annualPrice: 1428, label: 'Basic Tier' },
    pro: { price: 499, annualPrice: 4788, label: 'Pro Tier' },
    officer: { price: 999, annualPrice: 9588, label: 'Officer Tier' },
  },
  software: {
    version: '2.5.0',
    releaseDate: 'November 28, 2026',
    channel: 'Stable Enterprise',
    windows: {
      filename: 'Notutorr-Setup-2.5.0.exe',
      size: '147.1 MB',
      sha256: 'AC00B5AC8270019CE5B4E939092B0EF6ECD4A8F8748A184AA8D03CFDB431ECB5',
      externalUrl: '',
      uploadedAt: '',
    },
    macos: {
      filename: 'Notutorr-Study-Space-v2.5.0-macOS-Universal.zip',
      size: '15.7 MB',
      sha256: '5737748BDCE86DAF6F423993CCAE1A22A8ADCD0B1DA9CE5A21DFE17836416B5D',
      externalUrl: '',
      uploadedAt: '',
    },
  },
};

export function getApiBaseUrl(): string {
  const envBase = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envBase) return String(envBase).replace(/\/$/, '');
  return '';
}

interface WebsiteConfigContextValue {
  config: WebsiteConfig;
  loading: boolean;
  refresh: () => Promise<void>;
}

const WebsiteConfigContext = createContext<WebsiteConfigContextValue>({
  config: DEFAULT_WEBSITE_CONFIG,
  loading: false,
  refresh: async () => {},
});

export const WebsiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<WebsiteConfig>(DEFAULT_WEBSITE_CONFIG);
  const [loading, setLoading] = useState<boolean>(true);

  const mergeConfig = (d: any): WebsiteConfig => ({
    ...DEFAULT_WEBSITE_CONFIG,
    ...d,
    socialLinks: {
      ...DEFAULT_WEBSITE_CONFIG.socialLinks,
      ...(d.socialLinks || {}),
    },
    pricing: {
      ...DEFAULT_WEBSITE_CONFIG.pricing,
      ...(d.pricing || {}),
      free: { ...DEFAULT_WEBSITE_CONFIG.pricing.free, ...(d.pricing?.free || {}) },
      basic: { ...DEFAULT_WEBSITE_CONFIG.pricing.basic, ...(d.pricing?.basic || {}) },
      pro: { ...DEFAULT_WEBSITE_CONFIG.pricing.pro, ...(d.pricing?.pro || {}) },
      officer: { ...DEFAULT_WEBSITE_CONFIG.pricing.officer, ...(d.pricing?.officer || {}) },
    },
    software: {
      ...DEFAULT_WEBSITE_CONFIG.software,
      ...(d.software || {}),
      windows: { ...DEFAULT_WEBSITE_CONFIG.software.windows, ...(d.software?.windows || {}) },
      macos: { ...DEFAULT_WEBSITE_CONFIG.software.macos, ...(d.software?.macos || {}) },
    },
  });

  const fetchConfig = async () => {
    try {
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/website/config`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setConfig(mergeConfig(json.data));
          return;
        }
      }
      throw new Error('Static fallback');
    } catch {
      // Fall back to localStorage preview config when running on static GitHub Pages
      try {
        const localRaw = localStorage.getItem('notutorr_website_config');
        if (localRaw) {
          setConfig(mergeConfig(JSON.parse(localRaw)));
        }
      } catch {
        // Keep defaults
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  return (
    <WebsiteConfigContext.Provider value={{ config, loading, refresh: fetchConfig }}>
      {children}
    </WebsiteConfigContext.Provider>
  );
};

export const useWebsiteConfig = () => useContext(WebsiteConfigContext);
