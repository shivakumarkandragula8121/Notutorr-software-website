import { getAssetUrl } from '../utils/assetUrl';
import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Laptop,
  BookOpen,
  GraduationCap,
  Newspaper,
  Database,
  CheckSquare,
  Sparkles,
  Shield,
  Layers,
  WifiOff,
  Sliders,
  Briefcase,
  Clock,
  Compass,
  Bookmark,
  Info,
  Users,
  Mail,
  History,
} from 'lucide-react';
import { WEBSITE_NAV } from '../data/websiteContent';
import { OsDownloadButton } from './OsDownloadButton';

interface WebsiteNavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onLaunchApp?: () => void;
}

export const WebsiteNavbar: React.FC<WebsiteNavbarProps> = ({
  currentPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
  onNavigate = (path: string) => { if (typeof window !== 'undefined') window.location.href = path; },
  onLaunchApp = () => { if (typeof window !== 'undefined') window.location.href = '/app'; },
}) => {
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getIcon = (name?: string) => {
    switch (name) {
      case 'Laptop': return <Laptop className="w-4 h-4 text-[#008C95]" />;
      case 'BookOpen': return <BookOpen className="w-4 h-4 text-[#008C95]" />;
      case 'GraduationCap': return <GraduationCap className="w-4 h-4 text-[#008C95]" />;
      case 'Newspaper': return <Newspaper className="w-4 h-4 text-[#008C95]" />;
      case 'Database': return <Database className="w-4 h-4 text-[#008C95]" />;
      case 'CheckSquare': return <CheckSquare className="w-4 h-4 text-[#008C95]" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4 text-[#1677F8]" />;
      case 'Shield': return <Shield className="w-4 h-4 text-amber-500" />;
      case 'Layers': return <Layers className="w-4 h-4 text-[#008C95]" />;
      case 'WifiOff': return <WifiOff className="w-4 h-4 text-[#008C95]" />;
      case 'Sliders': return <Sliders className="w-4 h-4 text-[#008C95]" />;
      case 'Briefcase': return <Briefcase className="w-4 h-4 text-[#008C95]" />;
      case 'Clock': return <Clock className="w-4 h-4 text-[#008C95]" />;
      case 'Compass': return <Compass className="w-4 h-4 text-[#008C95]" />;
      case 'Bookmark': return <Bookmark className="w-4 h-4 text-[#008C95]" />;
      case 'Info': return <Info className="w-4 h-4 text-[#008C95]" />;
      case 'Users': return <Users className="w-4 h-4 text-[#008C95]" />;
      case 'Mail': return <Mail className="w-4 h-4 text-[#008C95]" />;
      case 'History': return <History className="w-4 h-4 text-[#008C95]" />;
      default: return <Sparkles className="w-4 h-4 text-[#008C95]" />;
    }
  };

  return (
    <>
      {/* 1. TOP ANNOUNCEMENT BANNER */}
      <div className="bg-[#0B1728] text-white py-2 px-4 text-xs font-medium border-b border-[#172536] relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 mx-auto sm:mx-0">
            <span className="px-2 py-0.5 rounded-full bg-[#008C95]/20 text-[#00C4D0] border border-[#008C95]/30 text-[10px] font-bold uppercase tracking-wider">
              Release v2.5.0
            </span>
            <span className="hidden sm:inline text-slate-300">
              Notutorr Desktop Suite is now available for Windows & macOS Universal with local offline DB.
            </span>
            <button
              onClick={() => onNavigate('/release-notes')}
              className="text-[#00C4D0] hover:text-white flex items-center gap-1 font-semibold transition-colors cursor-pointer"
            >
              <span>See changelog</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-4 text-slate-400 text-[11px]">
            <span>64-bit Native</span>
            <span>•</span>
            <span>100% Offline Database</span>
            <span>•</span>
            <button
              onClick={onLaunchApp}
              className="text-white hover:text-[#00C4D0] font-semibold cursor-pointer transition-colors"
            >
              Launch Web App →
            </button>
          </div>
        </div>
      </div>

      {/* 2. STICKY MAIN NAVIGATION BAR */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 select-none ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-xs border-b border-slate-200/80'
            : 'bg-[#FDFCFC] border-b border-slate-200/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-3 group cursor-pointer text-left focus:outline-none"
            title="Notutorr — Return to Homepage"
          >
            <div className="w-10 h-10 rounded-xl p-1 bg-white border border-slate-200 shadow-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <img
                src={getAssetUrl('/assets/website/notutorr-logo.png')}
                alt="Notutorr Scholar Owl"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-figtree font-extrabold text-lg text-[#0B1728] tracking-tight leading-none group-hover:text-[#008C95] transition-colors">
                  NOTUTORR
                </span>
                <span className="w-2 h-2 rounded-full bg-[#008C95]" />
              </div>
              <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase mt-0.5">
                UPSC Study Space
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {/* Product Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMegaMenu('product')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                onClick={() => onNavigate('/product')}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath.startsWith('/product') ? 'text-[#008C95]' : 'text-slate-700 hover:text-[#0B1728] hover:bg-slate-100/60'
                }`}
              >
                <span>Product</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMegaMenu === 'product' ? 'rotate-180' : ''}`} />
              </button>

              {/* Product Mega Menu Content */}
              {activeMegaMenu === 'product' && (
                <div className="absolute top-full -left-20 w-[640px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 grid grid-cols-2 gap-6 animate-in fade-in duration-150 z-50">
                  {WEBSITE_NAV.products.map((cat, i) => (
                    <div key={i} className="space-y-3">
                      <div className="text-[11px] uppercase font-bold tracking-wider text-slate-400 font-mono">
                        {cat.title}
                      </div>
                      <div className="space-y-1">
                        {cat.items.map((item, j) => (
                          <button
                            key={j}
                            onClick={() => {
                              onNavigate(item.href);
                              setActiveMegaMenu(null);
                            }}
                            className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-start gap-3 group/item cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover/item:bg-[#008C95]/10 transition-colors">
                              {getIcon(item.iconName)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 group-hover/item:text-[#008C95] transition-colors">
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#008C95]/15 text-[#008C95] rounded-full">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {item.description}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Features Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMegaMenu('features')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                onClick={() => onNavigate('/features')}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath === '/features' ? 'text-[#008C95]' : 'text-slate-700 hover:text-[#0B1728] hover:bg-slate-100/60'
                }`}
              >
                <span>Features</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMegaMenu === 'features' ? 'rotate-180' : ''}`} />
              </button>

              {activeMegaMenu === 'features' && (
                <div className="absolute top-full left-0 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-1 animate-in fade-in duration-150 z-50">
                  {WEBSITE_NAV.features.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        onNavigate(item.href);
                        setActiveMegaMenu(null);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover/item:bg-[#008C95]/10 transition-colors">
                        {getIcon(item.iconName)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 group-hover/item:text-[#008C95] transition-colors">
                          {item.label}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* For Aspirants Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMegaMenu('aspirants')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                onClick={() => onNavigate('/for-aspirants')}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath === '/for-aspirants' ? 'text-[#008C95]' : 'text-slate-700 hover:text-[#0B1728] hover:bg-slate-100/60'
                }`}
              >
                <span>For Aspirants</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMegaMenu === 'aspirants' ? 'rotate-180' : ''}`} />
              </button>

              {activeMegaMenu === 'aspirants' && (
                <div className="absolute top-full left-0 w-84 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-1 animate-in fade-in duration-150 z-50">
                  {WEBSITE_NAV.forAspirants.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        onNavigate(item.href);
                        setActiveMegaMenu(null);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover/item:bg-[#008C95]/10 transition-colors">
                        {getIcon(item.iconName)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 group-hover/item:text-[#008C95] transition-colors">
                          {item.label}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Direct Pricing Link */}
            <button
              onClick={() => onNavigate('/pricing')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                currentPath === '/pricing' ? 'text-[#008C95]' : 'text-slate-700 hover:text-[#0B1728] hover:bg-slate-100/60'
              }`}
            >
              Pricing
            </button>

            {/* Company Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMegaMenu('company')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                onClick={() => onNavigate('/company')}
                className={`px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath === '/company' || currentPath === '/about' ? 'text-[#008C95]' : 'text-slate-700 hover:text-[#0B1728] hover:bg-slate-100/60'
                }`}
              >
                <span>Company</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMegaMenu === 'company' ? 'rotate-180' : ''}`} />
              </button>

              {activeMegaMenu === 'company' && (
                <div className="absolute top-full right-0 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-1 animate-in fade-in duration-150 z-50">
                  {WEBSITE_NAV.company.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        onNavigate(item.href);
                        setActiveMegaMenu(null);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 transition-colors flex items-start gap-3 group/item cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover/item:bg-[#008C95]/10 transition-colors">
                        {getIcon(item.iconName)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 group-hover/item:text-[#008C95] transition-colors">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#008C95]/15 text-[#008C95] rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right CTAs: Launch Web App & Download Button */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={onLaunchApp}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-[#008C95] hover:bg-slate-100/80 transition-all cursor-pointer"
              title="Open full interactive web app"
            >
              Launch Web App
            </button>

            <OsDownloadButton size="md" variant="primary" />
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 py-6 space-y-4 animate-in slide-in-from-top-2 duration-150">
            <div className="space-y-1">
              <button
                onClick={() => {
                  onNavigate('/product');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Product Suite
              </button>
              <button
                onClick={() => {
                  onNavigate('/features');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Features
              </button>
              <button
                onClick={() => {
                  onNavigate('/for-aspirants');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                For Aspirants
              </button>
              <button
                onClick={() => {
                  onNavigate('/pricing');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Pricing Plans
              </button>
              <button
                onClick={() => {
                  onNavigate('/company');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Company & Manifesto
              </button>
              <button
                onClick={() => {
                  onNavigate('/download');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Download Centre
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  onLaunchApp();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                Launch Web App
              </button>
              <OsDownloadButton size="md" variant="primary" className="w-full justify-center" />
            </div>
          </div>
        )}
      </header>
    </>
  );
};
