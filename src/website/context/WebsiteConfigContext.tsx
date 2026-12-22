import React, { createContext, useContext, useEffect, useState } from 'react';
import { PRICING_TIERS } from '../data/websiteContent';
import { featuresListToHtml } from '../../utils/pricingFeatures';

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
  tagline?: string;
  badge?: string;
  includesPrefix?: string;
  features?: string[];
  featuresHtml?: string;
}

export interface WebsitePricingConfig {
  annualDiscountPercent: number;
  free: PricingTierOverride;
  basic: PricingTierOverride;
  pro: PricingTierOverride;
  officer: PricingTierOverride;
}

export type PlatformReleaseStatus = 'live' | 'coming_soon' | 'unavailable';

export interface SoftwarePlatformInfo {
  status?: PlatformReleaseStatus;
  version?: string;
  releaseDate?: string;
  releaseNotes?: string;
  filename: string;
  size: string;
  sha256: string;
  externalUrl: string;
  uploadedAt: string;
  publishedAt?: string;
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
  heroTagline: 'Version 2.5.0 · Offline-First UPSC Study OS',
  heroHeadline: 'India’s quiet operating system to crack UPSC.',
  heroSubheadline:
    'A distraction-free study workspace built for civil services aspirants. Structured syllabus binders, daily editorial capsules, 15-year PYQs, simulated mocks, and a 24/7 AI Professor.',
  announcementTicker:
    'UPSC CSE 2027 Master Strategy Session & 15-Year Question Bank updated with model answers.',
  socialLinks: {
    instagram: 'https://instagram.com/notutorr',
    facebook: 'https://facebook.com/notutorr',
    youtube: 'https://youtube.com/@notutorr',
    twitter: 'https://x.com/notutorr',
    telegram: 'https://t.me/notutorr',
    whatsapp: '',
    linkedin: '',
  },
  pricing: {
    annualDiscountPercent: 20,
    free: {
      price: 0,
      annualPrice: 0,
      label: PRICING_TIERS[0].name,
      tagline: PRICING_TIERS[0].tagline,
      badge: PRICING_TIERS[0].badge,
      includesPrefix: PRICING_TIERS[0].includesPrefix,
      features: PRICING_TIERS[0].features,
      featuresHtml: featuresListToHtml(PRICING_TIERS[0].features),
    },
    basic: {
      price: 149,
      annualPrice: 1428,
      label: PRICING_TIERS[1].name,
      tagline: PRICING_TIERS[1].tagline,
      badge: PRICING_TIERS[1].badge,
      includesPrefix: PRICING_TIERS[1].includesPrefix,
      features: PRICING_TIERS[1].features,
      featuresHtml: featuresListToHtml(PRICING_TIERS[1].features),
    },
    pro: {
      price: 499,
      annualPrice: 4788,
      label: PRICING_TIERS[2].name,
      tagline: PRICING_TIERS[2].tagline,
      badge: PRICING_TIERS[2].badge,
      includesPrefix: PRICING_TIERS[2].includesPrefix,
      features: PRICING_TIERS[2].features,
      featuresHtml: featuresListToHtml(PRICING_TIERS[2].features),
    },
    officer: {
      price: 999,
      annualPrice: 9588,
      label: PRICING_TIERS[3].name,
      tagline: PRICING_TIERS[3].tagline,
      badge: PRICING_TIERS[3].badge,
      includesPrefix: PRICING_TIERS[3].includesPrefix,
      features: PRICING_TIERS[3].features,
      featuresHtml: featuresListToHtml(PRICING_TIERS[3].features),
    },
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
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'http://127.0.0.1:3031';
  }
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
      const res = await fetch(`${base}/api/website/config`, { cache: 'no-store' });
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

    const handleLocalUpdate = () => fetchConfig();
    window.addEventListener('notutorr:website_updated', handleLocalUpdate);
    window.addEventListener('focus', handleLocalUpdate);

    let es: EventSource | null = null;
    if (typeof window !== 'undefined' && typeof EventSource !== 'undefined' && window.location.protocol !== 'file:') {
      try {
        const base = getApiBaseUrl();
        es = new EventSource(`${base}/api/admin/platform-config/stream`);
        es.addEventListener('config_updated', () => {
          fetchConfig();
        });
      } catch {
        // ignore SSE fallback
      }
    }

    return () => {
      window.removeEventListener('notutorr:website_updated', handleLocalUpdate);
      window.removeEventListener('focus', handleLocalUpdate);
      if (es) es.close();
    };
  }, []);

  return (
    <WebsiteConfigContext.Provider value={{ config, loading, refresh: fetchConfig }}>
      {children}
    </WebsiteConfigContext.Provider>
  );
};

export const useWebsiteConfig = () => useContext(WebsiteConfigContext);
