import React from 'react';
import { useInView, useReducedMotion, EASING, DURATIONS } from '../../lib/motion';

/**
 * Reveal Component
 * Animates element into view when scrolled into viewport (-80px rootMargin, once: true)
 * Types: 'up' (default), 'down', 'left', 'right', 'mask', 'fade', 'scale'
 */
const Reveal = ({
  children,
  type = 'up',
  delay = 0,
  duration = DURATIONS.base,
  className = '',
  as = 'div',
}) => {
  const [setRef, isInView] = useInView({ once: true, rootMargin: '-80px' });
  const reducedMotion = useReducedMotion();

  const Component = as;

  if (reducedMotion) {
    return (
      <Component
        ref={setRef}
        className={className}
        style={{
          opacity: isInView ? 1 : 0,
          transition: 'opacity 200ms ease',
        }}
      >
        {children}
      </Component>
    );
  }

  // Mask reveal: text slides up from y: 100% inside overflow-hidden
  if (type === 'mask') {
    return (
      <div className="overflow-hidden inline-block leading-tight">
        <Component
          ref={setRef}
          className={className}
          style={{
            transform: isInView ? 'translateY(0%)' : 'translateY(105%)',
            opacity: isInView ? 1 : 0,
            transition: `transform ${duration}ms ${EASING.custom} ${delay}ms, opacity ${duration * 0.8}ms ease ${delay}ms`,
            willChange: 'transform, opacity',
          }}
        >
          {children}
        </Component>
      </div>
    );
  }

  const getInitialTransform = () => {
    switch (type) {
      case 'up':
        return 'translateY(36px)';
      case 'down':
        return 'translateY(-36px)';
      case 'left':
        return 'translateX(-40px)';
      case 'right':
        return 'translateX(40px)';
      case 'scale':
        return 'scale(0.88)';
      default:
        return 'none';
    }
  };

  const getFinalTransform = () => {
    switch (type) {
      case 'up':
      case 'down':
        return 'translateY(0px)';
      case 'left':
      case 'right':
        return 'translateX(0px)';
      case 'scale':
        return 'scale(1)';
      default:
        return 'none';
    }
  };

  return (
    <Component
      ref={setRef}
      className={className}
      style={{
        transform: isInView ? getFinalTransform() : getInitialTransform(),
        opacity: isInView ? 1 : 0,
        transition: `transform ${duration}ms ${EASING.custom} ${delay}ms, opacity ${duration}ms ease ${delay}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </Component>
  );
};

export default Reveal;

