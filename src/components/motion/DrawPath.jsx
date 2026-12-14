import { useInView, useReducedMotion } from '../../lib/motion';

/**
 * DrawPath Component
 * Thin hand-drawn style decorative SVG curve/doodle that draws itself
 * Types: 'circle', 'wave', 'loop', 'arrow'
 */
const DrawPath = ({
  type = 'loop',
  stroke = '#4f46e5',
  strokeWidth = 1.5,
  className = '',
  duration = 1500,
  delay = 200,
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-60px' });
  const reducedMotion = useReducedMotion();

  const paths = {
    loop: {
      viewBox: '0 0 200 120',
      d: 'M 10 90 C 60 10, 140 10, 180 80 C 190 100, 150 115, 120 90 C 80 60, 160 30, 190 40',
      dashArray: 450,
    },
    circle: {
      viewBox: '0 0 220 220',
      d: 'M 110 10 C 170 10, 210 50, 210 110 C 210 170, 170 210, 110 210 C 45 210, 10 165, 10 110 C 10 55, 50 15, 105 10',
      dashArray: 640,
    },
    wave: {
      viewBox: '0 0 300 60',
      d: 'M 5 30 Q 75 5, 150 30 T 295 30',
      dashArray: 320,
    },
    underline: {
      viewBox: '0 0 240 24',
      d: 'M 4 18 C 60 8, 160 6, 236 14',
      dashArray: 260,
    },
  };

  const current = paths[type] || paths.loop;
  const dashoffset = isInView || reducedMotion ? 0 : current.dashArray;

  return (
    <svg
      ref={setRef}
      viewBox={current.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d={current.d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={current.dashArray}
        strokeDashoffset={dashoffset}
        style={{
          transition: reducedMotion
            ? 'none'
            : `stroke-dashoffset ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        }}
      />
    </svg>
  );
};

export default DrawPath;

