import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  Package,
  AlertTriangle,
  XCircle,
  Calendar,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'custom', label: 'Custom Range' }
];

const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const AdminAnalytics = () => {
  const { token } = useAuth();
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [appliedCustom, setAppliedCustom] = useState({ startDate: '', endDate: '' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = useCallback(async (activeRange, startDate, endDate) => {
    if (activeRange === 'custom' && (!startDate || !endDate)) {
      return;
    }
    setLoading(true);
    setError(null);
    const res = await api.getAdminAnalytics(
      {
        range: activeRange,
        ...(activeRange === 'custom' ? { startDate, endDate } : {})
      },
      token
    );
    if (res && res.success) {
      setData(res);
    } else {
      setError(res?.message || 'Failed to load analytics data.');
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (range === 'custom') {
      if (appliedCustom.startDate && appliedCustom.endDate) {
        loadAnalytics('custom', appliedCustom.startDate, appliedCustom.endDate);
      }
    } else {
      loadAnalytics(range);
    }
  }, [range, appliedCustom, loadAnalytics]);

  const handlePresetClick = (presetKey) => {
    setError(null);
    setRange(presetKey);
    if (presetKey === 'custom' && (!customStart || !customEnd)) {
      const todayStr = new Date().toISOString().slice(0, 10);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 6);
      const startStr = weekAgo.toISOString().slice(0, 10);
      setCustomStart(startStr);
      setCustomEnd(todayStr);
      setAppliedCustom({ startDate: startStr, endDate: todayStr });
    }
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    if (!customStart || !customEnd) {
      setError('Please select both a start date and an end date.');
      return;
    }
    if (customStart > customEnd) {
      setError('Start date cannot be after end date.');
      return;
    }
    setError(null);
    setAppliedCustom({ startDate: customStart, endDate: customEnd });
  };

  const dm = data?.dashboardMetrics || {};
  const sales = data?.salesSummary || {};
  const daily = data?.dailySales || [];
  const prodStats = data?.productAnalytics || {};
  const maxDayRevenue = Math.max(1, ...daily.map(d => Number(d.revenue || 0)));

  const metricCards = [
    { label: 'Total Orders', value: dm.totalOrders ?? 0, accent: 'var(--dark-brown)' },
    { label: 'Total Revenue', value: formatCurrency(dm.totalRevenue), accent: 'var(--chili-red)' },
    { label: "Today's Orders", value: dm.todayOrders ?? 0, accent: '#1d4ed8' },
    { label: 'Monthly Orders', value: dm.monthlyOrders ?? 0, accent: '#0f766e' },
    { label: 'Pending Orders', value: dm.pendingOrders ?? 0, accent: '#b45309' },
    { label: 'Delivered Orders', value: dm.deliveredOrders ?? 0, accent: 'var(--pickle-green)' },
    { label: 'Cancelled Orders', value: dm.cancelledOrders ?? 0, accent: '#dc2626' },
    { label: 'Successful Payments', value: dm.successfulPayments ?? 0, accent: 'var(--pickle-green)' },
    { label: 'Failed Payments', value: dm.failedPayments ?? 0, accent: '#b91c1c' },
    { label: 'COD Orders', value: dm.codOrders ?? 0, accent: '#7c2d12' },
    { label: 'Online Orders', value: dm.onlineOrders ?? 0, accent: '#6d28d9' },
    { label: 'Total Customers', value: dm.totalCustomers ?? 0, accent: 'var(--dark-brown)' }
  ];

  return (
    <AdminLayout
      title="Analytics & Sales Reports"
      subtitle="Real-time revenue, order performance, payment splits, best sellers, and inventory alerts"
      actions={
        <button
          type="button"
          className="admin-btn-sm"
          onClick={() => loadAnalytics(range, appliedCustom.startDate, appliedCustom.endDate)}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      }
    >
      {error && (
        <div
          role="alert"
          style={{
            background: '#fde8e8',
            color: '#9b1c1c',
            border: '1px solid #f8b4b4',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Storewide Dashboard Metrics */}
      <div className="admin-stats-grid">
        {metricCards.map((card) => (
          <div key={card.label} className="admin-stat-card">
            <span className="admin-stat-label">{card.label}</span>
            <span className="admin-stat-value" style={{ color: card.accent }}>
              {card.value}
            </span>
          </div>
        ))}
      </div>

      {/* Date Filter Bar & Sales Report */}
      <div className="admin-panel" style={{ marginBottom: '22px' }}>
        <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--dark-brown)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={19} color="var(--crimson-red)" /> Sales Performance ({data?.filter?.label || range})
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div className="admin-filter-tabs">
              {DATE_PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className={`admin-tab-btn ${range === p.key ? 'active' : ''}`}
                  onClick={() => handlePresetClick(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {range === 'custom' && (
          <form
            onSubmit={handleApplyCustom}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'flex-end',
              background: '#fffdf9',
              padding: '12px 14px',
              borderRadius: '8px',
              border: '1px solid #e6d7c3',
              marginBottom: '16px'
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                <Calendar size={12} /> Start Date
              </label>
              <input
                type="date"
                className="form-input"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
                <Calendar size={12} /> End Date
              </label>
              <input
                type="date"
                className="form-input"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary-gradient" style={{ padding: '9px 18px' }}>
              Apply Filter
            </button>
          </form>
        )}

        {loading && !data ? (
          <Loading message="Running SQL sales aggregations..." />
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '12px',
                marginBottom: '18px'
              }}
            >
              <div style={{ background: 'var(--cream)', padding: '12px 14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.76rem', color: '#776a5c', fontWeight: 700 }}>Orders in Period</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--dark-brown)' }}>{sales.ordersCount ?? 0}</div>
              </div>
              <div style={{ background: 'var(--cream)', padding: '12px 14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.76rem', color: '#776a5c', fontWeight: 700 }}>Period Revenue</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--chili-red)' }}>{formatCurrency(sales.revenue)}</div>
              </div>
              <div style={{ background: 'var(--cream)', padding: '12px 14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.76rem', color: '#776a5c', fontWeight: 700 }}>Paid Revenue</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--pickle-green)' }}>{formatCurrency(sales.paidRevenue)}</div>
              </div>
              <div style={{ background: 'var(--cream)', padding: '12px 14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.76rem', color: '#776a5c', fontWeight: 700 }}>Avg Order Value</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1d4ed8' }}>{formatCurrency(sales.averageOrderValue)}</div>
              </div>
              <div style={{ background: 'var(--cream)', padding: '12px 14px', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.76rem', color: '#776a5c', fontWeight: 700 }}>COD / Online</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--dark-brown)' }}>
                  {sales.codOrders ?? 0} / {sales.onlineOrders ?? 0}
                </div>
              </div>
            </div>

            {daily.length === 0 ? (
              <p style={{ color: '#776a5c', margin: 0 }}>No orders recorded in this date range.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Orders</th>
                      <th>Delivered</th>
                      <th>Cancelled</th>
                      <th>Revenue</th>
                      <th style={{ minWidth: '140px' }}>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daily.map((day) => {
                      const pct = Math.min(100, Math.round((Number(day.revenue || 0) / maxDayRevenue) * 100));
                      return (
                        <tr key={day.date}>
                          <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{day.date}</td>
                          <td>{day.ordersCount}</td>
                          <td style={{ color: 'var(--pickle-green)', fontWeight: 600 }}>{day.deliveredOrders}</td>
                          <td style={{ color: '#b91c1c', fontWeight: 600 }}>{day.cancelledOrders}</td>
                          <td style={{ fontWeight: 700 }}>{formatCurrency(day.revenue)}</td>
                          <td>
                            <div style={{ background: '#efe7db', borderRadius: '999px', height: '10px', overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, height: '100%', background: 'var(--crimson-red)' }} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Analytics: Best-Selling Products & Variants */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '22px' }}>
        <div className="admin-panel">
          <div className="admin-toolbar">
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--dark-brown)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={18} color="var(--crimson-red)" /> Best-Selling Products
            </h2>
          </div>
          {(prodStats.bestSellingProducts || []).length === 0 ? (
            <p style={{ color: '#776a5c', margin: 0 }}>No product sales in selected period.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Orders</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {prodStats.bestSellingProducts.map((p) => (
                    <tr key={p.productId}>
                      <td style={{ fontWeight: 700 }}>{p.productName}</td>
                      <td>{p.orderCount}</td>
                      <td style={{ fontWeight: 700 }}>{p.unitsSold}</td>
                      <td style={{ fontWeight: 700 }}>{formatCurrency(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-toolbar">
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--dark-brown)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Package size={18} color="var(--pickle-green)" /> Best-Selling Variants
            </h2>
          </div>
          {(prodStats.bestSellingVariants || []).length === 0 ? (
            <p style={{ color: '#776a5c', margin: 0 }}>No variant sales in selected period.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {prodStats.bestSellingVariants.map((v) => (
                    <tr key={`${v.productId}-${v.variantName}`}>
                      <td style={{ fontWeight: 700 }}>{v.productName}</td>
                      <td>{v.variantName}</td>
                      <td style={{ fontWeight: 700 }}>{v.unitsSold}</td>
                      <td style={{ fontWeight: 700 }}>{formatCurrency(v.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Inventory Alerts: Low-Stock & Out-of-Stock Products */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        <div className="admin-panel">
          <div className="admin-toolbar">
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#d97706" /> Low-Stock Products (≤ {prodStats.lowStockThreshold ?? 5})
            </h2>
          </div>
          {(prodStats.lowStockProducts || []).length === 0 ? (
            <p style={{ color: 'var(--pickle-green)', fontWeight: 600, margin: 0 }}>No low-stock variants right now.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Stock Left</th>
                  </tr>
                </thead>
                <tbody>
                  {prodStats.lowStockProducts.map((item) => (
                    <tr key={`${item.productId}-${item.variantId}`}>
                      <td style={{ fontWeight: 700 }}>{item.productName}</td>
                      <td>{item.variantName}</td>
                      <td style={{ fontWeight: 800, color: '#b45309' }}>{item.stock_quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-toolbar">
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <XCircle size={18} color="#dc2626" /> Out-of-Stock Products
            </h2>
          </div>
          {(prodStats.outOfStockProducts || []).length === 0 ? (
            <p style={{ color: 'var(--pickle-green)', fontWeight: 600, margin: 0 }}>No out-of-stock variants right now.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {prodStats.outOfStockProducts.map((item) => (
                    <tr key={`${item.productId}-${item.variantId}`}>
                      <td style={{ fontWeight: 700 }}>{item.productName}</td>
                      <td>{item.variantName}</td>
                      <td style={{ fontWeight: 800, color: '#991b1b' }}>{item.stock_quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
