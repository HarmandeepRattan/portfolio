import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pencil,
  Trash2,
  Plus,
  RotateCcw,
  ArrowLeft,
  FolderKanban,
  Briefcase,
  Sparkles,
  Mail
} from 'lucide-react';
import { projectsApi, servicesApi, skillsApi, contactApi } from '../services/api';
import './ManagePage.css';

const PROJECT_CATEGORIES = [
  'Tattoo Art',
  'Art & Illustration',
  'Graphic Design',
  'Thumbnail Design',
  'Video Editing',
  'Digital Marketing'
];

const SKILL_ICONS = ['PenTool', 'Palette', 'Layers', 'Sparkles', 'Film', 'TrendingUp'];

const RESOURCE_CONFIGS = {
  projects: {
    label: 'Project',
    api: projectsApi,
    defaults: {
      title: '',
      category: 'Tattoo Art',
      description: '',
      imageUrl: '/assets/projects/tattoo-art.jpg',
      clientName: 'Studio Commission',
      year: String(new Date().getFullYear()),
      tags: '',
      externalLink: '',
      featured: false,
      order: 0
    },
    fields: [
      { name: 'title', label: 'Project Title', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: PROJECT_CATEGORIES },
      { name: 'imageUrl', label: 'Image Path or URL', type: 'text', required: true },
      { name: 'clientName', label: 'Client Name', type: 'text' },
      { name: 'year', label: 'Year', type: 'text' },
      { name: 'tags', label: 'Tags (comma-separated)', type: 'text' },
      { name: 'externalLink', label: 'External Link (optional)', type: 'text' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'featured', label: 'Feature on Portfolio', type: 'checkbox' }
    ],
    toPayload: (form) => ({
      ...form,
      order: Number(form.order) || 0,
      tags: String(form.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    }),
    fromItem: (item) => ({
      title: item.title || '',
      category: item.category || 'Tattoo Art',
      description: item.description || '',
      imageUrl: item.imageUrl || '/assets/projects/tattoo-art.jpg',
      clientName: item.clientName || '',
      year: item.year || '',
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      externalLink: item.externalLink || '',
      featured: Boolean(item.featured),
      order: item.order ?? 0
    })
  },
  services: {
    label: 'Service',
    api: servicesApi,
    defaults: {
      title: '',
      tagline: '',
      description: '',
      deliverables: '',
      turnaround: '3–5 Days',
      featured: false,
      order: 0
    },
    fields: [
      { name: 'title', label: 'Service Title', type: 'text', required: true },
      { name: 'tagline', label: 'Short Tagline', type: 'text' },
      { name: 'turnaround', label: 'Turnaround Time', type: 'text' },
      { name: 'deliverables', label: 'Deliverables (comma-separated)', type: 'text' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'featured', label: 'Highlight as Most Requested', type: 'checkbox' }
    ],
    toPayload: (form) => ({
      ...form,
      order: Number(form.order) || 0,
      deliverables: String(form.deliverables || '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean)
    }),
    fromItem: (item) => ({
      title: item.title || '',
      tagline: item.tagline || '',
      description: item.description || '',
      deliverables: Array.isArray(item.deliverables) ? item.deliverables.join(', ') : '',
      turnaround: item.turnaround || '',
      featured: Boolean(item.featured),
      order: item.order ?? 0
    })
  },
  skills: {
    label: 'Skill',
    api: skillsApi,
    defaults: {
      title: '',
      category: '',
      description: '',
      icon: 'Sparkles',
      proficiency: 90,
      highlights: '',
      order: 0
    },
    fields: [
      { name: 'title', label: 'Skill Name', type: 'text', required: true },
      { name: 'category', label: 'Specialty Subtitle', type: 'text', required: true },
      { name: 'icon', label: 'Icon', type: 'select', options: SKILL_ICONS },
      { name: 'proficiency', label: 'Proficiency (1–100)', type: 'number', min: 1, max: 100 },
      { name: 'highlights', label: 'Highlights (comma-separated)', type: 'text' },
      { name: 'order', label: 'Display Order', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true }
    ],
    toPayload: (form) => ({
      ...form,
      proficiency: Number(form.proficiency) || 90,
      order: Number(form.order) || 0,
      highlights: String(form.highlights || '')
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean)
    }),
    fromItem: (item) => ({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      icon: item.icon || 'Sparkles',
      proficiency: item.proficiency ?? 90,
      highlights: Array.isArray(item.highlights) ? item.highlights.join(', ') : '',
      order: item.order ?? 0
    })
  }
};

export default function ManagePage() {
  const [activeTab, setActiveTab] = useState('projects');
  const [items, setItems] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(RESOURCE_CONFIGS.projects.defaults);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async (tab) => {
    setLoading(true);
    setFeedback({ type: '', message: '' });
    try {
      if (tab === 'inquiries') {
        const res = await contactApi.list();
        setInquiries(res.data || []);
      } else {
        const res = await RESOURCE_CONFIGS[tab].api.list();
        setItems(res.data || []);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setEditingId(null);
    if (activeTab !== 'inquiries') {
      setFormState(RESOURCE_CONFIGS[activeTab].defaults);
    }
    loadData(activeTab);
  }, [activeTab, loadData]);

  const handleFieldChange = (name, value) => {
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const config = RESOURCE_CONFIGS[activeTab];
    setSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      const payload = config.toPayload(formState);
      if (editingId) {
        await config.api.update(editingId, payload);
        setFeedback({ type: 'success', message: `${config.label} updated in MongoDB.` });
      } else {
        await config.api.create(payload);
        setFeedback({ type: 'success', message: `${config.label} created in MongoDB.` });
      }
      setEditingId(null);
      setFormState(config.defaults);
      await loadData(activeTab);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    const config = RESOURCE_CONFIGS[activeTab];
    setEditingId(item._id);
    setFormState(config.fromItem(item));
    setFeedback({ type: '', message: '' });
  };

  const handleDelete = async (id) => {
    const config = RESOURCE_CONFIGS[activeTab];
    try {
      await config.api.remove(id);
      setFeedback({ type: 'success', message: `${config.label} deleted.` });
      if (editingId === id) {
        setEditingId(null);
        setFormState(config.defaults);
      }
      await loadData(activeTab);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      await contactApi.updateStatus(id, status);
      await loadData('inquiries');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await contactApi.remove(id);
      await loadData('inquiries');
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const activeConfig = RESOURCE_CONFIGS[activeTab];

  return (
    <section className="manage-page">
      <div className="container">
        <div className="manage-header">
          <div>
            <span className="eyebrow">MongoDB CRUD Studio</span>
            <h1 className="display-title">
              Manage <em>Portfolio Content</em>
            </h1>
          </div>

          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} />
            <span>Back to Public Portfolio</span>
          </Link>
        </div>

        <div className="manage-tabs" role="tablist">
          <button
            type="button"
            className={`manage-tab ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <FolderKanban size={15} />
            <span>Projects</span>
          </button>
          <button
            type="button"
            className={`manage-tab ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            <Briefcase size={15} />
            <span>Services</span>
          </button>
          <button
            type="button"
            className={`manage-tab ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            <Sparkles size={15} />
            <span>Skills</span>
          </button>
          <button
            type="button"
            className={`manage-tab ${activeTab === 'inquiries' ? 'active' : ''}`}
            onClick={() => setActiveTab('inquiries')}
          >
            <Mail size={15} />
            <span>Inquiries</span>
          </button>
        </div>

        {activeTab === 'inquiries' ? (
          <div className="manage-card">
            <h2 className="manage-card-title">Contact Inquiries ({inquiries.length})</h2>
            {feedback.message && (
              <div className={`form-feedback ${feedback.type}`} style={{ marginBottom: '1rem' }}>
                {feedback.message}
              </div>
            )}
            {loading ? (
              <div className="loading-state">Loading inquiries...</div>
            ) : inquiries.length === 0 ? (
              <div className="empty-state">No contact messages submitted yet.</div>
            ) : (
              <div className="manage-list">
                {inquiries.map((inq) => (
                  <div key={inq._id} className="manage-item">
                    <div className="manage-item-main" style={{ flexDirection: 'column', gap: '0.25rem' }}>
                      <div className="manage-item-title">
                        {inq.name} · <span style={{ fontWeight: 500 }}>{inq.email}</span>
                      </div>
                      <div className="manage-item-meta">{inq.serviceInterest}</div>
                      <p className="manage-item-desc">{inq.message}</p>
                    </div>
                    <div className="manage-item-actions" style={{ alignItems: 'center' }}>
                      <select
                        className="inquiry-status-select"
                        value={inq.status}
                        onChange={(e) => handleInquiryStatus(inq._id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="replied">Replied</option>
                      </select>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete inquiry"
                        onClick={() => handleDeleteInquiry(inq._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="manage-layout">
            <div className="manage-card">
              <h2 className="manage-card-title">
                {editingId ? `Edit ${activeConfig.label}` : `Add New ${activeConfig.label}`}
              </h2>

              <form className="manage-form" onSubmit={handleSubmit}>
                {activeConfig.fields.map((field) => (
                  <div key={field.name} className="form-field">
                    {field.type === 'checkbox' ? (
                      <label className="manage-checkbox">
                        <input
                          type="checkbox"
                          checked={Boolean(formState[field.name])}
                          onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                        />
                        <span>{field.label}</span>
                      </label>
                    ) : (
                      <>
                        <label htmlFor={`field-${field.name}`}>{field.label}</label>
                        {field.type === 'select' ? (
                          <select
                            id={`field-${field.name}`}
                            value={formState[field.name] ?? ''}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          >
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'textarea' ? (
                          <textarea
                            id={`field-${field.name}`}
                            rows={3}
                            required={field.required}
                            value={formState[field.name] ?? ''}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          />
                        ) : (
                          <input
                            id={`field-${field.name}`}
                            type={field.type}
                            required={field.required}
                            min={field.min}
                            max={field.max}
                            value={formState[field.name] ?? ''}
                            onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          />
                        )}
                      </>
                    )}
                  </div>
                ))}

                {feedback.message && (
                  <div className={`form-feedback ${feedback.type}`}>{feedback.message}</div>
                )}

                <div className="manage-form-actions">
                  <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                    <Plus size={15} />
                    <span>
                      {saving
                        ? 'Saving...'
                        : editingId
                          ? `Update ${activeConfig.label}`
                          : `Create ${activeConfig.label}`}
                    </span>
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingId(null);
                        setFormState(activeConfig.defaults);
                      }}
                    >
                      <RotateCcw size={14} />
                      <span>Cancel Edit</span>
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="manage-card">
              <h2 className="manage-card-title">
                Saved {activeConfig.label}s ({items.length})
              </h2>

              {loading ? (
                <div className="loading-state">Loading records...</div>
              ) : items.length === 0 ? (
                <div className="empty-state">No records saved yet.</div>
              ) : (
                <div className="manage-list">
                  {items.map((item) => (
                    <div key={item._id} className="manage-item">
                      <div className="manage-item-main">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="manage-thumb"
                            onError={(e) => {
                              e.currentTarget.src = '/assets/avatar.png';
                            }}
                          />
                        )}
                        <div>
                          <div className="manage-item-title">{item.title}</div>
                          <div className="manage-item-meta">
                            {item.category || item.turnaround || 'Studio Item'}
                          </div>
                          <p className="manage-item-desc">{item.description}</p>
                        </div>
                      </div>

                      <div className="manage-item-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title={`Edit ${activeConfig.label}`}
                          onClick={() => handleEdit(item)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title={`Delete ${activeConfig.label}`}
                          onClick={() => handleDelete(item._id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
