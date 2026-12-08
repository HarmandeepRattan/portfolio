import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '../utils/gsapSetup';
import './Footer.css';

export default function Footer({ about }) {
  const footerRef = useRef(null);
  const name = about?.name || 'Rakeshh';
  const igUrl = about?.instagramUrl || 'https://www.instagram.com/rtistt_25/';
  const igHandle = about?.instagramHandle || '@rtistt_25';
  const ytUrl = about?.youtubeUrl || 'https://youtube.com';
  // const beUrl = about?.behanceUrl || 'https://behance.net';

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.footer-col', {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 88%',
            once: true
          }
        });
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-col">
            <div className="footer-brand">
              {name}
              <span>.</span>
            </div>
            <p className="footer-desc">
              Multidisciplinary creative studio crafting custom tattoos, archival illustrations,
              minimalist brand design, high-CTR thumbnails, video edits, and growth campaigns.
            </p>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-list">
              <li>
                <a href="/#about">About Me</a>
              </li>
              <li>
                <a href="/#skills">Creative Skills</a>
              </li>
              <li>
                <a href="/#services">Services</a>
              </li>
              <li>
                <a href="/#projects">Selected Works</a>
              </li>
              <li>
                <a href="/#videos">Video &amp; Reels</a>
              </li>
              <li>
                <Link to="/admin/login">Admin Login</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Connect</h3>
            <ul className="footer-list">
              <li>
                <a href={igUrl} target="_blank" rel="noreferrer">
                  Instagram ({igHandle})
                </a>
              </li>
              <li>
                {/* <a href={beUrl} target="_blank" rel="noreferrer">
                  Behance
                </a> */}
              </li>
              <li>
                <a href={ytUrl} target="_blank" rel="noreferrer">
                  YouTube
                </a>
              </li>
              <li>
                <a href="/#contact">Book a Commission</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
          <p>Video Editing · Tattoo Art · Illustration · Graphic &amp; Thumbnail Design</p>
        </div>
      </div>
    </footer>
  );
}
