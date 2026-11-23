import { useState, useEffect } from 'react';
import { api, formatDate } from '../../utils/api';
import { useToast } from '../../components/Toast/Toast';

export default function AdminMessages() {
  const [tab, setTab] = useState('messages');
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([api.get('/admin/messages'), api.get('/admin/subscribers')]);
      setMessages(mRes.messages || []);
      setSubscribers(sRes.subscribers || []);
    } catch {
      toast.error('Failed to load inbox');
    } finally {
      setLoading(false);
    }
  }

  const updateMsgStatus = async (id, status) => {
    try {
      await api.put(`/admin/messages/${id}`, { status });
      toast.success('Updated');
      loadData();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="admin-page-topbar">
        <h1 className="admin-page-title">Inbox &amp; Subscribers</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className={`btn btn--sm ${tab === 'messages' ? 'btn--primary' : 'btn--outline'}`} onClick={() => setTab('messages')}>
            Contact Inquiries ({messages.length})
          </button>
          <button type="button" className={`btn btn--sm ${tab === 'subscribers' ? 'btn--primary' : 'btn--outline'}`} onClick={() => setTab('subscribers')}>
            Newsletter ({subscribers.length})
          </button>
        </div>
      </div>

      {tab === 'messages' ? (
        <div className="admin-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject / Order</th>
                  <th>Message</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="admin-table__empty">Loading...</td></tr>
                ) : messages.length === 0 ? (
                  <tr><td colSpan="5" className="admin-table__empty">No contact messages yet.</td></tr>
                ) : messages.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong><br />
                      <small>{m.email}</small><br />
                      {m.phone && <small>{m.phone}</small>}
                    </td>
                    <td>
                      <strong>{m.subject || 'Inquiry'}</strong><br />
                      {m.order_number && <small>Order: {m.order_number}</small>}
                    </td>
                    <td style={{ maxWidth: '340px', fontSize: '13px' }}>{m.message}</td>
                    <td>{formatDate(m.created_at)}</td>
                    <td>
                      <select
                        className="input input--sm"
                        value={m.status || 'new'}
                        onChange={(e) => updateMsgStatus(m.id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Subscribed On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="3" className="admin-table__empty">Loading...</td></tr>
                ) : subscribers.length === 0 ? (
                  <tr><td colSpan="3" className="admin-table__empty">No newsletter subscribers yet.</td></tr>
                ) : subscribers.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.email}</strong></td>
                    <td>{formatDate(s.created_at)}</td>
                    <td>{s.is_active ? '🟢 Subscribed' : '⚪ Unsubscribed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
