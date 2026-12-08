import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Clock, Send, Instagram, Youtube, Globe } from 'lucide-react';
import { gsap, SplitText } from '../utils/gsapSetup';
import { contactApi } from '../services/api';
import MagneticButton from './MagneticButton';
import './ContactSection.css';

const SERVICE_OPTIONS = [
  'Editorial Video Editing',
  'High-CTR YouTube Thumbnails',
  'Custom Tattoo Design & Session',
  'Brand Identity & Graphic Design',
  'Bespoke Illustration & Artwork',
  'Creative Digital Marketing',
  'General Inquiry'
];

export default function ContactSection({ preselectedService = '', about }) {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    serviceInterest: 'Editorial Video Editing',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, serviceInterest: preselectedService }));
    }
  }, [preselectedService]);

  useEffect(() => {
    let ctx;
    let isCancelled = false;

    const initContactGsap = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (isCancelled || !sectionRef.current) return;

      const mm = gsap.matchMedia();

      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          // Smooth final background transition into soft editorial shell
          gsap.fromTo(
            sectionRef.current,
            { backgroundColor: '#faf8f5' },
            {
              backgroundColor: '#f3eff7',
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 80%',
                end: 'center center',
                scrub: true
              }
            }
          );

          // Word-by-word heading reveal
          if (headingRef.current) {
            const headingSplit = SplitText.create(headingRef.current, {
              type: 'words',
              mask: 'words',
              aria: 'auto'
            });
            gsap.from(headingSplit.words, {
              yPercent: 105,
              opacity: 0,
              duration: 0.7,
              stagger: 0.055,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 78%',
                toggleActions: 'play none none reverse'
              }
            });
          }

          // Contact details & social pills staggered fade-in
          gsap.from('.contact-info-item', {
            y: 22,
            opacity: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.contact-info-list',
              start: 'top 84%',
              toggleActions: 'play none none reverse'
            }
          });

          gsap.from('.social-row > *', {
            y: 16,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.social-row',
              start: 'top 88%',
              toggleActions: 'play none none reverse'
            }
          });

          gsap.from('.contact-form-card', {
            y: 28,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: '.contact-form-card',
              start: 'top 84%',
              toggleActions: 'play none none reverse'
            }
          });
        });
      }, sectionRef);
    };

    initContactGsap();

    return () => {
      isCancelled = true;
      ctx?.revert();
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await contactApi.send(formData);
      setStatus({
        type: 'success',
        message: response.message || 'Your message has been sent!'
      });
      setFormData({
        name: '',
        email: '',
        serviceInterest: 'Editorial Video Editing',
        message: ''
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Could not send message. Please check your details.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="section contact-section">
      <div className="container">
        <div className="contact-header-center">
          <span className="eyebrow">Contact Me</span>
          <h2 ref={headingRef} className="display-title">
            Get In <em>Touch</em>
          </h2>
          <p className="section-subtitle">
            Have a custom tattoo concept, brand identity brief, thumbnail package, or video project
            in mind? Let&apos;s discuss your project.
          </p>
        </div>

        <div className="contact-grid">
          <div>
            <div className="contact-info-list" style={{ marginTop: 0 }}>
            <div className="contact-info-item">
              <div className="contact-info-icon">
                <Mail size={18} />
              </div>
              <div>
                <strong>Direct Studio Email</strong>
                <span>{about?.studioEmail || 'hello@rakeshh.studio'}</span>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-info-icon">
                <MapPin size={18} />
              </div>
              <div>
                <strong>Studio &amp; Remote</strong>
                <span>
                  {about?.studioLocation || 'Private Tattoo Studio · Worldwide Digital Commissions'}
                </span>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-info-icon">
                <Clock size={18} />
              </div>
              <div>
                <strong>Booking Window</strong>
                <span>Currently accepting bookings &amp; creator retainers</span>
              </div>
            </div>
          </div>

          <div className="social-row">
            <MagneticButton
              as="a"
              href={about?.instagramUrl || 'https://www.instagram.com/rtistt_25/'}
              target="_blank"
              rel="noreferrer"
              className="social-pill"
            >
              <Instagram size={15} />
              <span>{about?.instagramHandle || '@rtistt_25'}</span>
            </MagneticButton>
            <MagneticButton
              as="a"
              href={about?.youtubeUrl || 'https://youtube.com'}
              target="_blank"
              rel="noreferrer"
              className="social-pill"
            >
              <Youtube size={15} />
              <span>YouTube</span>
            </MagneticButton>
            <MagneticButton
              as="a"
              href={about?.behanceUrl || 'https://behance.net'}
              target="_blank"
              rel="noreferrer"
              className="social-pill"
            >
              <Globe size={15} />
              <span>Behance</span>
            </MagneticButton>
          </div>
        </div>

        <div className="contact-form-card">
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  placeholder="alex@studio.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contact-service">Service or Discipline</label>
              <select
                id="contact-service"
                name="serviceInterest"
                value={formData.serviceInterest}
                onChange={handleChange}
              >
                {SERVICE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Project Details / Tattoo Idea</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                minLength={10}
                placeholder="Share your vision, placement/dimensions, timeline, or channel goals..."
                value={formData.message}
                onChange={handleChange}
              />
            </div>

            {status.message && (
              <div className={`form-feedback ${status.type}`} role="status">
                {status.message}
              </div>
            )}

            <MagneticButton type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              <span>{submitting ? 'Sending Inquiry...' : 'Send Inquiry'}</span>
            </MagneticButton>
          </form>
        </div>
        </div>
      </div>
    </section>
  );
}
