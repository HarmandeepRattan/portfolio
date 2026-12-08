import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, ArrowUpRight, Play } from 'lucide-react';
import { gsap, ScrollTrigger, SplitText } from '../utils/gsapSetup';
import ProjectModal from './ProjectModal';
import './ProjectsSection.css';

const CATEGORIES = [
  'All',
  'Tattoo Art',
  'Art & Illustration',
  'Graphic Design',
  'Thumbnail Design',
  'Video Editing',
  'Digital Marketing'
];

function InteractiveProjectCard({ project, index, onSelect }) {
  const floatRef = useRef(null);
  const cardRef = useRef(null);
  const floatTweenRef = useRef(null);

  useEffect(() => {
    const floatEl = floatRef.current;
    const cardEl = cardRef.current;
    if (!floatEl || !cardEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    if (!prefersReduced) {
      floatTweenRef.current = gsap.to(floatEl, {
        y: index % 2 === 0 ? -6 : 6,
        duration: 3.1 + (index % 3) * 0.55,
        delay: (index % 3) * 0.25,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    if (prefersReduced || coarse) {
      return () => floatTweenRef.current?.kill();
    }

    const rotX = gsap.quickTo(cardEl, 'rotationX', { duration: 0.4, ease: 'power3.out' });
    const rotY = gsap.quickTo(cardEl, 'rotationY', { duration: 0.4, ease: 'power3.out' });
    const scaleTo = gsap.quickTo(cardEl, 'scale', { duration: 0.35, ease: 'power3.out' });
    const liftY = gsap.quickTo(cardEl, 'y', { duration: 0.35, ease: 'power3.out' });

    const onEnter = () => {
      floatTweenRef.current?.pause();
      scaleTo(1.02);
      liftY(-6);
    };

    const onMove = (e) => {
      const rect = cardEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      rotX(-(py - 0.5) * 9);
      rotY((px - 0.5) * 9);
      cardEl.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      cardEl.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
      scaleTo(1);
      liftY(0);
      floatTweenRef.current?.resume();
    };

    cardEl.addEventListener('mouseenter', onEnter);
    cardEl.addEventListener('mousemove', onMove);
    cardEl.addEventListener('mouseleave', onLeave);

    return () => {
      floatTweenRef.current?.kill();
      cardEl.removeEventListener('mouseenter', onEnter);
      cardEl.removeEventListener('mousemove', onMove);
      cardEl.removeEventListener('mouseleave', onLeave);
    };
  }, [index]);

  return (
    <div className="project-card-slot">
      <div ref={floatRef} className="project-card-float">
        <article ref={cardRef} className="project-card" onClick={() => onSelect(project)}>
          <div className="card-glare" aria-hidden="true" />
          <div className="project-thumb">
            {project.videoUrl ? (
              <>
                <video
                  src={project.videoUrl}
                  poster={project.imageUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
                <span className="project-video-badge">
                  <Play size={10} fill="currentColor" />
                  <span>Reel</span>
                </span>
              </>
            ) : (
              <img
                src={project.imageUrl}
                alt={project.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = '/assets/avatar.png';
                }}
              />
            )}
            <div className="project-overlay">
              <span className="project-inspect-pill">
                {project.videoUrl ? <Play size={14} /> : <Eye size={14} />}
                <span>{project.videoUrl ? 'Watch Reel' : 'View Piece'}</span>
              </span>
            </div>
          </div>

          <div className="project-body">
            <div className="project-meta">
              <span>
                <strong className="project-index">{String(index + 1).padStart(2, '0')}</strong> ·{' '}
                {project.category}
              </span>
              <span className="project-year">{project.year || '2026'}</span>
            </div>

            <h3 className="project-title">{project.title}</h3>
            <p className="project-desc">{project.description}</p>

            <div className="project-footer-row">
              <div className="project-tags">
                {Array.isArray(project.tags) &&
                  project.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
              </div>
              <span className="project-arrow-chip" aria-hidden="true">
                <ArrowUpRight size={14} />
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default function ProjectsSection({ projects = [], loading }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const gridRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [projects, activeCategory]);

  // Heading SplitText reveal
  useEffect(() => {
    if (loading || projects.length === 0 || !headingRef.current) return undefined;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const headingSplit = SplitText.create(headingRef.current, {
          type: 'words',
          mask: 'words',
          aria: 'auto'
        });
        gsap.from(headingSplit.words, {
          yPercent: 105,
          opacity: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, projects]);

  // Staggered GSAP ScrollTrigger reveal on .project-card-slot + thumb clip-path reveal
  useEffect(() => {
    if (loading || filteredProjects.length === 0 || !gridRef.current) return undefined;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const slots = gsap.utils.toArray('.project-card-slot');
        if (slots.length === 0) return;

        gsap.set(slots, { y: 38, opacity: 0, scale: 0.95 });

        ScrollTrigger.batch(slots, {
          start: 'top 86%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.7,
              stagger: 0.1,
              ease: 'power3.out',
              overwrite: true,
              clearProps: 'transform'
            });

            batch.forEach((slot, idx) => {
              const thumb = slot.querySelector('.project-thumb');
              if (thumb) {
                gsap.fromTo(
                  thumb,
                  { clipPath: 'inset(100% 0% 0% 0%)' },
                  {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 0.8,
                    delay: idx * 0.08,
                    ease: 'power4.inOut'
                  }
                );
              }
            });
          }
        });
      });
    }, gridRef);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [loading, filteredProjects]);

  return (
    <section id="projects" ref={sectionRef} className="projects-section">
      <div className="container">
        <span className="eyebrow">Selected Work</span>
        <div className="projects-top-hairline" />

        <div className="projects-header-flex">
          <h2 ref={headingRef} className="display-title">
            Selected <em>Works</em>
          </h2>
          <p className="projects-side-hint">
            Custom tattoos, wall murals, illustrations, brand design, thumbnails, and video edits.
          </p>
        </div>

        <div className="projects-controls">
          <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-pill ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <span className="projects-counter">
            {String(filteredProjects.length).padStart(2, '0')} Pieces
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Loading portfolio works...</div>
        ) : filteredProjects.length === 0 ? (
          <div className="empty-state">
            No projects in <strong>{activeCategory}</strong> yet.
          </div>
        ) : (
          <div ref={gridRef} className="projects-grid">
            {filteredProjects.map((project, index) => (
              <InteractiveProjectCard
                key={project._id}
                project={project}
                index={index}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        )}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
