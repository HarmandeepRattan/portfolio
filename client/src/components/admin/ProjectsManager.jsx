import { useRef, useState } from 'react';
import { Pencil, Trash2, Plus, RotateCcw, Eye, EyeOff, Upload } from 'lucide-react';
import { projectsApi, uploadApi } from '../../services/api';
import ImageUploader from './ImageUploader';

const PROJECT_CATEGORIES = [
  'Tattoo Art',
  'Art & Illustration',
  'Graphic Design',
  'Thumbnail Design',
  'Video Editing',
  'Digital Marketing'
];

const INITIAL_PROJECT = {
  title: '',
  category: 'Tattoo Art',
  description: '',
  imageUrl: '',
  videoUrl: '',
  galleryImages: [],
  clientName: 'Studio Commission',
  year: String(new Date().getFullYear()),
  tools: '',
  tags: '',
  externalLink: '',
  published: true,
  featured: false,
  order: 0
};

export default function ProjectsManager({ projects, onRefresh }) {
  const videoInputRef = useRef(null);
  const [form, setForm] = useState(INITIAL_PROJECT);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    setFeedback({ type: '', message: '' });
    try {
      const res = await uploadApi.uploadVideo(file);
      setForm((prev) => ({ ...prev, videoUrl: res.url || '' }));
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.imageUrl) {
      setFeedback({ type: 'error', message: 'Please upload or enter a project thumbnail URL.' });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', message: '' });

    const parseList = (str) =>
      String(str || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

    const payload = {
      ...form,
      order: Number(form.order) || 0,
      tools: parseList(form.tools),
      tags: parseList(form.tags)
    };

    try {
      if (editingId) {
        await projectsApi.update(editingId, payload);
        setFeedback({ type: 'success', message: 'Project updated.' });
      } else {
        await projectsApi.create(payload);
        setFeedback({ type: 'success', message: 'Project created.' });
      }
      setEditingId(null);
      setForm(INITIAL_PROJECT);
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      category: project.category || 'Tattoo Art',
      description: project.description || '',
      imageUrl: project.imageUrl || '',
      videoUrl: project.videoUrl || '',
      galleryImages: Array.isArray(project.galleryImages) ? project.galleryImages : [],
      clientName: project.clientName || '',
      year: project.year || '',
      tools: Array.isArray(project.tools) ? project.tools.join(', ') : '',
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      externalLink: project.externalLink || '',
      published: project.published !== false,
      featured: Boolean(project.featured),
      order: project.order ?? 0
    });
    setFeedback({ type: '', message: '' });
  };

  const handleTogglePublish = async (project) => {
    try {
      await projectsApi.togglePublish(project._id, !project.published);
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    try {
      await projectsApi.remove(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_PROJECT);
      }
      setFeedback({ type: 'success', message: 'Project deleted.' });
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="admin-panel-grid">
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">{editingId ? 'Edit Project' : 'Add Project'}</h2>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="proj-title">Project Title</label>
            <input
              id="proj-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Botanical Forearm Tattoo"
            />
          </div>

          <div className="admin-form-2col">
            <div className="form-field">
              <label htmlFor="proj-cat">Category</label>
              <select
                id="proj-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="proj-year">Year</label>
              <input
                id="proj-year"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Thumbnail Image (upload or enter URL below)</label>
            <ImageUploader
              label="Upload primary thumbnail"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
            <input
              type="text"
              placeholder="/assets/projects/... or /uploads/..."
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              style={{ marginTop: '0.4rem' }}
            />
          </div>

          <div className="form-field">
            <label>Gallery Images (optional, up to 8)</label>
            <ImageUploader
              label="Upload additional gallery images"
              multiple
              value={form.galleryImages}
              onChange={(urls) => setForm({ ...form, galleryImages: urls })}
            />
          </div>

          <div className="form-field">
            <label>Video Reel (optional MP4/WebM, up to 25MB)</label>
            <div className="uploader-drop">
              <span>{uploadingVideo ? 'Uploading video...' : form.videoUrl || 'No video uploaded'}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={uploadingVideo}
                onClick={() => videoInputRef.current?.click()}
              >
                <Upload size={14} />
                <span>Upload Video</span>
              </button>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm"
                hidden
                onChange={handleVideoUpload}
              />
            </div>
            <input
              type="text"
              placeholder="/assets/videos/... or /uploads/..."
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              style={{ marginTop: '0.4rem' }}
            />
          </div>

          <div className="admin-form-2col">
            <div className="form-field">
              <label htmlFor="proj-client">Client Name</label>
              <input
                id="proj-client"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="proj-order">Display Order</label>
              <input
                id="proj-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="proj-tools">Tools Used (comma-separated)</label>
            <input
              id="proj-tools"
              value={form.tools}
              onChange={(e) => setForm({ ...form, tools: e.target.value })}
              placeholder="Procreate, Photoshop, Premiere Pro"
            />
          </div>

          <div className="form-field">
            <label htmlFor="proj-tags">Tags (comma-separated)</label>
            <input
              id="proj-tags"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="Fine Line, Blackwork, Custom"
            />
          </div>

          <div className="form-field">
            <label htmlFor="proj-url">Project URL (optional)</label>
            <input
              id="proj-url"
              type="url"
              value={form.externalLink}
              onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
              placeholder="https://behance.net/..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="proj-desc">Description</label>
            <textarea
              id="proj-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="admin-form-2col">
            <label className="manage-checkbox">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Published (visible on public site)</span>
            </label>
            <label className="manage-checkbox">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Featured Project</span>
            </label>
          </div>

          {feedback.message && (
            <div className={`form-feedback ${feedback.type}`}>{feedback.message}</div>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_PROJECT);
                }}
              >
                <RotateCcw size={14} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">All Projects ({projects.length})</h2>
        </div>

        <div className="admin-list">
          {projects.length === 0 ? (
            <div className="empty-state">No projects found.</div>
          ) : (
            projects.map((project) => (
              <div key={project._id} className="admin-item">
                <div className="admin-item-main">
                  {project.imageUrl && (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="admin-thumb"
                      onError={(e) => {
                        e.currentTarget.src = '/assets/avatar.png';
                      }}
                    />
                  )}
                  <div>
                    <div className="admin-item-title">{project.title}</div>
                    <div className="admin-item-meta">
                      <span>{project.category}</span>
                      <span>·</span>
                      <span>{project.year}</span>
                      <span
                        className={`status-badge ${project.published !== false ? 'published' : 'draft'}`}
                      >
                        {project.published !== false ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="admin-item-desc">{project.description}</p>
                  </div>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title={project.published !== false ? 'Unpublish project' : 'Publish project'}
                    onClick={() => handleTogglePublish(project)}
                  >
                    {project.published !== false ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit project"
                    onClick={() => handleEdit(project)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete project"
                    onClick={() => handleDelete(project._id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
