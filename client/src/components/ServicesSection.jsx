import { useEffect, useRef } from 'react';
import {
  Check,
  ArrowUpRight,
  PenTool,
  Palette,
  Layers,
  Sparkles,
  Film,
  TrendingUp
} from 'lucide-react';
import { gsap, SplitText } from '../utils/gsapSetup';
import MagneticButton from './MagneticButton';
import './ServicesSection.css';

const SERVICE_ICONS = [PenTool, Palette, Layers, Sparkles, Film, TrendingUp];

function InteractiveServiceCard({ service, index, onSelectService }) {
  const cardRef = useRef(null);
  const iconRef = useRef(null);
  const IconComponent = SERVICE_ICONS[index % SERVICE_ICONS.length];

  useEffect(() => {
    const cardEl = cardRef.current;
    const iconEl = iconRef.current;
    if (!cardEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let iconFloat;
    if (iconEl && !prefersReduced) {
      iconFloat = gsap.to(iconEl, {
        y: -3,
        duration: 2.4 + (index % 3) * 0.35,
        delay: index * 0.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    if (prefersReduced || coarse) {
      return () => iconFloat?.kill();
    }

    const rotX = gsap.quickTo(cardEl, 'rotationX', { duration: 0.4, ease: 'power3.out' });
    const rotY = gsap.quickTo(cardEl, 'rotationY', { duration: 0.4, ease: 'power3.out' });
    const liftY = gsap.quickTo(cardEl, 'y', { duration: 0.35, ease: 'power3.out' });

    const onEnter = () => liftY(-7);
    const onMove = (e) => {
      const rect = cardEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      rotX(-(py - 0.5) * 8);
      rotY((px - 0.5) * 8);
      cardEl.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      cardEl.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      rotX(0);
      rotY(0);
      liftY(0);
    };

    cardEl.addEventListener('mouseenter', onEnter);
    cardEl.addEventListener('mousemove', onMove);
    cardEl.addEventListener('mouseleave', onLeave);

    return () => {
      iconFloat?.kill();
      cardEl.removeEventListener('mouseenter', onEnter);
      cardEl.removeEventListener('mousemove', onMove);
      cardEl.removeEventListener('mouseleave', onLeave);
    };
  }, [index]);

  return (
    <article
      ref={cardRef}
      className={`service-card ${service.featured ? 'featured' : ''}`}
    >
      <div className="card-glare" aria-hidden="true" />
      <div>
        <div className="service-top-meta">
          <div ref={iconRef} className="service-icon-wrap">
            <IconComponent size={18} strokeWidth={1.75} />
          </div>
          {service.featured ? (
            <span className="service-badge">Most Requested</span>
          ) : (
            <span>0{index + 1}</span>
          )}
        </div>

        <h3 className="service-title service-text-animate">{service.title}</h3>
        {service.tagline && (
          <p className="service-tagline service-text-animate">{service.tagline}</p>
        )}
        <p className="service-desc service-text-animate">{service.description}</p>
      </div>

      <div>
        {Array.isArray(service.deliverables) && service.deliverables.length > 0 && (
          <ul className="service-deliverables">
            {service.deliverables.map((item) => (
              <li key={item}>
                <Check size={15} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="service-footer">
          <span className="service-turnaround">Turnaround: {service.turnaround}</span>

          <MagneticButton
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onSelectService?.(service.title)}
          >
            <span>Inquire</span>
            <ArrowUpRight size={14} />
          </MagneticButton>
        </div>
      </div>
    </article>
  );
}

export default function ServicesSection({ services = [], loading, onSelectService }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    if (loading || services.length === 0 || !sectionRef.current) return undefined;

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
            duration: 0.65,
            stagger: 0.055
          });
        }

        tl.from(
          '.service-card',
          {
            y: 40,
            opacity: 0,
            scale: 0.96,
            duration: 0.65,
            stagger: 0.1,
            clearProps: 'transform'
          },
          0.15
        )
          .from(
            '.service-icon-wrap',
            {
              scale: 0.7,
              rotate: -12,
              opacity: 0,
              duration: 0.45,
              stagger: 0.09,
              clearProps: 'transform'
            },
            0.25
          )
          .from(
            '.service-text-animate',
            {
              y: 12,
              opacity: 0,
              duration: 0.45,
              stagger: 0.04,
              clearProps: 'transform'
            },
            0.3
          );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, services]);

  return (
    <section id="services" ref={sectionRef} className="section">
      <div className="container">
        <div className="section-header section-header-row">
          <div>
            <span className="eyebrow">Services</span>
            <h2 ref={headingRef} className="display-title">
              What I can <em>create</em> for you
            </h2>
          </div>
          <p className="section-subtitle">
            From initial sketch to final delivery: clear deliverables, dedicated turnaround, and
            consistent craft across skin, print, and digital media.
          </p>
        </div>

        {loading ? (
          <div className="loading-state">Loading studio services...</div>
        ) : services.length === 0 ? (
          <div className="empty-state">No services found. Add services from Admin Panel.</div>
        ) : (
          <div className="services-grid">
            {services.map((service, index) => (
              <InteractiveServiceCard
                key={service._id}
                service={service}
                index={index}
                onSelectService={onSelectService}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
