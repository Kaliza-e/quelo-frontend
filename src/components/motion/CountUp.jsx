import { useState, useEffect } from 'react';
import { useInView, useReducedMotion } from '../../lib/motion';

/**
 * CountUp Component
 * Animates counting from 0 to value when visible in viewport
 */
const CountUp = ({
  end = 100,
  start = 0,
  duration = 1600,
  suffix = '',
  prefix = '',
  className = '',
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-80px' });
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState(start);

  useEffect(() => {
    if (!isInView) return;

    if (reducedMotion) {
      setCount(end);
      return;
    }

    let startTime = null;
    const target = Number(end);

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Ease out quartic: 1 - (1 - progress)^4
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(start + (target - start) * easeProgress);

      setCount(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    window.requestAnimationFrame(step);
  }, [isInView, end, start, duration, reducedMotion]);

  return (
    <span ref={setRef} className={className}>
      {prefix}
      {count}
      {suffix}
    </span>
  );
};

export default CountUp;

