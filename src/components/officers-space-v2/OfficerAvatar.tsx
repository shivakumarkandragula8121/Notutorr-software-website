import React, { useEffect, useState } from 'react';

interface OfficerAvatarProps {
  src?: string | null;
  username?: string;
  alt?: string;
  className?: string;
  textClassName?: string;
}

const AVATAR_GRADIENTS = [
  'from-[#168BEE] to-[#008C95]',
  'from-[#2563EB] to-[#7C3AED]',
  'from-[#059669] to-[#008C95]',
  'from-[#0284C7] to-[#2563EB]',
  'from-[#D97706] to-[#E11D48]',
];

function getGradient(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) {
    sum = (sum + seed.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[sum];
}

export const OfficerAvatar: React.FC<OfficerAvatarProps> = ({
  src,
  username = 'Aspirant',
  alt,
  className = 'w-10 h-10 rounded-full border border-[#234361]',
  textClassName = 'text-xs',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const cleanSrc = String(src || '').trim();
  const initials =
    String(username || 'AS')
      .replace(/^@/, '')
      .trim()
      .slice(0, 2)
      .toUpperCase() || 'AS';

  if (!cleanSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt || username}
        className={`${className} bg-gradient-to-br ${getGradient(username)} text-white font-bold flex items-center justify-center shrink-0 select-none ${textClassName}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt || username}
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0`}
    />
  );
};
