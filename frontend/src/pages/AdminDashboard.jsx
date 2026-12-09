import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const AdminDashboard = () => {
  const { token } = useAuth();
  const [state, setState] = useState({ loading: true, data: null, error: null, forbidden: false });
  const [thresholdInput, setThresholdInput] = useState('5');
  const [thresholdSaving, setThresholdSaving] = useState(false);
  const [thresholdMsg, setThresholdMsg] = useState(null);

  const loadDashboard = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    const res = await api.getAdminDashboard(token);
    if (res && res.success) {
      setState({ loading: false, data: res, error: null, forbidden: false });
      if (res.stats?.lowStockThreshold !== undefined) {
        setThresholdInput(String(res.stats.lowStockThreshold));
      }
    } else {
      setState({
        loading: false,
        data: null,
        error: res?.message || 'Access denied.',
        forbidden: res?.status === 401 || res?.status === 403
      });
    }
  };

  const handleSaveThreshold = async (e) => {
    e.preventDefault();
    setThresholdSaving(true);
    setThresholdMsg(null);
    const res = await api.updateLowStockThreshold(Number(thresholdInput), token);
    setThresholdSaving(false);
    if (res && res.success) {
      setThresholdMsg(`Low-stock threshold updated to ${res.low_stock_threshold} units.`);
      await loadDashboard();
    } else {
      setThresholdMsg(res?.message || 'Failed to update threshold.');
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  if (state.loading) {
    return (
      <AdminLayout title="Admin Dashboard" subtitle="Loading store metrics...">
        <Loading message="Verifying administrator credentials & loading metrics..." />
      </AdminLayout>
    );
  }

  if (state.forbidden || !state.data) {
    return (
      <div className="container" style={{ padding: '80px 20px', maxWidth: '580px', textAlign: 'center' }}>
        <div style={{ background: 'var(--white)', padding: '45px 30px', borderRadius: 'var(--border-radius-lg)', border: '2px solid var(--chili-red)', boxShadow: 'var(--shadow-md)' }}>
          <ShieldAlert size={56} color="var(--chili-red)" style={{ margin: '0 auto 16px auto' }} />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--dark-brown)', marginBottom: '10px' }}>
            403 — Access Denied
          </h1>
          <p style={{ color: '#665a4e', marginBottom: '26px' }}>{state.error}</p>
          <Link to="/" className="btn-primary-gradient" style={{ padding: '12px 28px', borderRadius: 'var(--border-radius-pill)' }}>
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const s = state.data.stats || {};

  const kpiCards = [
    { label: 'Total Orders', value: s.totalOrders ?? 0, accent: 'var(--dark-brown)' },
    { label: 'Pending Approval', value: s.pendingOrders ?? 0, accent: '#b45309' },
    { label: 'Accepted Orders', value: s.acceptedOrders ?? 0, accent: '#1d4ed8' },
    { label: 'Preparing Orders', value: s.preparingOrders ?? 0, accent: '#a16207' },
    { label: 'Out For Delivery', value: s.outForDeliveryOrders ?? 0, accent: '#6d28d9' },
    { label: 'Delivered Orders', value: s.deliveredOrders ?? 0, accent: 'var(--pickle-green)' },
    { label: 'Total Customers', value: s.totalCustomers ?? 0, accent: 'var(--dark-brown)' },
    { label: 'Total Revenue', value: `₹${s.revenue ?? 0}`, accent: 'var(--chili-red)' },
    { label: 'Pending Payments', value: `${s.pendingPaymentsCount ?? 0} (₹${s.pendingPaymentsAmount ?? 0})`, accent: '#b91c1c' },
    { label: 'Total Stock', value: `${s.totalStock ?? 0} units`, accent: 'var(--pickle-green)' },
    { label: `Low Stock (≤ ${s.lowStockThreshold ?? 5})`, value: s.lowStockCount ?? 0, accent: (s.lowStockCount ?? 0) > 0 ? '#b45309' : 'var(--pickle-green)' },
    { label: 'Out of Stock', value: s.outOfStockCount ?? 0, accent: (s.outOfStockCount ?? 0) > 0 ? '#dc2626' : 'var(--pickle-green)' }
  ];

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle={`Store overview & real-time operations (${state.data.admin?.email})`}
      actions={
        <button type="button" className="admin-btn-sm" onClick={loadDashboard}>
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      {/* KPI Statistics Grid */}
      <div className="admin-stats-grid">
        {kpiCards.map(card => (
          <div key={card.label} className="admin-stat-card">
            <span className="admin-stat-label">{card.label}</span>
            <span className="admin-stat-value" style={{ color: card.accent }}>{card.value}</span>
          </div>
        ))}
      </div>

      {/* Low Stock & Out-of-Stock Variants Table */}
      <div className="admin-panel">
        <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--dark-brown)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={19} color="#d97706" /> Low-Stock & Out-of-Stock Variants (≤ {s.lowStockThreshold ?? 5} units)
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <form onSubmit={handleSaveThreshold} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <label htmlFor="low-stock-threshold-input" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#55483c' }}>
                Alert Threshold:
              </label>
              <input
                id="low-stock-threshold-input"
                type="number"
                min="0"
                max="1000"
                className="form-input"
                style={{ width: '74px', padding: '5px 8px' }}
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
              />
              <button type="submit" className="admin-btn-sm admin-btn-success" disabled={thresholdSaving}>
                {thresholdSaving ? 'Saving...' : 'Update'}
              </button>
            </form>
            <Link to="/admin/products" className="admin-btn-sm">
              Manage Inventory <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        {thresholdMsg && (
          <p style={{ fontSize: '0.85rem', color: 'var(--pickle-green)', fontWeight: 600, marginTop: 0, marginBottom: '12px' }}>
            {thresholdMsg}
          </p>
        )}

        {(s.lowStockProducts || []).length === 0 ? (
          <p style={{ color: 'var(--pickle-green)', fontWeight: 600, margin: 0 }}>
            All pickle variants are stocked above {s.lowStockThreshold ?? 5} units.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Variant</th>
                  <th>Stock Left</th>
                  <th>Inventory State</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {s.lowStockProducts.map(item => {
                  const isOos = item.stock_quantity === 0 || item.stockStatus === 'OUT_OF_STOCK';
                  return (
                    <tr key={`${item.productId}-${item.variantId}`}>
                      <td style={{ fontWeight: 700 }}>{item.productName}</td>
                      <td>{item.variantName}</td>
                      <td style={{ fontWeight: 800, color: isOos ? '#991b1b' : '#b45309' }}>
                        {item.stock_quantity}
                      </td>
                      <td>
                        <span
                          className="admin-badge"
                          style={{
                            background: isOos ? '#fef2f2' : '#fef3c7',
                            color: isOos ? '#991b1b' : '#92400e'
                          }}
                        >
                          {isOos ? 'Out of Stock' : 'Low Stock'}
                        </span>
                      </td>
                      <td>
                        <span className="admin-badge" style={{ background: item.is_active ? '#f0fdf4' : '#f3f4f6', color: item.is_active ? '#166534' : '#6b7280' }}>
                          {item.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="admin-panel">
        <div className="admin-toolbar">
          <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--dark-brown)' }}>Recent Orders</h2>
          <Link to="/admin/orders" className="admin-btn-sm">
            View All Orders <ArrowRight size={14} />
          </Link>
        </div>

        {(s.recentOrders || []).length === 0 ? (
          <p style={{ color: '#776a5c', margin: 0 }}>No orders placed yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Order Status</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {s.recentOrders.map(order => (
                  <tr key={order.order_id}>
                    <td style={{ fontWeight: 700 }}>{order.order_id}</td>
                    <td>{order.customer_name}</td>
                    <td style={{ fontWeight: 700 }}>₹{order.total_amount}</td>
                    <td>{order.order_status}</td>
                    <td>{order.payment_method} · {order.payment_status}</td>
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

export default AdminDashboard;
