import { useEffect, useRef, useState } from 'react';
import { gsap } from '../utils/gsapSetup';
import './CustomCursor.css';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, .project-card, .skill-card, .service-card, .testimonial-card';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const glowRef = useRef(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!dot || !ring || !glow) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || coarse) return undefined;

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3.out' });
    const glowX = gsap.quickTo(glow, 'x', { duration: 0.65, ease: 'power3.out' });
    const glowY = gsap.quickTo(glow, 'y', { duration: 0.65, ease: 'power3.out' });

    const onMove = (e) => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
      glow.style.opacity = '1';

      dotX(e.clientX - 3.5);
      dotY(e.clientY - 3.5);
      const ringOffset = hovering ? 27 : 17;
      ringX(e.clientX - ringOffset);
      ringY(e.clientY - ringOffset);
      glowX(e.clientX - 170);
      glowY(e.clientY - 170);
    };

    const onOver = (e) => {
      if (e.target.closest(INTERACTIVE_SELECTOR)) {
        setHovering(true);
      }
    };

    const onOut = (e) => {
      if (e.target.closest(INTERACTIVE_SELECTOR)) {
        setHovering(false);
      }
    };

    const onLeave = () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      glow.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [hovering]);

  return (
    <>
      <div ref={glowRef} className="custom-cursor-glow" aria-hidden="true" />
      <div
        ref={ringRef}
        className={`custom-cursor-ring ${hovering ? 'is-hovering' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className={`custom-cursor-dot ${hovering ? 'is-hovering' : ''}`}
        aria-hidden="true"
      />
    </>
  );
}
