import { useState } from 'react';
import { Pencil, Trash2, Plus, RotateCcw } from 'lucide-react';
import { servicesApi } from '../../services/api';

const INITIAL_SERVICE = {
  title: '',
  tagline: '',
  description: '',
  deliverables: '',
  turnaround: '3–5 Days',
  featured: false,
  order: 0
};

export default function ServicesManager({ services, onRefresh }) {
  const [form, setForm] = useState(INITIAL_SERVICE);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });

    const payload = {
      ...form,
      order: Number(form.order) || 0,
      deliverables: String(form.deliverables || '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean)
    };

    try {
      if (editingId) {
        await servicesApi.update(editingId, payload);
        setFeedback({ type: 'success', message: 'Service updated.' });
      } else {
        await servicesApi.create(payload);
        setFeedback({ type: 'success', message: 'Service created.' });
      }
      setEditingId(null);
      setForm(INITIAL_SERVICE);
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (svc) => {
    setEditingId(svc._id);
    setForm({
      title: svc.title || '',
      tagline: svc.tagline || '',
      description: svc.description || '',
      deliverables: Array.isArray(svc.deliverables) ? svc.deliverables.join(', ') : '',
      turnaround: svc.turnaround || '',
      featured: Boolean(svc.featured),
      order: svc.order ?? 0
    });
    setFeedback({ type: '', message: '' });
  };

  const handleDelete = async (id) => {
    try {
      await servicesApi.remove(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_SERVICE);
      }
      setFeedback({ type: 'success', message: 'Service removed.' });
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="admin-panel-grid">
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">{editingId ? 'Edit Service' : 'Add Service'}</h2>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="svc-title">Service Title</label>
            <input
              id="svc-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Custom Tattoo Design & Session"
            />
          </div>

          <div className="form-field">
            <label htmlFor="svc-tagline">Tagline</label>
            <input
              id="svc-tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="One-of-one skin art shaped around your story"
            />
          </div>

          <div className="admin-form-2col">
            <div className="form-field">
              <label htmlFor="svc-turnaround">Turnaround</label>
              <input
                id="svc-turnaround"
                value={form.turnaround}
                onChange={(e) => setForm({ ...form, turnaround: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="svc-order">Display Order</label>
              <input
                id="svc-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="svc-deliverables">Deliverables (comma-separated)</label>
            <input
              id="svc-deliverables"
              value={form.deliverables}
              onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
              placeholder="Concept Consultation, Custom Stencil, Aftercare Kit"
            />
          </div>

          <div className="form-field">
            <label htmlFor="svc-desc">Description</label>
            <textarea
              id="svc-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <label className="manage-checkbox">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Highlight as Most Requested</span>
          </label>

          {feedback.message && (
            <div className={`form-feedback ${feedback.type}`}>{feedback.message}</div>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : editingId ? 'Update Service' : 'Add Service'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_SERVICE);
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
          <h2 className="admin-card-title">All Services ({services.length})</h2>
        </div>

        <div className="admin-list">
          {services.length === 0 ? (
            <div className="empty-state">No services added yet.</div>
          ) : (
            services.map((svc) => (
              <div key={svc._id} className="admin-item">
                <div className="admin-item-main">
                  <div>
                    <div className="admin-item-title">{svc.title}</div>
                    <div className="admin-item-meta">
                      <span>{svc.turnaround}</span>
                      {svc.featured && <span className="status-badge published">Featured</span>}
                    </div>
                    <p className="admin-item-desc">{svc.description}</p>
                  </div>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit service"
                    onClick={() => handleEdit(svc)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete service"
                    onClick={() => handleDelete(svc._id)}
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
