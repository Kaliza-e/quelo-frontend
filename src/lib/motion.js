import { useState, useEffect } from 'react';

/**
 * quelo Motion Design Tokens & Configuration
 * Easing: cubic-bezier(.22, 1, .36, 1)
 * Durations: fast (300ms), base (700ms), slow (1100ms)
 */
export const EASING = {
  custom: 'cubic-bezier(0.22, 1, 0.36, 1)',
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

export const DURATIONS = {
  fast: 300,
  base: 700,
  slow: 1100,
};

export const STAGGER = {
  base: 100,
  cards: 120,
  items: 80,
  mobileMultiplier: 0.6,
};

/**
 * Hook to detect prefers-reduced-motion setting
 */
export const useReducedMotion = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const listener = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return reducedMotion;
};

/**
 * Hook to trigger animations when element enters viewport
 * Defaults to once: true and rootMargin: "-80px"
 */
export const useInView = (options = {}) => {
  const [ref, setRef] = useState(null);
  const [isInView, setIsInView] = useState(false);

  const {
    once = true,
    rootMargin = '-80px',
    threshold = 0.1,
  } = options;

  useEffect(() => {
    if (!ref) return;

    // Check if IntersectionObserver is supported
    if (!('IntersectionObserver' in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (once) {
            observer.unobserve(entry.target);
          }
        } else if (!once) {
          setIsInView(false);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref, once, rootMargin, threshold]);

  return [setRef, isInView];
};

