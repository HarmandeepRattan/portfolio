import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '../utils/gsapSetup';
import MagneticButton from './MagneticButton';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'About', hash: '#about' },
  { label: 'Skills', hash: '#skills' },
  { label: 'Services', hash: '#services' },
  { label: 'Portfolio', hash: '#projects' },
  { label: 'Videos', hash: '#videos' },
  { label: 'Contact', hash: '#contact' }
];

export default function Navbar() {
  const navRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(navRef.current, {
          y: -18,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      });
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 32,
      onEnter: () => setScrolled(true),
      onLeaveBack: () => setScrolled(false)
    });

    setScrolled(window.scrollY > 32);

    const sectionTriggers = NAV_ITEMS.map((item) => {
      const el = document.querySelector(item.hash);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onEnter: () => setActiveHash(item.hash),
        onEnterBack: () => setActiveHash(item.hash)
      });
    }).filter(Boolean);

    return () => {
      trigger.kill();
      sectionTriggers.forEach((t) => t.kill());
    };
  }, [location.pathname]);

  const handleSectionClick = (e, hash) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveHash(hash);

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 140);
      return;
    }

    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header ref={navRef} className={`navbar ${scrolled || mobileOpen ? 'is-scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Link
          to="/"
          className="navbar-brand"
          onClick={() => {
            setMobileOpen(false);
            setActiveHash('');
          }}
        >
          <span className="brand-wordmark">
            Rakeshh<span className="brand-dot">.</span>
          </span>
          <span className="brand-tag">Creative Studio</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.hash}
              href={`/${item.hash}`}
              className={`nav-link ${activeHash === item.hash ? 'is-active' : ''}`}
              onClick={(e) => handleSectionClick(e, item.hash)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="navbar-actions">
          <MagneticButton
            as="a"
            href="/#contact"
            className="btn btn-primary btn-sm"
            onClick={(e) => handleSectionClick(e, '#contact')}
          >
            <span>Book Now</span>
            <ArrowUpRight size={14} />
          </MagneticButton>

          <button
            type="button"
            className="menu-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className="container mobile-drawer-links">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.hash}
                  href={`/${item.hash}`}
                  onClick={(e) => handleSectionClick(e, item.hash)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
