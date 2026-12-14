import { useInView, useReducedMotion } from '../../lib/motion';

/**
 * SectionEyebrow Component
 * Renders a tiny uppercase section eyebrow with an animated expanding line
 * Example: "— ABOUT QUELO" or "— SMARTQUEUE"
 */
const SectionEyebrow = ({
  text,
  align = 'left',
  color = 'indigo', // 'indigo' or 'emerald'
  className = '',
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-60px' });
  const reducedMotion = useReducedMotion();

  const isCenter = align === 'center';
  const lineColor = color === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-600';
  const textColor = color === 'emerald' ? 'text-emerald-700' : 'text-indigo-600';

  return (
    <div
      ref={setRef}
      className={`flex items-center gap-2.5 mb-3 ${isCenter ? 'justify-center' : 'justify-start'} ${className}`}
    >
      <span
        className={`eyebrow-line ${lineColor}`}
        style={{
          width: isInView || reducedMotion ? '28px' : '0px',
        }}
      />
      <span
        className={`text-xs font-bold uppercase tracking-widest ${textColor} transition-opacity duration-700`}
        style={{
          opacity: isInView || reducedMotion ? 1 : 0,
        }}
      >
        {text}
      </span>
      {isCenter && (
        <span
          className={`eyebrow-line ${lineColor}`}
          style={{
            width: isInView || reducedMotion ? '28px' : '0px',
          }}
        />
      )}
    </div>
  );
};

export default SectionEyebrow;

