import { useState } from 'react';
import { Trash2, MailOpen } from 'lucide-react';
import { contactApi } from '../../services/api';

export default function MessagesManager({ messages, onRefresh }) {
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      await contactApi.updateStatus(id, status);
      if (selected?._id === id) {
        setSelected((prev) => ({ ...prev, status }));
      }
      await onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await contactApi.remove(id);
      if (selected?._id === id) {
        setSelected(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-panel-grid">
      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Client Enquiries ({messages.length})</h2>
        </div>

        {error && (
          <div className="form-feedback error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <div className="admin-list">
          {messages.length === 0 ? (
            <div className="empty-state">No client enquiries received yet.</div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className="admin-item"
                style={{
                  cursor: 'pointer',
                  borderColor: selected?._id === msg._id ? 'var(--accent)' : undefined
                }}
                onClick={() => setSelected(msg)}
              >
                <div className="admin-item-main">
                  <div>
                    <div className="admin-item-title">
                      {msg.name} · <span style={{ fontWeight: 400 }}>{msg.email}</span>
                    </div>
                    <div className="admin-item-meta">
                      <span>{msg.serviceInterest}</span>
                      <span
                        className={`status-badge ${msg.status === 'new' ? 'new' : 'published'}`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="admin-item-desc">{msg.message}</p>
                  </div>
                </div>
                <div
                  className="admin-item-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Delete enquiry"
                    onClick={() => handleDelete(msg._id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Message Reader</h2>
        </div>

        {!selected ? (
          <div className="empty-state">
            <MailOpen size={24} style={{ margin: '0 auto 0.5rem', opacity: 0.6 }} />
            <p>Select a client enquiry from the list to read full details.</p>
          </div>
        ) : (
          <div className="admin-form">
            <div>
              <div className="admin-item-meta">
                <span>{new Date(selected.createdAt).toLocaleString()}</span>
                <span
                  className={`status-badge ${selected.status === 'new' ? 'new' : 'published'}`}
                >
                  {selected.status}
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
                {selected.name}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>{selected.email}</p>
            </div>

            <div className="form-field">
              <label>Requested Service</label>
              <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>{selected.serviceInterest}</div>
            </div>

            <div className="form-field">
              <label>Message</label>
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.92rem',
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap'
                }}
              >
                {selected.message}
              </div>
            </div>

            <div className="admin-form-2col" style={{ alignItems: 'end' }}>
              <div className="form-field">
                <label htmlFor="msg-status">Status</label>
                <select
                  id="msg-status"
                  value={selected.status}
                  onChange={(e) => handleStatusChange(selected._id, e.target.value)}
                >
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="replied">Replied</option>
                </select>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDelete(selected._id)}
              >
                <Trash2 size={14} />
                <span>Delete Enquiry</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
