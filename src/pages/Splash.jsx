import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, getDefaultRouteForRole } from '../contexts/AuthContext';
import { QueloSymbol } from '../components/brand/QueloBrand';

const Splash = () => {
  const { initializing, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (initializing) return;

    const destination = isAuthenticated
      ? getDefaultRouteForRole(user?.role)
      : '/login';

    // Short, natural transition once auth state is hydrated (never blocks indefinitely)
    const fadeTimer = setTimeout(() => setExiting(true), 420);
    const navTimer = setTimeout(() => {
      navigate(destination, { replace: true });
    }, 640);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [initializing, isAuthenticated, user, navigate]);

  return (
    <div
      className={`min-h-[100dvh] w-full bg-[#082D2B] text-white relative overflow-hidden flex flex-col items-center justify-between px-6 py-10 pb-safe transition-opacity duration-200 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading quelo"
    >
      {/* Subtle Connected-Loop Background Detail */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07]"
        viewBox="0 0 800 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle
          cx="400"
          cy="380"
          r="240"
          stroke="#14B8A6"
          strokeWidth="1.5"
          strokeDasharray="10 10"
          className="quelo-loop-orbit"
        />
        <circle
          cx="400"
          cy="380"
          r="340"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.6"
        />
      </svg>

      {/* Top spacer for balanced vertical centering */}
      <div className="h-6" />

      {/* Center Brand Mark + Wordmark + Tagline */}
      <div className="relative z-10 flex flex-col items-center text-center quelo-auth-enter">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[26px] bg-white/[0.08] border border-white/15 flex items-center justify-center shadow-lg">
          <QueloSymbol size={52} variant="light" />
        </div>

        <h1
          className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-[-0.04em] lowercase text-white leading-none"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          quelo
        </h1>

        <p className="mt-2.5 text-sm sm:text-base font-medium tracking-[0.04em] text-[#14B8A6]">
          Connect. Access. Belong.
        </p>
      </div>

      {/* Minimal Bottom Loading Indicator */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="w-28 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-[#14B8A6] quelo-loading-bar" />
        </div>
        <span className="text-[11px] font-medium text-teal-100/60 tracking-wide">
          {initializing ? 'Restoring session…' : 'Opening quelo…'}
        </span>
      </div>
    </div>
  );
};

export default Splash;
