import React from 'react';
import { useInView, useReducedMotion, EASING, DURATIONS, STAGGER } from '../../lib/motion';

/**
 * Stagger Container
 * Automatically delays children entrances sequentially
 */
const Stagger = ({
  children,
  staggerDelay = STAGGER.cards,
  initialDelay = 0,
  duration = DURATIONS.base,
  className = '',
  as = 'div',
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-80px' });
  const reducedMotion = useReducedMotion();

  const Component = as;
  const childArray = React.Children.toArray(children);

  return (
    <Component ref={setRef} className={className}>
      {childArray.map((child, index) => {
        if (!React.isValidElement(child)) return child;

        const effectiveDelay = initialDelay + index * staggerDelay;

        if (reducedMotion) {
          return (
            <div
              key={child.key || index}
              style={{
                opacity: isInView ? 1 : 0,
                transition: 'opacity 200ms ease',
              }}
            >
              {child}
            </div>
          );
        }

        return (
          <div
            key={child.key || index}
            style={{
              transform: isInView ? 'translateY(0px)' : 'translateY(40px)',
              opacity: isInView ? 1 : 0,
              transition: `transform ${duration}ms ${EASING.custom} ${effectiveDelay}ms, opacity ${duration}ms ease ${effectiveDelay}ms`,
              willChange: 'transform, opacity',
            }}
          >
            {child}
          </div>
        );
      })}
    </Component>
  );
};

export default Stagger;

