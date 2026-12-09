import React, { useEffect, useState } from 'react';
import { Eye, Check, Package, Truck, CheckCircle2, XCircle, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const STATUS_TABS = ['ALL', 'PENDING_APPROVAL', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

const BADGE_STYLES = {
  PENDING_APPROVAL: { bg: '#fff7ed', color: '#9a3412' },
  ACCEPTED: { bg: '#eff6ff', color: '#1e40af' },
  PREPARING: { bg: '#fefce8', color: '#854d0e' },
  OUT_FOR_DELIVERY: { bg: '#f5f3ff', color: '#5b21b6' },
  DELIVERED: { bg: '#f0fdf4', color: '#166534' },
  CANCELLED: { bg: '#fef2f2', color: '#991b1b' }
};

const AdminOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    const res = await api.getAdminOrders(token);
    if (res && res.success && Array.isArray(res.data)) {
      setOrders(res.data);
      if (selectedOrder) {
        const refreshed = res.data.find(o => o.order_id === selectedOrder.order_id);
        setSelectedOrder(refreshed || null);
      }
    } else {
      setError(res?.message || 'Failed to load orders.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, [token]);

  const handleStatusChange = async (orderId, nextOrderStatus, nextPaymentStatus = null) => {
    setUpdatingId(orderId);
    setError(null);
    const payload = { orderStatus: nextOrderStatus };
    if (nextPaymentStatus) payload.paymentStatus = nextPaymentStatus;

    const res = await api.updateAdminOrderStatus(orderId, payload, token);
    setUpdatingId(null);

    if (res && res.success && res.data) {
      setOrders(prev => prev.map(o => (o.order_id === orderId ? res.data : o)));
      if (selectedOrder?.order_id === orderId) {
        setSelectedOrder(res.data);
      }
    } else {
      setError(res?.message || 'Failed to update order status.');
    }
  };

  const filtered = filterStatus === 'ALL'
    ? orders
    : orders.filter(o => o.order_status === filterStatus);

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Review customer orders, inspect line-item snapshots, and advance fulfillment status"
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="admin-filter-tabs">
            {STATUS_TABS.map(st => (
              <button
                key={st}
                type="button"
                className={`admin-tab-btn ${filterStatus === st ? 'active' : ''}`}
                onClick={() => setFilterStatus(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.86rem', color: '#776a5c', fontWeight: 600 }}>
            {filtered.length} orders
          </span>
        </div>

        {loading ? (
          <Loading />
        ) : filtered.length === 0 ? (
          <p style={{ color: '#776a5c', margin: 0 }}>No orders match the selected filter.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Workflow Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => {
                  const stStyle = BADGE_STYLES[order.order_status] || BADGE_STYLES.PENDING_APPROVAL;
                  const busy = updatingId === order.order_id;
                  return (
                    <tr key={order.order_id}>
                      <td>
                        <div style={{ fontWeight: 800 }}>{order.order_id}</div>
                        <div style={{ fontSize: '0.75rem', color: '#888' }}>
                          {new Date(order.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#776a5c' }}>{order.customer_phone}</div>
                      </td>
                      <td style={{ fontWeight: 800 }}>₹{order.total_amount}</td>
                      <td>
                        <div>{order.payment_method}</div>
                        <div style={{ fontSize: '0.76rem', color: '#776a5c' }}>{order.payment_status}</div>
                      </td>
                      <td>
                        <span className="admin-badge" style={{ background: stStyle.bg, color: stStyle.color }}>
                          {order.order_status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button type="button" className="admin-btn-sm" onClick={() => setSelectedOrder(order)}>
                            <Eye size={13} /> Details
                          </button>

                          {order.order_status === 'PENDING_APPROVAL' && (
                            <button
                              type="button"
                              disabled={busy}
                              className="admin-btn-sm admin-btn-success"
                              onClick={() => handleStatusChange(order.order_id, 'ACCEPTED')}
                            >
                              <Check size={13} /> Accept
                            </button>
                          )}

                          {order.order_status === 'ACCEPTED' && (
                            <button
                              type="button"
                              disabled={busy}
                              className="admin-btn-sm"
                              onClick={() => handleStatusChange(order.order_id, 'PREPARING')}
                            >
                              <Package size={13} /> Preparing
                            </button>
                          )}

                          {order.order_status === 'PREPARING' && (
                            <button
                              type="button"
                              disabled={busy}
                              className="admin-btn-sm"
                              onClick={() => handleStatusChange(order.order_id, 'OUT_FOR_DELIVERY')}
                            >
                              <Truck size={13} /> Dispatch
                            </button>
                          )}

                          {order.order_status === 'OUT_FOR_DELIVERY' && (
                            <button
                              type="button"
                              disabled={busy}
                              className="admin-btn-sm admin-btn-success"
                              onClick={() => handleStatusChange(
                                order.order_id,
                                'DELIVERED',
                                order.payment_method === 'COD' ? 'SUCCESS' : null
                              )}
                            >
                              <CheckCircle2 size={13} /> Delivered
                            </button>
                          )}

                          {order.payment_method === 'COD' &&
                            order.payment_status === 'PENDING' &&
                            order.order_status !== 'CANCELLED' && (
                              <button
                                type="button"
                                disabled={busy}
                                className="admin-btn-sm admin-btn-success"
                                onClick={() => handleStatusChange(order.order_id, null, 'SUCCESS')}
                              >
                                <Check size={13} /> COD Collected
                              </button>
                            )}

                          {['PENDING_APPROVAL', 'ACCEPTED', 'PREPARING'].includes(order.order_status) && (
                            <button
                              type="button"
                              disabled={busy}
                              className="admin-btn-sm admin-btn-danger"
                              onClick={() => handleStatusChange(order.order_id, 'CANCELLED')}
                            >
                              <XCircle size={13} /> Reject/Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
                Order Details — {selectedOrder.order_id}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px', fontSize: '0.9rem' }}>
              <div>
                <strong>Customer:</strong> {selectedOrder.customer_name}<br />
                <strong>Email:</strong> {selectedOrder.customer_email}<br />
                <strong>Phone:</strong> {selectedOrder.customer_phone}
              </div>
              <div>
                <strong>Status:</strong> {selectedOrder.order_status}<br />
                <strong>Payment:</strong> {selectedOrder.payment_method} ({selectedOrder.payment_status})<br />
                <strong>ETA:</strong> {selectedOrder.estimated_delivery || 'Standard'}
              </div>
            </div>

            <div style={{ background: 'var(--cream)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem' }}>
              <strong>Delivery Address:</strong> {selectedOrder.delivery_address}
              {selectedOrder.delivery_zone && (
                <div style={{ marginTop: '4px', color: '#55483c' }}>
                  <strong>Delivery Zone:</strong> {selectedOrder.delivery_zone} ({selectedOrder.delivery_pincode || '—'})
                </div>
              )}
            </div>

            <h4 style={{ margin: '0 0 10px 0' }}>Items (Price Snapshot)</h4>
            <div className="admin-table-wrap" style={{ marginBottom: '16px' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Pickle</th>
                    <th>Weight</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.items || []).map((item, idx) => (
                    <tr key={`${selectedOrder.order_id}-${idx}`}>
                      <td style={{ fontWeight: 700 }}>{item.product_name}</td>
                      <td>{item.weight}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.unit_price}</td>
                      <td style={{ fontWeight: 700 }}>₹{item.total_price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: 'right', fontSize: '0.92rem' }}>
              <div>Subtotal: ₹{selectedOrder.subtotal}</div>
              {selectedOrder.discount_amount > 0 && (
                <div style={{ color: 'var(--pickle-green)' }}>Discount: -₹{selectedOrder.discount_amount}</div>
              )}
              <div>Shipping: ₹{selectedOrder.shipping_fee}</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--chili-red)', marginTop: '4px' }}>
                Grand Total: ₹{selectedOrder.total_amount}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
