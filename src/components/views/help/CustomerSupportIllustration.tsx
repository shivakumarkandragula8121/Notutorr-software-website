import React from 'react';

interface CustomerSupportIllustrationProps {
  className?: string;
}

export const CustomerSupportIllustration: React.FC<CustomerSupportIllustrationProps> = ({
  className = 'w-32 h-20',
}) => {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 160 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full filter drop-shadow-xs"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="laptopGrad" x1="20" y1="20" x2="130" y2="80" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E3A8A" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="screenGrad" x1="35" y1="26" x2="115" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#EFF6FF" />
            <stop offset="1" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id="bubbleGrad" x1="95" y1="6" x2="145" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="headsetGrad" x1="15" y1="15" x2="55" y2="65" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" />
            <stop offset="1" stopColor="#1E40AF" />
          </linearGradient>
        </defs>

        {/* Ambient Soft Glow Behind */}
        <ellipse cx="80" cy="50" rx="60" ry="25" fill="#BFDBFE" fillOpacity="0.3" />

        {/* --- LAPTOP --- */}
        {/* Laptop Screen Frame */}
        <rect x="36" y="22" width="78" height="48" rx="5" fill="url(#laptopGrad)" stroke="#1E293B" strokeWidth="1.5" />
        {/* Laptop Display Glass */}
        <rect x="40" y="26" width="70" height="40" rx="3" fill="url(#screenGrad)" />
        {/* Screen Content: Minimal UPSC Study Support Lines */}
        <rect x="45" y="32" width="28" height="3" rx="1.5" fill="#3B82F6" />
        <rect x="45" y="38" width="40" height="2" rx="1" fill="#93C5FD" />
        <rect x="45" y="43" width="34" height="2" rx="1" fill="#BFDBFE" />
        <rect x="45" y="48" width="22" height="2" rx="1" fill="#93C5FD" />
        {/* Miniature Avatar on Screen */}
        <circle cx="95" cy="40" r="6" fill="#3B82F6" fillOpacity="0.2" stroke="#2563EB" strokeWidth="1" />
        <path d="M91 50C91 47 93 45 95 45C97 45 99 47 99 50" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />

        {/* Laptop Base Stand */}
        <path
          d="M26 71C26 69.5 27.5 68.5 29 68.5H121C122.5 68.5 124 69.5 124 71L128 75.5C128.5 76 128 77 127 77H23C22 77 21.5 76 22 75.5L26 71Z"
          fill="#334155"
        />
        {/* Laptop Trackpad Accent */}
        <rect x="67" y="70" width="16" height="2.5" rx="1" fill="#64748B" />

        {/* --- HEADSET --- */}
        {/* Headband arch curving around the laptop */}
        <path
          d="M28 48C28 24 45 12 75 12C95 12 110 20 114 28"
          stroke="url(#headsetGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Left Ear Cushion */}
        <rect x="23" y="44" width="7" height="15" rx="3.5" fill="#1E40AF" stroke="#60A5FA" strokeWidth="1" />
        {/* Microphone Boom */}
        <path
          d="M27 55C27 65 34 71 46 70"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Microphone Tip */}
        <ellipse cx="48" cy="70" rx="3" ry="2.5" fill="#1D4ED8" />

        {/* --- SUPPORT CHAT SYMBOL BUBBLE --- */}
        <g className="animate-bounce" style={{ animationDuration: '3s' }}>
          <rect x="100" y="8" width="46" height="28" rx="8" fill="url(#bubbleGrad)" filter="drop-shadow(0 4px 6px rgba(37,99,235,0.25))" />
          <path d="M112 36L116 41V36H112Z" fill="#1D4ED8" />
          {/* Chat Bubble Message Dots */}
          <circle cx="114" cy="22" r="2.2" fill="#FFFFFF" />
          <circle cx="123" cy="22" r="2.2" fill="#FFFFFF" />
          <circle cx="132" cy="22" r="2.2" fill="#FFFFFF" />
          {/* Small Sparkle Accent */}
          <path
            d="M142 6L143 9L146 10L143 11L142 14L141 11L138 10L141 9L142 6Z"
            fill="#FBBF24"
          />
        </g>
      </svg>
    </div>
  );
};
