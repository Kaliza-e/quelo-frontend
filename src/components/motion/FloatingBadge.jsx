import { useState, useEffect } from 'react';
import { useReducedMotion, useInView, EASING } from '../../lib/motion';

/**
 * FloatingBadge Component
 * Displays a floating stat card or pill badge that floats gently (±8px, 3-4s)
 * Types: 'dark' (stat card), 'light' (white pill badge)
 */
const FloatingBadge = ({
  children,
  variant = 'dark',
  direction = 'up',
  delay = 300,
  className = '',
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-80px' });
  const reducedMotion = useReducedMotion();
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const shouldAnimate = !reducedMotion && isTabVisible;
  const floatClass = direction === 'up' ? 'animate-float-badge-1' : 'animate-float-badge-2';

  const baseStyles =
    variant === 'dark'
      ? 'bg-slate-900/95 text-white border border-slate-800 rounded-2xl p-4 shadow-2xl backdrop-blur-md'
      : 'bg-white/95 text-slate-800 border border-slate-100 rounded-full px-5 py-2.5 shadow-xl backdrop-blur-md';

  return (
    <div
      ref={setRef}
      className={`inline-block transition-all duration-700 ${shouldAnimate ? floatClass : ''} ${className}`}
      style={{
        transform: isInView ? 'scale(1)' : 'scale(0.7)',
        opacity: isInView ? 1 : 0,
        transition: `transform 700ms ${EASING.bounce} ${delay}ms, opacity 500ms ease ${delay}ms`,
      }}
    >
      <div className={baseStyles}>
        {children}
      </div>
    </div>
  );
};

export default FloatingBadge;

