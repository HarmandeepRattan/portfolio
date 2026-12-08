import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight, Play } from 'lucide-react';
import './ProjectModal.css';

export default function ProjectModal({ project, onClose }) {
  const [activeMedia, setActiveMedia] = useState({ type: 'image', url: '' });

  useEffect(() => {
    if (project) {
      if (project.videoUrl) {
        setActiveMedia({ type: 'video', url: project.videoUrl });
      } else {
        setActiveMedia({ type: 'image', url: project.imageUrl });
      }
    }
  }, [project]);

  useEffect(() => {
    if (!project) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  const allImages = project
    ? [project.imageUrl, ...(Array.isArray(project.galleryImages) ? project.galleryImages : [])].filter(
        Boolean
      )
    : [];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            className="modal-card"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close project details"
            >
              <X size={18} />
            </button>

            <div className="modal-media-column">
              <div className="modal-media">
                {activeMedia.type === 'video' ? (
                  <video
                    src={activeMedia.url}
                    poster={project.imageUrl}
                    controls
                    autoPlay
                    playsInline
                    style={{ width: '100%', height: '100%', maxHeight: '72vh', objectFit: 'contain' }}
                  />
                ) : (
                  <img
                    src={activeMedia.url || project.imageUrl}
                    alt={project.title}
                    onError={(e) => {
                      e.currentTarget.src = '/assets/avatar.png';
                    }}
                  />
                )}
              </div>

              {(project.videoUrl || allImages.length > 1) && (
                <div className="modal-gallery-strip">
                  {project.videoUrl && (
                    <button
                      type="button"
                      className={`modal-gallery-thumb ${activeMedia.type === 'video' ? 'active' : ''}`}
                      onClick={() => setActiveMedia({ type: 'video', url: project.videoUrl })}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(196, 84, 64, 0.25)',
                        color: '#ffffff'
                      }}
                      title="Play Reel Video"
                    >
                      <Play size={16} fill="currentColor" />
                    </button>
                  )}
                  {allImages.map((imgUrl) => (
                    <button
                      key={imgUrl}
                      type="button"
                      className={`modal-gallery-thumb ${
                        activeMedia.type === 'image' && activeMedia.url === imgUrl ? 'active' : ''
                      }`}
                      onClick={() => setActiveMedia({ type: 'image', url: imgUrl })}
                    >
                      <img src={imgUrl} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-content">
              <span className="modal-category">{project.category}</span>
              <h3 className="modal-title">{project.title}</h3>

              <div className="modal-meta-row">
                <span>
                  Client: <strong>{project.clientName || 'Studio Commission'}</strong>
                </span>
                <span>
                  Year: <strong>{project.year || '2026'}</strong>
                </span>
              </div>

              <p className="modal-desc">{project.description}</p>

              {Array.isArray(project.tools) && project.tools.length > 0 && (
                <div className="modal-tools-block">
                  <span className="modal-tools-label">Tools &amp; Medium</span>
                  <div className="modal-tags">
                    {project.tools.map((tool) => (
                      <span key={tool} className="project-tag">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(project.tags) && project.tags.length > 0 && (
                <div className="modal-tags">
                  {project.tags.map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="modal-actions">
                <a
                  href="#contact"
                  className="btn btn-primary btn-sm"
                  onClick={() => onClose()}
                >
                  <span>Request Similar Work</span>
                  <ArrowUpRight size={14} />
                </a>

                {project.externalLink && (
                  <a
                    href={project.externalLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <span>View Live Project</span>
                    <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
