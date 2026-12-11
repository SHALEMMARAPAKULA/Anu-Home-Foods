import React, { useEffect, useState, useCallback } from 'react';
import { Star, Eye, EyeOff, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const REVIEW_FILTERS = ['ALL', 'APPROVED', 'HIDDEN'];

const AdminReviews = () => {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ totalReviews: 0, approvedCount: 0, hiddenCount: 0 });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actingId, setActingId] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await api.getAdminReviews(token);
    if (res && res.success) {
      setReviews(Array.isArray(res.reviews) ? res.reviews : []);
      if (res.stats) setStats(res.stats);
    } else {
      setError(res?.message || 'Failed to load customer reviews.');
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleToggleApproval = async (review) => {
    setActingId(review.id);
    setError(null);
    const res = await api.toggleAdminReviewStatus(review.id, !review.is_approved, token);
    setActingId(null);
    if (res && res.success) {
      await loadReviews();
    } else {
      setError(res?.message || 'Failed to update review visibility.');
    }
  };

  const handleDelete = async (review) => {
    setActingId(review.id);
    setError(null);
    const res = await api.deleteAdminReview(review.id, token);
    setActingId(null);
    if (res && res.success) {
      await loadReviews();
    } else {
      setError(res?.message || 'Failed to remove review.');
    }
  };

  const filtered = reviews.filter((r) => {
    if (statusFilter === 'APPROVED') return Boolean(r.is_approved);
    if (statusFilter === 'HIDDEN') return !r.is_approved;
    return true;
  });

  return (
    <AdminLayout
      title="Reviews & Ratings Moderation"
      subtitle={`Approve, hide, or remove verified customer reviews (${stats.totalReviews} total · ${stats.approvedCount} visible · ${stats.hiddenCount} hidden)`}
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-filter-tabs">
            {REVIEW_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                className={`admin-tab-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.86rem', color: '#776a5c', fontWeight: 600 }}>
            {filtered.length} review(s)
          </span>
        </div>

        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#776a5c' }}>
            No reviews found for this filter.
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Order</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rev) => (
                  <tr key={rev.id}>
                    <td style={{ fontWeight: 700 }}>{rev.product_name || rev.product_id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{rev.customer_name}</div>
                      {rev.customer_email && (
                        <div style={{ fontSize: '0.78rem', color: '#776a5c' }}>{rev.customer_email}</div>
                      )}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{rev.order_id}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: '#92400e' }}>
                        <Star size={14} fill="#E5A523" color="#E5A523" /> {rev.rating}/5
                      </span>
                    </td>
                    <td style={{ maxWidth: '320px', fontSize: '0.88rem', lineHeight: 1.4 }}>{rev.review_text}</td>
                    <td>
                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          background: rev.is_approved ? '#f0fdf4' : '#fff7ed',
                          color: rev.is_approved ? '#166534' : '#9a3412'
                        }}
                      >
                        {rev.is_approved ? 'APPROVED' : 'HIDDEN'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          disabled={actingId === rev.id}
                          onClick={() => handleToggleApproval(rev)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          {rev.is_approved ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Approve</>}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          disabled={actingId === rev.id}
                          onClick={() => handleDelete(rev)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#991b1b', borderColor: '#fecaca' }}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;
