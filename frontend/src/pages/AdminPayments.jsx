import React, { useEffect, useState, useCallback } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const PAYMENT_FILTERS = ['ALL', 'PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'REFUNDED'];

const PAYMENT_BADGES = {
  PENDING: { bg: '#fff7ed', color: '#9a3412' },
  PROCESSING: { bg: '#eff6ff', color: '#1e40af' },
  SUCCESS: { bg: '#f0fdf4', color: '#166534' },
  FAILED: { bg: '#fef2f2', color: '#991b1b' },
  REFUNDED: { bg: '#f3f4f6', color: '#374151' }
};

const AdminPayments = () => {
  const { token } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await api.getAdminPayments(token);
    if (res && res.success && Array.isArray(res.data)) {
      setPayments(res.data);
    } else {
      setError(res?.message || 'Failed to load payment records.');
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleMarkCodCollected = async (orderId) => {
    setUpdatingId(orderId);
    setError(null);
    const res = await api.markAdminCodCollected(orderId, token);
    setUpdatingId(null);
    if (res && res.success) {
      await loadPayments();
    } else {
      setError(res?.message || 'Could not mark COD as collected.');
    }
  };

  const filtered = statusFilter === 'ALL'
    ? payments
    : payments.filter(p => p.payment_status === statusFilter);

  return (
    <AdminLayout
      title="Payment Management"
      subtitle="Track order payments, COD settlement status, and safe gateway references"
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-filter-tabs">
            {PAYMENT_FILTERS.map(st => (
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
            {filtered.length} records
          </span>
        </div>

        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <p style={{ color: '#776a5c', margin: 0 }}>No payment records found for this filter.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Gateway Reference</th>
                  <th>Failure Reason</th>
                  <th>Timestamps</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const st = PAYMENT_BADGES[p.payment_status] || PAYMENT_BADGES.PENDING;
                  const canCollectCod =
                    p.payment_method === 'COD' &&
                    p.payment_status === 'PENDING' &&
                    p.order_status !== 'CANCELLED';
                  return (
                    <tr key={p.order_id}>
                      <td style={{ fontWeight: 700 }}>{p.order_id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.customer_name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#776a5c' }}>{p.customer_email}</div>
                      </td>
                      <td style={{ fontWeight: 800 }}>₹{p.amount}</td>
                      <td>{p.payment_method}</td>
                      <td>
                        <span className="admin-badge" style={{ background: st.bg, color: st.color }}>
                          {p.payment_status}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                        <div>{p.gateway_reference}</div>
                        <div style={{ fontSize: '0.72rem', color: '#776a5c' }}>{p.gateway}</div>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: p.failure_reason ? '#991b1b' : '#776a5c', maxWidth: '200px' }}>
                        {p.failure_reason || '—'}
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>{new Date(p.date).toLocaleString()}</td>
                      <td>
                        {canCollectCod ? (
                          <button
                            type="button"
                            disabled={updatingId === p.order_id}
                            className="admin-btn-sm admin-btn-success"
                            onClick={() => handleMarkCodCollected(p.order_id)}
                          >
                            <CheckCircle2 size={13} /> Mark COD Collected
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: '#776a5c' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminPayments;
