import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { aboutApi } from '../../services/api';
import ImageUploader from './ImageUploader';

export default function AboutManager({ about, onRefresh }) {
  const [form, setForm] = useState({
    name: '',
    roleTagline: '',
    availabilityBadge: '',
    heroSummary: '',
    helloHeading: '',
    bioPrimary: '',
    bioSecondary: '',
    heroImage: '',
    profileImage: '',
    studioLocation: '',
    studioEmail: '',
    instagramUrl: '',
    instagramHandle: '',
    youtubeUrl: '',
    behanceUrl: ''
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (about) {
      setForm({
        name: about.name || '',
        roleTagline: about.roleTagline || '',
        availabilityBadge: about.availabilityBadge || '',
        heroSummary: about.heroSummary || '',
        helloHeading: about.helloHeading || '',
        bioPrimary: about.bioPrimary || '',
        bioSecondary: about.bioSecondary || '',
        heroImage: about.heroImage || '',
        profileImage: about.profileImage || '',
        studioLocation: about.studioLocation || '',
        studioEmail: about.studioEmail || '',
        instagramUrl: about.instagramUrl || '',
        instagramHandle: about.instagramHandle || '',
        youtubeUrl: about.youtubeUrl || '',
        behanceUrl: about.behanceUrl || ''
      });
    }
  }, [about]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      await aboutApi.update(form);
      setFeedback({ type: 'success', message: 'Profile and About content updated.' });
      await onRefresh();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <h2 className="admin-card-title">About &amp; Studio Profile Management</h2>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-2col">
          <div className="form-field">
            <label htmlFor="about-name">Display Name</label>
            <input
              id="about-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="about-email">Studio Contact Email</label>
            <input
              id="about-email"
              type="email"
              value={form.studioEmail}
              onChange={(e) => setForm({ ...form, studioEmail: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-form-2col">
          <div className="form-field">
            <label htmlFor="about-role">Hero Profession Tagline</label>
            <input
              id="about-role"
              required
              value={form.roleTagline}
              onChange={(e) => setForm({ ...form, roleTagline: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="about-avail">Hero Availability Pill</label>
            <input
              id="about-avail"
              value={form.availabilityBadge}
              onChange={(e) => setForm({ ...form, availabilityBadge: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="about-hero-sum">Hero Summary</label>
          <textarea
            id="about-hero-sum"
            rows={2}
            required
            value={form.heroSummary}
            onChange={(e) => setForm({ ...form, heroSummary: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="about-hello">About Section Headline</label>
          <input
            id="about-hello"
            required
            value={form.helloHeading}
            onChange={(e) => setForm({ ...form, helloHeading: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="about-bio1">Primary Bio Paragraph</label>
          <textarea
            id="about-bio1"
            rows={3}
            required
            value={form.bioPrimary}
            onChange={(e) => setForm({ ...form, bioPrimary: e.target.value })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="about-bio2">Secondary Bio Paragraph</label>
          <textarea
            id="about-bio2"
            rows={3}
            value={form.bioSecondary}
            onChange={(e) => setForm({ ...form, bioSecondary: e.target.value })}
          />
        </div>

        <div className="admin-form-2col">
          <div className="form-field">
            <label>About Profile Image</label>
            <ImageUploader
              label="Upload profile photo"
              value={form.profileImage}
              onChange={(url) => setForm({ ...form, profileImage: url })}
            />
          </div>
          <div className="form-field">
            <label>Hero Studio Image</label>
            <ImageUploader
              label="Upload hero photo"
              value={form.heroImage}
              onChange={(url) => setForm({ ...form, heroImage: url })}
            />
          </div>
        </div>

        <div className="admin-form-2col">
          <div className="form-field">
            <label htmlFor="about-loc">Studio Location</label>
            <input
              id="about-loc"
              value={form.studioLocation}
              onChange={(e) => setForm({ ...form, studioLocation: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="about-ig-handle">Instagram Label</label>
            <input
              id="about-ig-handle"
              value={form.instagramHandle}
              onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-form-2col">
          <div className="form-field">
            <label htmlFor="about-ig-url">Instagram URL</label>
            <input
              id="about-ig-url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="about-yt-url">YouTube URL</label>
            <input
              id="about-yt-url"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="about-be-url">Behance URL</label>
          <input
            id="about-be-url"
            value={form.behanceUrl}
            onChange={(e) => setForm({ ...form, behanceUrl: e.target.value })}
          />
        </div>

        {feedback.message && (
          <div className={`form-feedback ${feedback.type}`}>{feedback.message}</div>
        )}

        <div className="admin-form-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            <Save size={15} />
            <span>{saving ? 'Saving Profile...' : 'Save About & Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
