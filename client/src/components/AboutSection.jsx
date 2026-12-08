import { useEffect, useRef } from 'react';
import { gsap, SplitText } from '../utils/gsapSetup';
import './AboutSection.css';

const DEFAULT_STATS = [
  { target: 180, suffix: '+', label: 'Tattoos & Artworks' },
  { target: 320, suffix: '+', label: 'Thumbnails & Designs' },
  { target: 6, suffix: '', label: 'Creative Crafts' }
];

export default function AboutSection({ about }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const statsList = about?.stats?.length ? about.stats : DEFAULT_STATS;

  useEffect(() => {
    let ctx;
    let isCancelled = false;

    const initAboutGsap = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (isCancelled || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const tl = gsap.timeline({
            defaults: { ease: 'power3.out' },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76%',
              toggleActions: 'play none none reverse'
            }
          });

          // 1. Editorial card & image mask reveal with slight stagger
          tl.from('.about-card', {
            y: 28,
            opacity: 0,
            duration: 0.7
          })
            .fromTo(
              '.about-portrait-media',
              { clipPath: 'inset(0% 100% 0% 0% round 16px)' },
              {
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                duration: 0.95,
                ease: 'power4.inOut'
              },
              0.12
            )
            .from(
              '.about-portrait-img',
              {
                scale: 1.14,
                duration: 1.1
              },
              0.12
            );

          // 2. Word-by-word heading reveal
          if (headingRef.current) {
            const headingSplit = SplitText.create(headingRef.current, {
              type: 'words',
              mask: 'words',
              aria: 'auto'
            });
            tl.from(
              headingSplit.words,
              {
                yPercent: 105,
                opacity: 0,
                duration: 0.65,
                stagger: 0.055
              },
              0.2
            );
          }

          // 3. Paragraphs fade in & move upward
          tl.from(
            '.about-paragraph',
            {
              y: 24,
              opacity: 0,
              duration: 0.6,
              stagger: 0.14
            },
            0.35
          );

          // 4. Stats stagger + smooth GSAP count-up
          tl.from(
            '.about-stat-item',
            {
              y: 16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08
            },
            '-=0.3'
          );

          gsap.utils.toArray('.about-stat-value').forEach((el, idx) => {
            const stat = statsList[idx];
            if (!stat) return;
            const counter = { val: 0 };
            gsap.to(counter, {
              val: stat.target,
              duration: 1.4,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.about-stats',
                start: 'top 86%',
                once: true
              },
              onUpdate: () => {
                el.textContent = `${Math.round(counter.val)}${stat.suffix}`;
              }
            });
          });

          // Subtle floating star rotation + portrait parallax
          gsap.to('.about-hello-star', {
            rotation: 180,
            duration: 9,
            repeat: -1,
            ease: 'none'
          });

          gsap.to('.about-portrait-card', {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7
            }
          });
        });
      }, sectionRef);
    };

    initAboutGsap();

    return () => {
      isCancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className="section">
      <div className="container about-grid">
        <div className="about-card">
          <div className="about-hello-row">
            <svg viewBox="0 0 24 24" className="about-hello-star" aria-hidden="true">
              <path
                d="M12 0c0 6.4 5.6 12 12 12-6.4 0-12 5.6-12 12 0-6.4-5.6-12-12-12C6.4 12 12 6.4 12 0Z"
                fill="currentColor"
              />
            </svg>
            <span>HELLO !</span>
          </div>

          <h2 ref={headingRef} className="about-lead-serif">
            {about?.helloHeading ||
              "I'm Rakeshh — Video Editor, Tattoo Artist, Illustrator & Visual Designer."}
          </h2>

          <div className="about-copy">
            <p className="about-paragraph">
              {about?.bioPrimary ||
                'My core craft is rhythm-driven video editing—shaping pacing, sound design, VFX transitions, and color grading for documentaries, studio reels, and high-retention creator films.'}
            </p>
            {(about?.bioSecondary || !about) && (
              <p className="about-paragraph">
                {about?.bioSecondary ||
                  'Alongside post-production, my tactile background on paper and skin bridges custom tattoo artistry, fine-art illustration, minimalist brand identities, high-CTR YouTube thumbnails, and digital growth campaigns.'}
              </p>
            )}
          </div>

          <div className="about-stats">
            {statsList.map((stat) => (
              <div key={stat.label} className="about-stat-item">
                <div className="about-stat-value">
                  {stat.target}
                  {stat.suffix}
                </div>
                <div className="about-stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="about-portrait-card">
          <div className="about-portrait-media">
            <img
              src={about?.profileImage || '/assets/avatar.png'}
              alt={`${about?.name || 'Rakeshh'} Creative Studio Portrait`}
              className="about-portrait-img"
            />
          </div>
          <div className="about-portrait-meta">
            <div>
              <strong>{about?.name || 'Rakeshh'}</strong> · Creative Studio
            </div>
            <span>Ink &amp; Digital</span>
          </div>
        </div>
      </div>
    </section>
  );
}
