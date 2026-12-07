import React, { useEffect, useState } from 'react';
import { Search, ShoppingBag, UserCheck, UserX, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const AdminCustomers = () => {
  const { token, user: currentAdmin } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  // Customer Orders Modal
  const [ordersModal, setOrdersModal] = useState(null);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const loadCustomers = async () => {
    setLoading(true);
    setError(null);
    const res = await api.getAdminCustomers(token);
    if (res && res.success && Array.isArray(res.data)) {
      setCustomers(res.data);
    } else {
      setError(res?.message || 'Failed to load customers.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCustomers();
  }, [token]);

  const handleToggleStatus = async (customer) => {
    setError(null);
    const res = await api.toggleAdminCustomerStatus(customer.id, !customer.is_active, token);
    if (res && res.success && res.data) {
      setCustomers(prev => prev.map(c => (c.id === customer.id ? { ...c, is_active: res.data.is_active } : c)));
    } else {
      setError(res?.message || 'Could not update customer account status.');
    }
  };

  const handleViewOrders = async (customer) => {
    setOrdersLoading(true);
    setOrdersModal({ customer, orders: [] });
    const res = await api.getAdminCustomerOrders(customer.id, token);
    setOrdersLoading(false);
    if (res && res.success) {
      setOrdersModal({ customer: res.customer || customer, orders: res.data || [] });
    } else {
      setError(res?.message || 'Failed to load customer orders.');
    }
  };

  const filtered = customers.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  );

  return (
    <AdminLayout
      title="Customer Management"
      subtitle="View registered customers, inspect order history, and manage account status"
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div style={{ position: 'relative', flex: '1', maxWidth: '340px' }}>
            <Search size={16} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <span style={{ fontSize: '0.86rem', color: '#776a5c', fontWeight: 600 }}>
            {filtered.length} accounts
          </span>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email & Phone</th>
                  <th>Role</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(cust => {
                  const isSelf = Number(currentAdmin?.id) === Number(cust.id);
                  return (
                    <tr key={cust.id}>
                      <td style={{ fontWeight: 700 }}>{cust.name}</td>
                      <td>
                        <div>{cust.email}</div>
                        <div style={{ fontSize: '0.78rem', color: '#776a5c' }}>{cust.phone || '—'}</div>
                      </td>
                      <td>
                        <span className="admin-badge" style={{ background: cust.role === 'ADMIN' ? '#fef2f2' : '#f3f4f6', color: cust.role === 'ADMIN' ? '#991b1b' : '#374151' }}>
                          {cust.role}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{cust.ordersCount ?? 0}</td>
                      <td style={{ fontWeight: 700 }}>₹{cust.totalSpent ?? 0}</td>
                      <td>
                        <span className="admin-badge" style={{ background: cust.is_active ? '#f0fdf4' : '#fef2f2', color: cust.is_active ? '#166534' : '#991b1b' }}>
                          {cust.is_active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button type="button" className="admin-btn-sm" onClick={() => handleViewOrders(cust)}>
                            <ShoppingBag size={13} /> View Orders
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              className={`admin-btn-sm ${cust.is_active ? 'admin-btn-danger' : 'admin-btn-success'}`}
                              onClick={() => handleToggleStatus(cust)}
                            >
                              {cust.is_active ? <UserX size={13} /> : <UserCheck size={13} />}
                              {cust.is_active ? 'Deactivate' : 'Activate'}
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

      {/* Customer Orders Modal */}
      {ordersModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
                Orders for {ordersModal.customer?.name}
              </h2>
              <button type="button" onClick={() => setOrdersModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {ordersLoading ? (
              <Loading />
            ) : ordersModal.orders.length === 0 ? (
              <p style={{ color: '#776a5c', margin: 0 }}>This customer has not placed any orders yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersModal.orders.map(o => (
                      <tr key={o.order_id}>
                        <td style={{ fontWeight: 700 }}>{o.order_id}</td>
                        <td>{new Date(o.created_at).toLocaleDateString()}</td>
                        <td>{(o.items || []).map(i => `${i.product_name} (${i.weight}×${i.quantity})`).join(', ')}</td>
                        <td style={{ fontWeight: 700 }}>₹{o.total_amount}</td>
                        <td>{o.order_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCustomers;
