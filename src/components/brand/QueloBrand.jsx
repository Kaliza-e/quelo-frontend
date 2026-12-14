import React from 'react';

/**
 * Geometric Q Symbol — connected-loop / flowing-path representing connection and access.
 * Works cleanly at 20px favicons up to splash screens.
 */
export const QueloSymbol = ({
  size = 36,
  variant = 'primary', // 'primary' | 'light' | 'monochrome'
  className = '',
}) => {
  const strokeMain =
    variant === 'light'
      ? '#FFFFFF'
      : variant === 'monochrome'
      ? 'currentColor'
      : '#082D2B';

  const strokeAccent =
    variant === 'monochrome' ? 'currentColor' : '#14B8A6';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 11C20.402 11 11 20.402 11 32C11 43.598 20.402 53 32 53C37.46 53 42.44 50.91 46.17 47.49"
        stroke={strokeMain}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M32 11C43.598 11 53 20.402 53 32C53 38.18 50.32 43.73 46.05 47.58L53.5 54.5"
        stroke={strokeAccent}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="5.5" fill={strokeAccent} />
    </svg>
  );
};

/**
 * Standalone App Icon — Deep teal rounded tile with geometric Q loop.
 */
export const QueloAppIcon = ({ size = 40, variant = 'primary', className = '' }) => {
  const bg =
    variant === 'light'
      ? '#E8F7F4'
      : variant === 'monochrome'
      ? '#082D2B'
      : '#082D2B';

  const mainStroke = variant === 'light' ? '#082D2B' : '#FFFFFF';
  const accentStroke = variant === 'monochrome' ? '#FFFFFF' : '#14B8A6';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="quelo app icon"
    >
      <rect width="64" height="64" rx="16" fill={bg} />
      <path
        d="M32 14C22.0589 14 14 22.0589 14 32C14 41.9411 22.0589 50 32 50C36.68 50 40.94 48.21 44.14 45.28"
        stroke={mainStroke}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M32 14C41.9411 14 50 22.0589 50 32C50 37.3 47.7 42.06 44.04 45.36L50.5 51.5"
        stroke={accentStroke}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4.8" fill={accentStroke} />
    </svg>
  );
};

/**
 * Primary Brand Lockup — App Icon + lowercase 'quelo' wordmark + optional tagline.
 */
export const QueloLogo = ({
  size = 'md', // 'sm' | 'md' | 'lg'
  variant = 'primary', // 'primary' | 'light' | 'monochrome'
  showTagline = false,
  className = '',
}) => {
  const dims = {
    sm: { icon: 30, text: 'text-xl', tag: 'text-[10px]' },
    md: { icon: 36, text: 'text-2xl', tag: 'text-[11px]' },
    lg: { icon: 46, text: 'text-3xl', tag: 'text-xs' },
  }[size] || { icon: 36, text: 'text-2xl', tag: 'text-[11px]' };

  const textColor =
    variant === 'light'
      ? 'text-white'
      : variant === 'monochrome'
      ? 'text-current'
      : 'text-[#082D2B]';

  const tagColor =
    variant === 'light' ? 'text-teal-200/80' : 'text-[#64748B]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <QueloAppIcon
        size={dims.icon}
        variant={variant === 'light' ? 'light' : variant}
        className="flex-shrink-0"
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-[-0.04em] lowercase ${dims.text} ${textColor}`}
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          quelo
        </span>
        {showTagline && (
          <span className={`font-medium tracking-wide mt-0.5 ${dims.tag} ${tagColor}`}>
            Connect. Access. Belong.
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Splash Screen Branding Component
 */
export const QueloSplash = ({ message = 'Connecting your community services...' }) => (
  <div className="min-h-screen w-full bg-[#082D2B] flex flex-col items-center justify-center p-6 text-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/15 flex items-center justify-center shadow-lg">
        <QueloSymbol size={48} variant="light" />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold text-white tracking-[-0.04em] lowercase">
          quelo
        </h1>
        <p className="text-sm font-medium text-[#14B8A6] tracking-wider mt-1">
          Connect. Access. Belong.
        </p>
      </div>
      <div className="mt-6 flex items-center gap-2 text-xs text-teal-100/70">
        <span className="w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse" />
        <span>{message}</span>
      </div>
    </div>
  </div>
);

export default QueloLogo;
