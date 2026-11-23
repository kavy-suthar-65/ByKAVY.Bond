import { useState, useEffect } from 'react';
import { api, formatDate } from '../../utils/api';
import { useToast } from '../../components/Toast/Toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => { loadReviews(); }, []);

  async function loadReviews() {
    setLoading(true);
    try {
      const res = await api.get('/admin/reviews');
      setReviews(res.reviews || []);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }

  const handleToggle = async (r) => {
    try {
      await api.put(`/admin/reviews/${r.id}`, { is_approved: !r.is_approved });
      toast.success(r.is_approved ? 'Review hidden' : 'Review approved');
      loadReviews();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      toast.success('Review deleted');
      loadReviews();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="admin-page-topbar">
        <div className="admin-page-topbar__left">
          <h1 className="admin-page-title">Product Reviews</h1>
          <span className="admin-page-count">{reviews.length} total</span>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="admin-table__empty">Loading...</td></tr>
              ) : reviews.length === 0 ? (
                <tr><td colSpan="7" className="admin-table__empty">No reviews submitted yet.</td></tr>
              ) : reviews.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.products?.title || `Product #${r.product_id}`}</strong></td>
                  <td>{r.user_name || 'Customer'}</td>
                  <td style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating)}</td>
                  <td style={{ maxWidth: '300px', fontSize: '13px' }}>{r.comment}</td>
                  <td>{formatDate(r.created_at)}</td>
                  <td>
                    <button type="button" className="btn btn--ghost btn--xs" onClick={() => handleToggle(r)}>
                      {r.is_approved ? '🟢 Approved' : '🟡 Hidden'}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="btn btn--ghost btn--xs text-danger" onClick={() => handleDelete(r.id)}>Delete</button>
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
