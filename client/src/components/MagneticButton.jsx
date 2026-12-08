import { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';

/**
 * Subtle magnetic hover primitive using gsap.quickTo for 60fps pointer tracking.
 * Automatically disables on touch/coarse pointers or reduced-motion preference.
 */
export default function MagneticButton({
  as: Component = 'button',
  children,
  className = '',
  strength = 0.28,
  innerStrength = 0.14,
  ...props
}) {
  const elRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || coarsePointer) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
    const innerXTo = gsap.quickTo(inner, 'x', { duration: 0.45, ease: 'power3.out' });
    const innerYTo = gsap.quickTo(inner, 'y', { duration: 0.45, ease: 'power3.out' });

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const maxOffset = 14;
      const dx = gsap.utils.clamp(-maxOffset, maxOffset, relX * strength);
      const dy = gsap.utils.clamp(-maxOffset, maxOffset, relY * strength);

      xTo(dx);
      yTo(dy);
      innerXTo(dx * (innerStrength / strength));
      innerYTo(dy * (innerStrength / strength));
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
      innerXTo(0);
      innerYTo(0);
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);

    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [strength, innerStrength]);

  return (
    <Component ref={elRef} className={className} {...props}>
      <span
        ref={innerRef}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}
      >
        {children}
      </span>
    </Component>
  );
}
