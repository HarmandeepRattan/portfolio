import { useEffect, useRef } from 'react';
import { Quote } from 'lucide-react';
import { gsap, SplitText } from '../utils/gsapSetup';
import './TestimonialsSection.css';

const TESTIMONIALS = [
  {
    quote:
      'Every cut, sound hit, and VFX transition in our reel kept viewers locked in past the 80% retention mark.',
    name: 'FrameShift Media',
    role: 'YouTube Channel · 400K+'
  },
  {
    quote:
      'Rakeshh sketched my forearm dragon & Hannya concept on the spot and nailed both the stencil flow and crisp shading.',
    name: 'Arjun Malhotra',
    role: 'Custom Sleeve Client'
  },
  {
    quote:
      'Our packaging, launch visuals, and thumbnails doubled our click-through rate in the very first week of rollout.',
    name: 'Kala Botanicals',
    role: 'Brand & Campaign Client'
  }
];

export default function TestimonialsSection() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    if (!sectionRef.current) return undefined;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (headingRef.current) {
          const split = SplitText.create(headingRef.current, {
            type: 'words',
            mask: 'words',
            aria: 'auto'
          });
          gsap.from(split.words, {
            yPercent: 105,
            opacity: 0,
            duration: 0.65,
            stagger: 0.055,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse'
            }
          });
        }

        const cards = gsap.utils.toArray('.testimonial-card');
        gsap.from(cards, {
          y: 34,
          opacity: 0,
          scale: 0.96,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.testimonials-grid',
            start: 'top 84%',
            toggleActions: 'play none none reverse'
          }
        });

        cards.forEach((card, idx) => {
          gsap.to(card, {
            y: idx % 2 === 0 ? -4 : 4,
            duration: 3.3 + idx * 0.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });

          const coarse = window.matchMedia('(pointer: coarse)').matches;
          if (!coarse) {
            card.addEventListener('mousemove', (e) => {
              const rect = card.getBoundingClientRect();
              const px = ((e.clientX - rect.left) / rect.width) * 100;
              const py = ((e.clientY - rect.top) / rect.height) * 100;
              card.style.setProperty('--glare-x', `${px.toFixed(1)}%`);
              card.style.setProperty('--glare-y', `${py.toFixed(1)}%`);
            });
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section aria-label="Client Testimonials" ref={sectionRef} className="section testimonials-section">
      <div className="container">
        <div className="section-header section-header-row">
          <div>
            <span className="eyebrow">Client Notes</span>
            <h2 ref={headingRef} className="display-title">
              Words from <em>Collaborators</em>
            </h2>
          </div>
          <p className="section-subtitle">
            Feedback from creators, tattoo clients, and independent brands across video, skin, and
            visual identity.
          </p>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.name} className="testimonial-card">
              <div className="card-glare" aria-hidden="true" />
              <Quote size={22} className="testimonial-quote-icon" />
              <p className="testimonial-text">&ldquo;{item.quote}&rdquo;</p>
              <div className="testimonial-author">
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
