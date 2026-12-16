import { useEffect, useState } from 'react';
import { ScrollTrigger } from '../utils/gsapSetup';
import Hero from '../components/Hero';
import CraftMarquee from '../components/CraftMarquee';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import ServicesSection from '../components/ServicesSection';
import ProjectsSection from '../components/ProjectsSection';
import VideoSection from '../components/VideoSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import { aboutApi, projectsApi, servicesApi, skillsApi } from '../services/api';

export default function HomePage() {
  const [about, setAbout] = useState(null);
  const [skills, setSkills] = useState([]);
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    let active = true;

    async function loadPortfolioData() {
      // allSettled: one failing endpoint should not hide the data that did load.
      const [aboutRes, skillsRes, servicesRes, projectsRes] = await Promise.allSettled([
        aboutApi.get(),
        skillsApi.list(),
        servicesApi.list(),
        projectsApi.list()
      ]);
      if (!active) return;

      if (aboutRes.status === 'fulfilled') setAbout(aboutRes.value.data || null);
      if (skillsRes.status === 'fulfilled') setSkills(skillsRes.value.data || []);
      if (servicesRes.status === 'fulfilled') setServices(servicesRes.value.data || []);
      if (projectsRes.status === 'fulfilled') setProjects(projectsRes.value.data || []);

      const failed = [aboutRes, skillsRes, servicesRes, projectsRes].find(
        (res) => res.status === 'rejected'
      );
      if (failed) {
        setError(failed.reason?.message || 'Unable to connect to the portfolio API.');
      }
      setLoading(false);
    }

    loadPortfolioData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      const id = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        // Arriving from another page at e.g. /#projects: the section only exists now.
        const target = document.getElementById(window.location.hash.slice(1));
        target?.scrollIntoView({ behavior: 'instant' });
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [loading]);

  const handleSelectService = (serviceTitle) => {
    setSelectedService(serviceTitle);
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {error && (
        <div
          style={{
            backgroundColor: '#fdeeee',
            color: '#9e2727',
            padding: '0.75rem 1.25rem',
            textAlign: 'center',
            fontSize: '0.88rem',
            borderBottom: '1px solid #f4c2c2'
          }}
        >
          Backend notice: {error}
        </div>
      )}
      <Hero about={about} />
      <CraftMarquee />
      <AboutSection about={about} />
      <SkillsSection skills={skills} loading={loading} />
      <ServicesSection
        services={services}
        loading={loading}
        onSelectService={handleSelectService}
      />
      <ProjectsSection projects={projects} loading={loading} />
      <VideoSection
        projects={projects}
        loading={loading}
        onBookVideo={handleSelectService}
      />
      <TestimonialsSection />
      <ContactSection preselectedService={selectedService} about={about} />
      <Footer about={about} />
    </>
  );
}
