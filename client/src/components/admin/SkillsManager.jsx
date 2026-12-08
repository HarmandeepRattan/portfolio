import { useState } from 'react';
import { Pencil, Trash2, Plus, RotateCcw } from 'lucide-react';
import { skillsApi } from '../../services/api';
import ImageUploader from './ImageUploader';

const SKILL_ICONS = ['PenTool', 'Palette', 'Layers', 'Sparkles', 'Film', 'TrendingUp'];

const INITIAL_SKILL = {
  title: '',
  category: '',
  description: '',
  icon: 'Sparkles',
  imageUrl: '',
  proficiency: 90,
  highlights: '',
  order: 0
};

export default function SkillsManager({ skills, onRefresh }) {
  const [form, setForm] = useState(INITIAL_SKILL);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });

    const payload = {
      ...form,
      proficiency: Number(form.proficiency) || 90,
      order: Number(form.order) || 0,
      highlights: String(form.highlights || '')
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean)
    };

    try {
      if (editingId) {
        await skillsApi.update(editingId, payload);
        setFeedback({ type: 'success', message: 'Skill updated cleanly.' });
      } else {
        await skillsApi.create(payload);
        setFeedback({ type: 'success', message: 'New skill added.' });
      }
      setEditingId(null);
      setForm(INITIAL_SKILL);
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      title: skill.title || '',
      category: skill.category || '',
      description: skill.description || '',
      icon: skill.icon || 'Sparkles',
      imageUrl: skill.imageUrl || '',
      proficiency: skill.proficiency ?? 90,
      highlights: Array.isArray(skill.highlights) ? skill.highlights.join(', ') : '',
      order: skill.order ?? 0
    });
    setFeedback({ type: '', message: '' });
  };

  const handleDelete = async (id) => {
    try {
      await skillsApi.remove(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(INITIAL_SKILL);
      }
      setFeedback({ type: 'success', message: 'Skill deleted.' });
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="admin-panel-grid">
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">{editingId ? 'Edit Skill' : 'Add Skill'}</h2>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="skill-title">Skill Title</label>
            <input
              id="skill-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Tattoo Artist"
            />
          </div>

          <div className="admin-form-2col">
            <div className="form-field">
              <label htmlFor="skill-cat">Category</label>
              <input
                id="skill-cat"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Fine Line & Blackwork"
              />
            </div>

            <div className="form-field">
              <label htmlFor="skill-icon">Fallback Icon</label>
              <select
                id="skill-icon"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              >
                {SKILL_ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label>Card Background Image (optional)</label>
            <ImageUploader
              label="Upload skill background image (JPEG, PNG, WebP)"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
          </div>

          <div className="admin-form-2col">
            <div className="form-field">
              <label htmlFor="skill-prof">Proficiency ({form.proficiency}%)</label>
              <input
                id="skill-prof"
                type="range"
                min={1}
                max={100}
                value={form.proficiency}
                onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="skill-order">Display Order</label>
              <input
                id="skill-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="skill-highlights">Highlights (comma-separated)</label>
            <input
              id="skill-highlights"
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
              placeholder="Custom Flash, Fine Line, Blackwork"
            />
          </div>

          <div className="form-field">
            <label htmlFor="skill-desc">Description</label>
            <textarea
              id="skill-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {feedback.message && (
            <div className={`form-feedback ${feedback.type}`}>{feedback.message}</div>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_SKILL);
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
          <h2 className="admin-card-title">All Skills ({skills.length})</h2>
        </div>

        <div className="admin-list">
          {skills.length === 0 ? (
            <div className="empty-state">No skills added yet.</div>
          ) : (
            skills.map((skill) => (
              <div key={skill._id} className="admin-item">
                <div className="admin-item-main">
                  {skill.imageUrl && (
                    <img src={skill.imageUrl} alt={skill.title} className="admin-thumb" />
                  )}
                  <div>
                    <div className="admin-item-title">{skill.title}</div>
                    <div className="admin-item-meta">
                      <span>{skill.category}</span>
                      <span>·</span>
                      <span>{skill.proficiency}%</span>
                    </div>
                    <p className="admin-item-desc">{skill.description}</p>
                  </div>
                </div>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit skill"
                    onClick={() => handleEdit(skill)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete skill"
                    onClick={() => handleDelete(skill._id)}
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
