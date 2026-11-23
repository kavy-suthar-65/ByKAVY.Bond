import { useState, useEffect } from 'react';
import { api, formatDate } from '../../utils/api';
import { useToast } from '../../components/Toast/Toast';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage',
    value: '',
    min_order: '0',
    max_discount: '',
    usage_limit: '',
    expires_at: '',
  });
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => { loadCoupons(); }, []);

  async function loadCoupons() {
    setLoading(true);
    try {
      const res = await api.get('/admin/coupons');
      setCoupons(res.coupons || []);
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value) return;
    setSaving(true);
    try {
      await api.post('/admin/coupons', {
        ...form,
        code: form.code.trim().toUpperCase(),
        value: Number(form.value),
        min_order: Number(form.min_order) || 0,
        max_discount: form.max_discount ? Number(form.max_discount) : null,
        usage_limit: form.usage_limit ? parseInt(form.usage_limit, 10) : null,
        expires_at: form.expires_at || null,
      });
      toast.success('Coupon created!');
      setForm({ code: '', type: 'percentage', value: '', min_order: '0', max_discount: '', usage_limit: '', expires_at: '' });
      loadCoupons();
    } catch (err) {
      toast.error(err.message || 'Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (c) => {
    try {
      await api.put(`/admin/coupons/${c.id}`, { is_active: !c.is_active });
      toast.success(`Coupon ${!c.is_active ? 'enabled' : 'disabled'}`);
      loadCoupons();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await api.delete(`/admin/coupons/${id}`);
      toast.success('Coupon deleted');
      loadCoupons();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="admin-page-topbar">
        <div className="admin-page-topbar__left">
          <h1 className="admin-page-title">Coupons &amp; Discounts</h1>
          <span className="admin-page-count">{coupons.length} total</span>
        </div>
      </div>

      <div className="admin-card admin-card--padded" style={{ marginBottom: '20px', padding: '20px' }}>
        <h3 style={{ marginBottom: '12px' }}>Create New Discount Code</h3>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', alignItems: 'end' }}>
          <div className="input-group">
            <label className="input-label">Code *</label>
            <input type="text" className="input" placeholder="WELCOME10" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required />
          </div>
          <div className="input-group">
            <label className="input-label">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Value *</label>
            <input type="number" className="input" placeholder="10" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required min="1" />
          </div>
          <div className="input-group">
            <label className="input-label">Min Order (₹)</label>
            <input type="number" className="input" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} min="0" />
          </div>
          <div className="input-group">
            <label className="input-label">Max Discount (₹)</label>
            <input type="number" className="input" placeholder="Optional" value={form.max_discount} onChange={(e) => setForm({ ...form, max_discount: e.target.value })} min="0" />
          </div>
          <div className="input-group">
            <label className="input-label">Usage Limit</label>
            <input type="number" className="input" placeholder="Unlimited" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} min="1" />
          </div>
          <div className="input-group">
            <label className="input-label">Expires On</label>
            <input type="date" className="input" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
          </div>
          <button type="submit" className="btn btn--primary" style={{ height: '46px' }} disabled={saving}>
            {saving ? 'Creating...' : '+ Add Coupon'}
          </button>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Used</th>
                <th>Expires</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="admin-table__empty">Loading...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan="7" className="admin-table__empty">No coupons created yet.</td></tr>
              ) : coupons.map((c) => (
                <tr key={c.id}>
                  <td><code><strong>{c.code}</strong></code></td>
                  <td>{c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}{c.max_discount ? ` (max ₹${c.max_discount})` : ''}</td>
                  <td>₹{c.min_order || 0}</td>
                  <td>{c.used_count || 0}{c.usage_limit ? ` / ${c.usage_limit}` : ''}</td>
                  <td>{c.expires_at ? formatDate(c.expires_at) : 'Never'}</td>
                  <td>
                    <button type="button" className="btn btn--ghost btn--xs" onClick={() => handleToggle(c)}>
                      {c.is_active ? '🟢 Active' : '⚪ Inactive'}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="btn btn--ghost btn--xs text-danger" onClick={() => handleDelete(c.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
