import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProjectsSection, { CATEGORIES } from '../components/ProjectsSection';
import Footer from '../components/Footer';
import { aboutApi, projectsApi } from '../services/api';
import './WorkPage.css';

/** Every project, filterable by category (?category=Video+Editing). */
export default function WorkPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const requested = searchParams.get('category');
  const category = CATEGORIES.includes(requested) ? requested : 'All';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const previousTitle = document.title;
    document.title = 'All Works — Rakeshh';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    let active = true;

    projectsApi
      .list()
      .then((res) => active && setProjects(res.data || []))
      .catch((err) => active && setError(err.message || 'Unable to load projects.'))
      .finally(() => active && setLoading(false));

    // Only used by the footer, which has its own fallbacks.
    aboutApi
      .get()
      .then((res) => active && setAbout(res.data || null))
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleCategoryChange = (next) => {
    setSearchParams(next === 'All' ? {} : { category: next }, { replace: true });
  };

  return (
    <div className="work-page">
      <div className="container">
        <Link to="/#projects" className="work-back">
          <ArrowLeft size={15} />
          <span>Back to Home</span>
        </Link>
      </div>

      {error ? (
        <div className="container empty-state">{error}</div>
      ) : (
        <ProjectsSection
          projects={projects}
          loading={loading}
          showAll
          category={category}
          onCategoryChange={handleCategoryChange}
        />
      )}
      <Footer about={about} />
    </div>
  );
}
