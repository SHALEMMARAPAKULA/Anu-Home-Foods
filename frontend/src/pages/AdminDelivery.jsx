import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Power, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const EMPTY_ZONE = {
  zone_name: '',
  pincode: '',
  delivery_fee: 50,
  estimated_hours: 48,
  bulk_free_delivery_threshold: 500,
  is_active: true
};

const AdminDelivery = () => {
  const { token } = useAuth();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [formData, setFormData] = useState(EMPTY_ZONE);

  const loadZones = async () => {
    setLoading(true);
    setError(null);
    const res = await api.getAdminDeliveryZones(token);
    if (res && res.success && Array.isArray(res.data)) {
      setZones(res.data);
    } else {
      setError(res?.message || 'Failed to load delivery zones.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadZones();
  }, [token]);

  const openAdd = () => {
    setEditingZone(null);
    setFormData(EMPTY_ZONE);
    setShowModal(true);
  };

  const openEdit = (zone) => {
    setEditingZone(zone);
    setFormData({
      zone_name: zone.zone_name,
      pincode: zone.pincode,
      delivery_fee: zone.delivery_fee,
      estimated_hours: zone.estimated_hours,
      bulk_free_delivery_threshold: zone.bulk_free_delivery_threshold,
      is_active: zone.is_active
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      zone_name: formData.zone_name,
      pincode: formData.pincode,
      delivery_fee: Number(formData.delivery_fee),
      estimated_hours: Number(formData.estimated_hours),
      bulk_free_delivery_threshold: Number(formData.bulk_free_delivery_threshold),
      is_active: Boolean(formData.is_active)
    };

    const res = editingZone
      ? await api.updateAdminDeliveryZone(editingZone.id, payload, token)
      : await api.createAdminDeliveryZone(payload, token);

    if (res && res.success) {
      setShowModal(false);
      await loadZones();
    } else {
      setError(res?.message || 'Failed to save delivery zone.');
    }
  };

  const handleToggleZone = async (zone) => {
    setError(null);
    const res = await api.updateAdminDeliveryZone(zone.id, { is_active: !zone.is_active }, token);
    if (res && res.success) {
      await loadZones();
    } else {
      setError(res?.message || 'Could not update delivery zone.');
    }
  };

  return (
    <AdminLayout
      title="Delivery Coverage & Fees"
      subtitle="Manage pincode eligibility, delivery fees, estimated delivery hours, and free-shipping thresholds"
      actions={
        <button type="button" className="btn-primary-gradient" style={{ padding: '10px 18px' }} onClick={openAdd}>
          <Plus size={16} /> Add Pincode Zone
        </button>
      }
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-panel">
        {loading ? (
          <Loading />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Zone Name</th>
                  <th>Pincode</th>
                  <th>Delivery Fee</th>
                  <th>ETA</th>
                  <th>Free Threshold</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {zones.map(zone => (
                  <tr key={zone.id || zone.pincode}>
                    <td style={{ fontWeight: 700 }}>{zone.zone_name}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{zone.pincode}</td>
                    <td>₹{zone.delivery_fee}</td>
                    <td>{zone.estimated_hours} hrs</td>
                    <td>₹{zone.bulk_free_delivery_threshold}</td>
                    <td>
                      <span className="admin-badge" style={{ background: zone.is_active ? '#f0fdf4' : '#fef2f2', color: zone.is_active ? '#166534' : '#991b1b' }}>
                        {zone.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" className="admin-btn-sm" onClick={() => openEdit(zone)}>
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className={`admin-btn-sm ${zone.is_active ? 'admin-btn-danger' : 'admin-btn-success'}`}
                          onClick={() => handleToggleZone(zone)}
                        >
                          <Power size={13} /> {zone.is_active ? 'Disable' : 'Enable'}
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

      {showModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
                {editingZone ? `Edit Zone: ${editingZone.pincode}` : 'Add Delivery Zone'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-grid-2">
                <div>
                  <label className="form-label">Zone Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.zone_name}
                    onChange={(e) => setFormData({ ...formData, zone_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">6-Digit Pincode *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingZone)}
                    className="form-input"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="form-label">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="form-input"
                    value={formData.delivery_fee}
                    onChange={(e) => setFormData({ ...formData, delivery_fee: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Estimated Delivery (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-input"
                    value={formData.estimated_hours}
                    onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Free Delivery Threshold (₹)</label>
                <input
                  type="number"
                  min="0"
                  required
                  className="form-input"
                  value={formData.bulk_free_delivery_threshold}
                  onChange={(e) => setFormData({ ...formData, bulk_free_delivery_threshold: e.target.value })}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
                Delivery Active
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="admin-btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary-gradient" style={{ padding: '10px 22px' }}>
                  {editingZone ? 'Save Zone' : 'Create Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDelivery;
