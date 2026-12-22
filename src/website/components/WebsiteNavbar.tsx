import { getAssetUrl } from '../utils/assetUrl';
import React, { useState, useEffect, useRef } from 'react';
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
  Download,
} from 'lucide-react';
import { WEBSITE_NAV } from '../data/websiteContent';

interface WebsiteNavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onLaunchApp?: () => void;
}

export const WebsiteNavbar: React.FC<WebsiteNavbarProps> = ({
  currentPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
  onNavigate = (path: string) => {
    if (typeof window !== 'undefined') window.location.href = path;
  },
  onLaunchApp,
}) => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 28);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setIsMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!activeMenu) return;
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [activeMenu]);

  const handleLink = (path: string) => {
    setActiveMenu(null);
    setIsMobileMenuOpen(false);
    if (path === '/app' && onLaunchApp) {
      onLaunchApp();
      return;
    }
    onNavigate(path);
  };

  const getIcon = (name?: string) => {
    switch (name) {
      case 'Laptop':
        return <Laptop className="w-4 h-4 text-[#007F88]" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4 text-[#4F46E5]" />;
      case 'GraduationCap':
        return <GraduationCap className="w-4 h-4 text-[#008C95]" />;
      case 'Newspaper':
        return <Newspaper className="w-4 h-4 text-[#BE123C]" />;
      case 'Database':
        return <Database className="w-4 h-4 text-[#047857]" />;
      case 'CheckSquare':
        return <CheckSquare className="w-4 h-4 text-[#1677F8]" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-[#6D28D9]" />;
      case 'Shield':
        return <Shield className="w-4 h-4 text-[#D97706]" />;
      case 'Layers':
        return <Layers className="w-4 h-4 text-[#007F88]" />;
      case 'WifiOff':
        return <WifiOff className="w-4 h-4 text-[#047857]" />;
      case 'Sliders':
        return <Sliders className="w-4 h-4 text-[#1677F8]" />;
      case 'Briefcase':
        return <Briefcase className="w-4 h-4 text-[#007F88]" />;
      case 'Clock':
        return <Clock className="w-4 h-4 text-[#1677F8]" />;
      case 'Compass':
        return <Compass className="w-4 h-4 text-[#E87722]" />;
      case 'Bookmark':
        return <Bookmark className="w-4 h-4 text-[#6D28D9]" />;
      case 'Info':
        return <Info className="w-4 h-4 text-[#007F88]" />;
      case 'Users':
        return <Users className="w-4 h-4 text-[#1677F8]" />;
      case 'Mail':
        return <Mail className="w-4 h-4 text-[#E87722]" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#007F88]" />;
    }
  };

  return (
    <div ref={navRef} className="sticky top-0 z-40 w-full select-none">
      {/* Main Sticky Glass Navigation */}
      <header
        className={`w-full transition-all duration-200 ${
          isScrolled
            ? 'bg-[#FCFBF8]/92 backdrop-blur-lg shadow-[0_6px_28px_rgba(11,23,40,0.06)] border-b border-[#E7E5DF]'
            : 'bg-[#FCFBF8]/85 backdrop-blur-md border-b border-[#ECEAE3]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="flex items-center gap-3 group cursor-pointer text-left focus:outline-none"
            title="Notutorr — Return to Homepage"
          >
            <div className="w-10 h-10 rounded-xl p-1 bg-white border border-[#E7E5DF] shadow-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <img
                src={getAssetUrl('/assets/website/opt/notutorr-logo.webp')}
                alt="Notutorr Owl Scholar"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-lg text-[#0B1728] tracking-tight leading-none group-hover:text-[#007F88] transition-colors">
                  NOTUTORR
                </span>
                <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-[#008C95] to-[#1677F8]" />
              </div>
              <span className="text-[10px] font-medium text-[#64748B] tracking-[0.02em] leading-tight mt-0.5 whitespace-nowrap">
                The Learning Ecosystem
              </span>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {/* Product Mega Menu */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu('product')}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === 'product' ? null : 'product')}
                aria-expanded={activeMenu === 'product'}
                className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath.startsWith('/product')
                    ? 'text-[#007F88] bg-teal-50/70'
                    : 'text-[#334155] hover:text-[#0B1728] hover:bg-[#F5F3EE]'
                }`}
              >
                <span>Product</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeMenu === 'product' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeMenu === 'product' && (
                <div className="absolute top-full -left-16 pt-2 z-50">
                  <div className="w-[650px] bg-white rounded-2xl shadow-2xl border border-[#E7E5DF] p-6 grid grid-cols-2 gap-6">
                    {WEBSITE_NAV.products.map((cat, i) => (
                      <div key={i} className="space-y-3">
                        <div className="text-[11px] uppercase font-bold tracking-wider text-[#64748B] font-mono-code">
                          {cat.title}
                        </div>
                        <div className="space-y-1">
                          {cat.items.map((item, j) => (
                            <button
                              key={j}
                              type="button"
                              onClick={() => handleLink(item.href)}
                              className="w-full text-left p-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-start gap-3 group/item cursor-pointer"
                            >
                              <div className="w-8 h-8 rounded-lg bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center shrink-0 group-hover/item:bg-white transition-colors">
                                {getIcon(item.iconName)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-[#0B1728] group-hover/item:text-[#007F88] transition-colors">
                                    {item.label}
                                  </span>
                                  {item.badge && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 bg-teal-50 text-[#007F88] border border-teal-200/70 rounded-full">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#526072] leading-snug mt-0.5">
                                  {item.description}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Features Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu('features')}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                type="button"
                onClick={() => handleLink('/features')}
                aria-expanded={activeMenu === 'features'}
                className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath.startsWith('/features')
                    ? 'text-[#007F88] bg-teal-50/70'
                    : 'text-[#334155] hover:text-[#0B1728] hover:bg-[#F5F3EE]'
                }`}
              >
                <span>Features</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeMenu === 'features' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeMenu === 'features' && (
                <div className="absolute top-full left-0 pt-2 z-50">
                  <div className="w-[360px] bg-white rounded-2xl shadow-2xl border border-[#E7E5DF] p-3 space-y-1">
                    {WEBSITE_NAV.features.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleLink(item.href)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-start gap-3 group/item cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center shrink-0">
                          {getIcon(item.iconName)}
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-bold text-[#0B1728] group-hover/item:text-[#007F88]">
                            {item.label}
                          </div>
                          <p className="text-[11px] text-[#526072] leading-snug mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* For Aspirants Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu('aspirants')}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                type="button"
                onClick={() => handleLink('/for-aspirants')}
                aria-expanded={activeMenu === 'aspirants'}
                className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath.startsWith('/for-aspirants')
                    ? 'text-[#007F88] bg-teal-50/70'
                    : 'text-[#334155] hover:text-[#0B1728] hover:bg-[#F5F3EE]'
                }`}
              >
                <span>For Aspirants</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeMenu === 'aspirants' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeMenu === 'aspirants' && (
                <div className="absolute top-full left-0 pt-2 z-50">
                  <div className="w-[370px] bg-white rounded-2xl shadow-2xl border border-[#E7E5DF] p-3 space-y-1">
                    {WEBSITE_NAV.forAspirants.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleLink(item.href)}
                        className="w-full text-left p-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-start gap-3 group/item cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#F5F3EE] border border-[#E7E5DF] flex items-center justify-center shrink-0">
                          {getIcon(item.iconName)}
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-bold text-[#0B1728] group-hover/item:text-[#007F88]">
                            {item.label}
                          </div>
                          <p className="text-[11px] text-[#526072] leading-snug mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pricing */}
            <button
              type="button"
              onClick={() => handleLink('/pricing')}
              className={`px-3.5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                currentPath.startsWith('/pricing')
                  ? 'text-[#007F88] bg-teal-50/70'
                  : 'text-[#334155] hover:text-[#0B1728] hover:bg-[#F5F3EE]'
              }`}
            >
              Pricing
            </button>

            {/* Company Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setActiveMenu('company')}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                type="button"
                onClick={() => handleLink('/company')}
                aria-expanded={activeMenu === 'company'}
                className={`px-3.5 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  currentPath.startsWith('/company') || currentPath.startsWith('/about')
                    ? 'text-[#007F88] bg-teal-50/70'
                    : 'text-[#334155] hover:text-[#0B1728] hover:bg-[#F5F3EE]'
                }`}
              >
                <span>Company</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeMenu === 'company' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {activeMenu === 'company' && (
                <div className="absolute top-full left-0 pt-2 z-50">
                  <div className="w-[260px] bg-white rounded-2xl shadow-2xl border border-[#E7E5DF] p-2.5 space-y-1">
                    {WEBSITE_NAV.company.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleLink(item.href)}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F5F3EE] transition-colors flex items-center gap-2.5 text-xs font-bold text-[#0B1728] hover:text-[#007F88] cursor-pointer"
                      >
                        {getIcon(item.iconName)}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLink('/download')}
              className="px-4 py-2 rounded-full border border-[#D8D4CB] bg-white hover:bg-[#F5F3EE] text-[#0B1728] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#007F88]" />
              <span>Desktop App</span>
            </button>
            <button
              type="button"
              onClick={() => handleLink('/app')}
              className="nt-btn-teal px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Launch Study Space</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-[#E7E5DF] bg-white text-[#0B1728] cursor-pointer"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E7E5DF] px-4 py-5 space-y-2 shadow-xl max-h-[82vh] overflow-y-auto">
            {[
              { label: 'Product Suite', path: '/product' },
              { label: 'Features', path: '/features' },
              { label: 'For Aspirants', path: '/for-aspirants' },
              { label: 'Pricing Plans', path: '/pricing' },
              { label: 'Company & Manifesto', path: '/company' },
              { label: 'About Notutorr', path: '/about' },
              { label: 'Download Centre', path: '/download' },
              { label: 'Contact & Enquiry', path: '/contact' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleLink(item.path)}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#0B1728] hover:bg-[#F5F3EE] flex items-center justify-between cursor-pointer"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 text-[#64748B]" />
              </button>
            ))}

            <div className="pt-3 border-t border-[#E7E5DF] flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleLink('/app')}
                className="nt-btn-teal w-full py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Launch Web Study Space</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
