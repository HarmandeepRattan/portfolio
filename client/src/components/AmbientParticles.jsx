import { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';

const PARTICLES = [
  { top: '14%', left: '12%', size: 6, color: 'rgba(196, 84, 64, 0.25)' },
  { top: '26%', left: '46%', size: 5, color: 'rgba(115, 99, 181, 0.22)' },
  { top: '62%', left: '18%', size: 7, color: 'rgba(61, 138, 114, 0.22)' },
  { top: '74%', left: '54%', size: 5, color: 'rgba(176, 135, 73, 0.24)' },
  { top: '38%', left: '84%', size: 6, color: 'rgba(196, 84, 64, 0.2)' },
  { top: '82%', left: '86%', size: 8, color: 'rgba(115, 99, 181, 0.2)' }
];

export default function AmbientParticles() {
  const containerRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.ambient-dot').forEach((dot, idx) => {
          gsap.to(dot, {
            y: idx % 2 === 0 ? -18 : 18,
            x: idx % 3 === 0 ? 12 : -10,
            duration: 4 + idx * 0.7,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0
      }}
    >
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="ambient-dot"
          style={{
            position: 'absolute',
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: '50%',
            backgroundColor: p.color,
            willChange: 'transform'
          }}
        />
      ))}
    </div>
  );
}
