import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, ArrowUpRight, Film } from 'lucide-react';
import { gsap, SplitText } from '../utils/gsapSetup';
import MagneticButton from './MagneticButton';
import './VideoSection.css';

export default function VideoSection({ projects = [], loading, onBookVideo }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const videoRef = useRef(null);

  const videoProjects = useMemo(
    () => projects.filter((p) => Boolean(p.videoUrl)),
    [projects]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const activeVideo = videoProjects[activeIndex] || {
    title: 'Dragon & Hannya Sleeve — Tattoo & VFX Reel',
    category: 'Video Editing',
    year: '2026',
    clientName: 'Rakeshh Inkz Studio',
    description:
      'Full studio session and VFX showcase edit for a custom Japanese dragon and Hannya mask upper-arm sleeve, combining stencil-to-skin storytelling with flame and glow motion transitions.',
    imageUrl: '/assets/hero-studio.jpg',
    videoUrl: '/assets/videos/dragon-hannya-reel.mp4',
    tools: ['Rotary Machine', 'Premiere Pro', 'After Effects', 'VFX Transitions']
  };

  useEffect(() => {
    if (activeIndex >= videoProjects.length && videoProjects.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, videoProjects.length]);

  useEffect(() => {
    if (loading || !sectionRef.current) return undefined;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            toggleActions: 'play none none reverse'
          }
        });

        if (headingRef.current) {
          const headingSplit = SplitText.create(headingRef.current, {
            type: 'words',
            mask: 'words',
            aria: 'auto'
          });
          tl.from(headingSplit.words, {
            yPercent: 105,
            opacity: 0,
            duration: 0.7,
            stagger: 0.055
          });
        }

        tl.fromTo(
          '.video-frame-media',
          { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.95,
            ease: 'power4.inOut'
          },
          0.12
        ).from(
          '.video-animate-item',
          {
            y: 22,
            opacity: 0,
            duration: 0.6,
            stagger: 0.09,
            clearProps: 'transform,opacity'
          },
          0.25
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [loading]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    el.muted = nextMuted;
    setMuted(nextMuted);
  };

  return (
    <section id="videos" ref={sectionRef} className="section video-section">
      <div className="container">
        <div className="section-header section-header-row">
          <div>
            <span className="eyebrow">Video &amp; Reels</span>
            <h2 ref={headingRef} className="display-title">
              Motion, Ink &amp; <em>Visual Edits</em>
            </h2>
          </div>
          <p className="section-subtitle">
            Studio tattoo reels, VFX motion edits, and rhythm-driven storytelling crafted for high
            audience retention.
          </p>
        </div>

        <div className="video-stage">
          <div className="video-frame-shell">
            <div className="video-frame-media">
              <span className="video-reel-pill">
                <span className="video-reel-dot" />
                <span>Studio Reel</span>
              </span>

              <div className="video-overlay-controls">
                <button
                  type="button"
                  className="video-ctrl-btn"
                  aria-label={playing ? 'Pause reel' : 'Play reel'}
                  onClick={togglePlay}
                >
                  {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
                </button>
                <button
                  type="button"
                  className="video-ctrl-btn"
                  aria-label={muted ? 'Unmute reel' : 'Mute reel'}
                  onClick={toggleMute}
                >
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>

              <video
                ref={videoRef}
                key={activeVideo.videoUrl}
                src={activeVideo.videoUrl}
                poster={activeVideo.imageUrl}
                autoPlay
                muted={muted}
                loop
                playsInline
                controls
                preload="metadata"
              />
            </div>
          </div>

          <div className="video-details">
            <div className="video-meta-row video-animate-item">
              <span>{activeVideo.category}</span>
              <span className="video-meta-line" aria-hidden="true" />
              <span className="video-meta-year">{activeVideo.year || '2026'}</span>
            </div>

            <h3 className="video-title video-animate-item">{activeVideo.title}</h3>
            <p className="video-desc video-animate-item">{activeVideo.description}</p>

            {Array.isArray(activeVideo.tools) && activeVideo.tools.length > 0 && (
              <div className="video-tools-row video-animate-item">
                {activeVideo.tools.map((tool) => (
                  <span key={tool} className="video-tool-chip">
                    {tool}
                  </span>
                ))}
              </div>
            )}

            <div className="video-actions video-animate-item">
              <MagneticButton
                type="button"
                className="btn btn-primary"
                onClick={() => onBookVideo?.('Editorial Video Editing')}
              >
                <span>Book a Video / Reel Edit</span>
                <ArrowUpRight size={16} />
              </MagneticButton>
              <MagneticButton
                type="button"
                className="btn btn-secondary"
                onClick={toggleMute}
              >
                {muted ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <span>{muted ? 'Unmute Audio' : 'Mute Audio'}</span>
              </MagneticButton>
            </div>

            {videoProjects.length > 1 && (
              <div className="video-playlist video-animate-item">
                <span className="video-playlist-label">
                  All Studio Reels ({videoProjects.length})
                </span>
                <div className="video-playlist-items">
                  {videoProjects.map((item, idx) => (
                    <button
                      key={item._id || item.title}
                      type="button"
                      className={`video-playlist-btn ${idx === activeIndex ? 'active' : ''}`}
                      onClick={() => {
                        setActiveIndex(idx);
                        setPlaying(true);
                      }}
                    >
                      <Film size={15} />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
