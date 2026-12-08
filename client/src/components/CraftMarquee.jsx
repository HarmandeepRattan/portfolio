import { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';
import './CraftMarquee.css';

const MARQUEE_ITEMS = [
  'Video Editing',
  'Color Grading & VFX',
  'Custom Tattoo Art',
  'High-CTR Thumbnails',
  'Graphic Design',
  'Art & Illustration',
  'Brand Identity',
  'Digital Marketing'
];

function MarqueeGroup() {
  return (
    <div className="craft-marquee-group">
      {MARQUEE_ITEMS.map((item) => (
        <span key={item} className="craft-marquee-item">
          <span>{item}</span>
          <svg viewBox="0 0 24 24" className="craft-marquee-star" aria-hidden="true">
            <path
              d="M12 0c0 6.4 5.6 12 12 12-6.4 0-12 5.6-12 12 0-6.4-5.6-12-12-12C6.4 12 12 6.4 12 0Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function CraftMarquee() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tween = gsap.to(track, {
          xPercent: -50,
          duration: 28,
          repeat: -1,
          ease: 'none'
        });

        const slowDown = () => gsap.to(tween, { timeScale: 0.25, duration: 0.4 });
        const speedUp = () => gsap.to(tween, { timeScale: 1, duration: 0.4 });

        track.addEventListener('mouseenter', slowDown);
        track.addEventListener('mouseleave', speedUp);

        return () => {
          track.removeEventListener('mouseenter', slowDown);
          track.removeEventListener('mouseleave', speedUp);
        };
      });
    }, trackRef);

    return () => ctx.revert();
  }, []);

  return (
    <section aria-label="Creative disciplines ribbon" className="craft-marquee">
      <div ref={trackRef} className="craft-marquee-track">
        <MarqueeGroup />
        <MarqueeGroup aria-hidden="true" />
      </div>
    </section>
  );
}
