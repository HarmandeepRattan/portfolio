import { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';

/**
 * Ultra-subtle ambient pointer glow on desktop (hidden on touch/reduced-motion).
 */
export default function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || coarse) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3.out' });

    const onMove = (e) => {
      el.style.opacity = '1';
      xTo(e.clientX - 180);
      yTo(e.clientY - 180);
    };

    const onLeave = () => {
      el.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '360px',
        height: '360px',
        borderRadius: '50%',
        background:
          'radial-gradient(circle, rgba(196, 84, 64, 0.08) 0%, rgba(115, 99, 181, 0.05) 45%, transparent 72%)',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0,
        transition: 'opacity 0.4s ease',
        willChange: 'transform'
      }}
    />
  );
}
