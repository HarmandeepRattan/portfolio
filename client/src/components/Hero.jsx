import { useEffect, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { gsap, SplitText } from '../utils/gsapSetup';
import MagneticButton from './MagneticButton';
import AmbientParticles from './AmbientParticles';
import './Hero.css';

const DISCIPLINES = [
  'Video Editing',
  'Tattoo Artist',
  'Thumbnail Designer',
  'Graphic Designer',
  'Art & Illustration',
  'Digital Marketing'
];

const MORPH_SHAPES = {
  inkDrop: 'M12 2 C15 7, 19 10.5, 19 15 A7 7 0 0 1 5 15 C5 10.5, 9 7, 12 2 Z',
  starSeal:
    'M12 2 L14.8 9.2 L22 12 L14.8 14.8 L12 22 L9.2 14.8 L2 12 L9.2 9.2 Z',
  diamondNib:
    'M12 2 C16 6, 20 10, 20 12 C20 14, 16 18, 12 22 C8 18, 4 14, 4 12 C4 10, 8 6, 12 2 Z'
};

export default function Hero({ about }) {
  const heroRef = useRef(null);
  const nameRef = useRef(null);
  const professionRef = useRef(null);
  const frameRef = useRef(null);
  const morphPathRef = useRef(null);
  const stampRef = useRef(null);

  useEffect(() => {
    let ctx;
    let isCancelled = false;

    const initHeroAnimations = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (isCancelled || !heroRef.current) return;

      const mm = gsap.matchMedia();

      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const master = gsap.timeline({ defaults: { ease: 'power3.out' } });

          master.from('.hero-kicker', {
            y: 16,
            opacity: 0,
            duration: 0.5
          });

          if (nameRef.current) {
            const nameSplit = SplitText.create(nameRef.current, {
              type: 'chars',
              mask: 'chars',
              aria: 'auto'
            });
            master.from(
              nameSplit.chars,
              {
                yPercent: 110,
                opacity: 0,
                duration: 0.75,
                stagger: 0.04,
                ease: 'power4.out'
              },
              '-=0.25'
            );
          }

          if (professionRef.current) {
            const profSplit = SplitText.create(professionRef.current, {
              type: 'words',
              aria: 'auto'
            });
            master.from(
              profSplit.words,
              {
                y: 20,
                opacity: 0,
                duration: 0.6,
                stagger: 0.055
              },
              '-=0.45'
            );
          }

          master.from(
            '.hero-lead',
            {
              y: 18,
              opacity: 0,
              duration: 0.6
            },
            '-=0.35'
          );

          // Creative image clip-path reveal + de-zoom
          master.fromTo(
            '.hero-frame',
            { clipPath: 'inset(100% 0% 0% 0% round 24px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              duration: 1.0,
              ease: 'power4.inOut'
            },
            0.15
          );

          master.from(
            '.hero-frame img',
            {
              scale: 1.16,
              duration: 1.25,
              ease: 'power3.out'
            },
            0.15
          );

          master.from(
            '.hero-badge, .hero-cta-group > *',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08
            },
            '-=0.55'
          );

          master.from(
            '.hero-disciplines span',
            {
              y: 12,
              opacity: 0,
              duration: 0.45,
              stagger: 0.055
            },
            '-=0.4'
          );

          // Subtle MorphSVG emblem
          if (morphPathRef.current) {
            const morphTl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
            morphTl
              .to(morphPathRef.current, {
                morphSVG: MORPH_SHAPES.starSeal,
                duration: 1.35,
                ease: 'power2.inOut'
              })
              .to(morphPathRef.current, {
                morphSVG: MORPH_SHAPES.diamondNib,
                duration: 1.35,
                ease: 'power2.inOut',
                delay: 1.2
              })
              .to(morphPathRef.current, {
                morphSVG: MORPH_SHAPES.inkDrop,
                duration: 1.35,
                ease: 'power2.inOut',
                delay: 1.2
              });
          }

          // Background elements subtle ScrollTrigger parallax
          gsap.to('.hero-bg-orb-1', {
            yPercent: 28,
            xPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          gsap.to('.hero-bg-orb-2', {
            yPercent: -24,
            xPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          gsap.to('.hero-bg-ring', {
            yPercent: -32,
            rotation: 45,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          gsap.to('.hero-bg-lines', {
            yPercent: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          gsap.to('.hero-bg-watermark', {
            yPercent: 22,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          if (stampRef.current) {
            gsap.to(stampRef.current, {
              rotation: 360,
              duration: 18,
              repeat: -1,
              ease: 'none'
            });
          }

          gsap.to('.hero-badge', {
            y: -6,
            duration: 2.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });

          gsap.to('.hero-bg-orb', {
            scale: 1.08,
            duration: 4.5,
            stagger: 1.1,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });

          gsap.to('.hero-float-diamond', {
            rotation: 405,
            y: -14,
            duration: 7,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });

          gsap.to('.hero-visual', {
            y: -7,
            duration: 3.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
          });

          gsap.to('.hero-frame img', {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });

          // Pure GSAP 3D frame tilt
          const frameEl = frameRef.current;
          const coarse = window.matchMedia('(pointer: coarse)').matches;
          if (frameEl && !coarse) {
            const rotX = gsap.quickTo(frameEl, 'rotationX', { duration: 0.45, ease: 'power3.out' });
            const rotY = gsap.quickTo(frameEl, 'rotationY', { duration: 0.45, ease: 'power3.out' });

            const onMove = (e) => {
              const rect = frameEl.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              rotX(-ny * 8);
              rotY(nx * 8);
            };
            const onLeave = () => {
              rotX(0);
              rotY(0);
            };

            frameEl.addEventListener('mousemove', onMove);
            frameEl.addEventListener('mouseleave', onLeave);
          }
        });
      }, heroRef);
    };

    initHeroAnimations();

    return () => {
      isCancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section id="home" ref={heroRef} className="hero">
      <div className="hero-bg-layer" aria-hidden="true">
        <div className="hero-bg-lines" />
        <div className="hero-bg-watermark">PORTFOLIO</div>
        <div className="hero-bg-orb hero-bg-orb-1" />
        <div className="hero-bg-orb hero-bg-orb-2" />
        <div className="hero-bg-ring" />
        <div className="hero-float-diamond" />
        <AmbientParticles />
      </div>

      <div className="container hero-inner">
        <div className="hero-stage">
          <div>
            <div className="hero-kicker">
              <svg
                className="hero-morph-icon"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path ref={morphPathRef} d={MORPH_SHAPES.inkDrop} />
              </svg>
              <span>
                {about?.availabilityBadge || 'Video Editing, Tattoos & Creative Commissions'}
              </span>
            </div>

            <h1 ref={nameRef} className="hero-name">
              {about?.name || 'Rakeshh'}
            </h1>

            <p ref={professionRef} className="hero-subtitle">
              {about?.roleTagline ||
                'Video Editor · Tattoo Artist · Illustrator · Graphic & Thumbnail Designer'}
            </p>

            <p className="hero-lead">
              {about?.heroSummary ||
                'Crafting rhythm-driven video edits, cinematic reels, custom tattoos, fine-art illustrations, minimalist brand identities, and high-CTR YouTube thumbnails.'}
            </p>

            <a href="#about" className="hero-scroll-cue">
              <span className="hero-scroll-dot" aria-hidden="true" />
              <span>Scroll to explore</span>
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-stamp" aria-hidden="true">
              <svg ref={stampRef} viewBox="0 0 120 120">
                <defs>
                  <path
                    id="hero-stamp-circle"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text
                  fill="currentColor"
                  fontSize="9.2"
                  fontFamily="var(--font-mono)"
                  letterSpacing="2.4"
                >
                  <textPath href="#hero-stamp-circle">
                    INK · ILLUSTRATION · DESIGN · MOTION ·
                  </textPath>
                </text>
              </svg>
              <span className="hero-stamp-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0c0 6.4 5.6 12 12 12-6.4 0-12 5.6-12 12 0-6.4-5.6-12-12-12C6.4 12 12 6.4 12 0Z" />
                </svg>
              </span>
            </div>

            <div ref={frameRef} className="hero-frame">
              <img
                src={about?.heroImage || '/assets/hero-studio.jpg'}
                alt={`${about?.name || 'Rakeshh'} tattooing a custom forearm piece in the studio`}
                onError={(e) => {
                  e.currentTarget.src = '/assets/avatar.png';
                }}
              />
            </div>
            <div className="hero-badge">Studio &amp; Remote Commissions</div>
          </div>
        </div>

        <div className="hero-bottom-bar">
          <div className="hero-disciplines">
            {DISCIPLINES.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>

          <div className="hero-cta-group">
            <MagneticButton as="a" href="#projects" className="btn btn-primary">
              <span>Explore Work</span>
              <ArrowDownRight size={17} />
            </MagneticButton>
            <MagneticButton as="a" href="#contact" className="btn btn-secondary">
              <span>Get in Touch</span>
              <ArrowUpRight size={16} />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
