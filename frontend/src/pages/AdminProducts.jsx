import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Layers, Power, Search, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Loading from '../components/Loading';

const EMPTY_PRODUCT_FORM = {
  name: '',
  category: 'veg-pickles',
  price: '',
  oldPrice: '',
  discount: '',
  image: '/images/mango_pickle.png',
  stock: 50,
  isVeg: true,
  isBestSeller: false,
  is_active: true,
  shortDescription: '',
  description: '',
  ingredients: ''
};

const AdminProducts = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  // Product Add/Edit Modal
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_PRODUCT_FORM);
  const [saving, setSaving] = useState(false);

  // Variant Manager Modal
  const [variantProduct, setVariantProduct] = useState(null);
  const [newVariant, setNewVariant] = useState({ variant_name: '', price: '', stock_quantity: 50, is_active: true });
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [stockFilter, setStockFilter] = useState('ALL');
  const [inventoryNotice, setInventoryNotice] = useState(null);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    const [res, invRes] = await Promise.all([
      api.getAdminProducts(token),
      api.getAdminInventory(token)
    ]);
    if (invRes && invRes.success && invRes.low_stock_threshold !== undefined) {
      setLowStockThreshold(Number(invRes.low_stock_threshold));
    }
    if (res && res.success && Array.isArray(res.data)) {
      setProducts(res.data);
      if (variantProduct) {
        const refreshed = res.data.find(p => p.id === variantProduct.id);
        setVariantProduct(refreshed || null);
      }
    } else {
      setError(res?.message || 'Failed to load products.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, [token]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(EMPTY_PRODUCT_FORM);
    setShowProductModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      category: product.category || 'veg-pickles',
      price: product.price ?? '',
      oldPrice: product.oldPrice ?? '',
      discount: product.discount || '',
      image: product.image || '/images/mango_pickle.png',
      stock: product.stock ?? 50,
      isVeg: Boolean(product.isVeg),
      isBestSeller: Boolean(product.isBestSeller),
      is_active: product.is_active !== false,
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      ingredients: product.ingredients || ''
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      ...formData,
      price: Number(formData.price),
      oldPrice: formData.oldPrice === '' ? null : Number(formData.oldPrice),
      stock: Number(formData.stock || 0)
    };

    const res = editingProduct
      ? await api.updateAdminProduct(editingProduct.id, payload, token)
      : await api.createAdminProduct(payload, token);

    setSaving(false);
    if (res && res.success) {
      setShowProductModal(false);
      await loadProducts();
    } else {
      setError(res?.message || 'Failed to save product.');
    }
  };

  const handleToggleActive = async (product) => {
    setError(null);
    const res = await api.toggleAdminProductStatus(product.id, !(product.is_active !== false), token);
    if (res && res.success) {
      await loadProducts();
    } else {
      setError(res?.message || 'Could not update product status.');
    }
  };

  const handleUpdateVariant = async (productId, variantId, fields) => {
    setError(null);
    const res = await api.updateAdminVariant(productId, variantId, fields, token);
    if (res && res.success && res.data) {
      setProducts(prev => prev.map(p => (p.id === productId ? res.data : p)));
      setVariantProduct(res.data);
    } else {
      setError(res?.message || 'Failed to update variant.');
    }
  };

  const handleAdjustVariantStock = async (productId, variantId, mode, delta) => {
    setError(null);
    const res = await api.adjustAdminVariantStock(variantId, { mode, delta }, token);
    if (res && res.success) {
      await loadProducts();
    } else {
      setError(res?.message || 'Failed to adjust variant stock.');
    }
  };

  const handleDeactivateOutOfStock = async () => {
    setError(null);
    setInventoryNotice(null);
    const res = await api.deactivateOutOfStockVariants(null, token);
    if (res && res.success) {
      setInventoryNotice(res.message);
      await loadProducts();
    } else {
      setError(res?.message || 'Failed to deactivate out-of-stock variants.');
    }
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    if (!variantProduct) return;
    setError(null);
    const res = await api.addAdminVariant(
      variantProduct.id,
      {
        variant_name: newVariant.variant_name,
        price: Number(newVariant.price),
        stock_quantity: Number(newVariant.stock_quantity),
        is_active: newVariant.is_active
      },
      token
    );
    if (res && res.success && res.data) {
      setProducts(prev => prev.map(p => (p.id === variantProduct.id ? res.data : p)));
      setVariantProduct(res.data);
      setNewVariant({ variant_name: '', price: '', stock_quantity: 50, is_active: true });
    } else {
      setError(res?.message || 'Failed to add variant.');
    }
  };

  const filtered = products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (stockFilter === 'LOW_STOCK') {
      return (p.variants || []).some(v => Number(v.stock_quantity ?? 0) > 0 && Number(v.stock_quantity ?? 0) <= lowStockThreshold);
    }
    if (stockFilter === 'OUT_OF_STOCK') {
      return (p.variants || []).some(v => Number(v.stock_quantity ?? 0) <= 0);
    }
    return true;
  });

  return (
    <AdminLayout
      title="Product & Inventory Management"
      subtitle={`Manage pickles, variant pricing, stock levels (Low stock alert ≤ ${lowStockThreshold}), and active status`}
      actions={
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="admin-btn-sm admin-btn-danger" onClick={handleDeactivateOutOfStock}>
            Deactivate Out-of-Stock Variants
          </button>
          <button type="button" className="btn-primary-gradient" style={{ padding: '10px 18px' }} onClick={openAddModal}>
            <Plus size={16} /> Add Product
          </button>
        </div>
      }
    >
      {error && (
        <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}
      {inventoryNotice && (
        <div style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '12px 16px', borderRadius: '8px', marginBottom: '18px', fontWeight: 600 }}>
          {inventoryNotice}
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ position: 'relative', flex: '1', minWidth: '220px', maxWidth: '340px' }}>
            <Search size={16} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search products or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            {['ALL', 'LOW_STOCK', 'OUT_OF_STOCK'].map(f => (
              <button
                key={f}
                type="button"
                className={`admin-btn-sm ${stockFilter === f ? 'admin-btn-success' : ''}`}
                onClick={() => setStockFilter(f)}
              >
                {f === 'ALL' ? 'All Items' : f === 'LOW_STOCK' ? `Low Stock (≤ ${lowStockThreshold})` : 'Out of Stock'}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.88rem', color: '#776a5c', fontWeight: 600 }}>
            Showing {filtered.length} of {products.length} products
          </span>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>500g / Base Price</th>
                  <th>Variants & Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(prod => {
                  const isActive = prod.is_active !== false;
                  return (
                    <tr key={prod.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={prod.image}
                            alt={prod.name}
                            style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{prod.name}</div>
                            <div style={{ fontSize: '0.76rem', color: '#888' }}>{prod.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>{prod.category}</td>
                      <td style={{ fontWeight: 700 }}>₹{prod.price}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '0.8rem' }}>
                          {(prod.variants || []).map(v => {
                            const qty = Number(v.stock_quantity ?? 0);
                            const color = qty === 0 ? '#991b1b' : qty <= lowStockThreshold ? '#b45309' : '#166534';
                            const tag = qty === 0 ? 'Out of Stock' : qty <= lowStockThreshold ? 'Low Stock' : 'In Stock';
                            return (
                              <span key={v.id || v.variant_name} style={{ color }}>
                                <strong>{v.variant_name}</strong>: ₹{v.price} — {qty} units ({tag}){v.is_active ? '' : ' [Off]'}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td>
                        <span
                          className="admin-badge"
                          style={{
                            background: isActive ? '#f0fdf4' : '#fef2f2',
                            color: isActive ? '#166534' : '#991b1b'
                          }}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button type="button" className="admin-btn-sm" onClick={() => openEditModal(prod)}>
                            <Edit2 size={13} /> Edit
                          </button>
                          <button type="button" className="admin-btn-sm" onClick={() => setVariantProduct(prod)}>
                            <Layers size={13} /> Variants
                          </button>
                          <button
                            type="button"
                            className={`admin-btn-sm ${isActive ? 'admin-btn-danger' : 'admin-btn-success'}`}
                            onClick={() => handleToggleActive(prod)}
                          >
                            <Power size={13} /> {isActive ? 'Deactivate' : 'Activate'}
                          </button>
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

      {/* Add / Edit Product Modal */}
      {showProductModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Pickle Product'}
              </h2>
              <button type="button" onClick={() => setShowProductModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-grid-2">
                <div>
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Category *</label>
                  <select
                    className="form-input"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="veg-pickles">Veg Pickles</option>
                    <option value="non-veg-pickles">Non-Veg Pickles</option>
                    <option value="spicy-pickles">Spicy Pickles</option>
                    <option value="traditional-pickles">Traditional Pickles</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="form-label">Base Price (₹ / 500g) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-input"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Old Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={formData.oldPrice}
                    onChange={(e) => setFormData({ ...formData, oldPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div>
                  <label className="form-label">Image Path / URL *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Discount Badge (e.g. 15% OFF)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  />
                </div>
              </div>

              {formData.image && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={formData.image}
                    alt="Preview"
                    style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                  />
                  <span style={{ fontSize: '0.82rem', color: '#776a5c' }}>Image Preview</span>
                </div>
              )}

              <div>
                <label className="form-label">Short Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Full Description</label>
                <textarea
                  rows="3"
                  className="form-input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Ingredients</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.ingredients}
                  onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                  <input type="checkbox" checked={formData.isVeg} onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })} />
                  Vegetarian
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                  <input type="checkbox" checked={formData.isBestSeller} onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })} />
                  Bestseller
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                  <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} />
                  Active on Storefront
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="admin-btn-sm" onClick={() => setShowProductModal(false)}>Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary-gradient" style={{ padding: '10px 22px' }}>
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Variants Modal */}
      {variantProduct && (
        <VariantManagerModal
          product={variantProduct}
          lowStockThreshold={lowStockThreshold}
          onClose={() => setVariantProduct(null)}
          onUpdateVariant={handleUpdateVariant}
          onAdjustStock={handleAdjustVariantStock}
          newVariant={newVariant}
          setNewVariant={setNewVariant}
          onAddVariant={handleAddVariant}
        />
      )}
    </AdminLayout>
  );
};

const VariantManagerModal = ({
  product,
  lowStockThreshold,
  onClose,
  onUpdateVariant,
  onAdjustStock,
  newVariant,
  setNewVariant,
  onAddVariant
}) => {
  const [drafts, setDrafts] = useState({});

  useEffect(() => {
    const next = {};
    for (const v of product.variants || []) {
      next[v.id] = {
        price: v.price,
        stock_quantity: v.stock_quantity,
        is_active: v.is_active
      };
    }
    setDrafts(next);
  }, [product]);

  return (
    <div className="admin-modal-backdrop">
      <div className="admin-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
            Variants: {product.name}
          </h2>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div className="admin-table-wrap" style={{ marginBottom: '20px' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Weight</th>
                <th>Price (₹)</th>
                <th>Stock & Quick Adjust</th>
                <th>Status</th>
                <th>Active</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(product.variants || []).map(v => {
                const d = drafts[v.id] || v;
                const qty = Number(v.stock_quantity ?? 0);
                const isOos = qty <= 0;
                const isLow = qty > 0 && qty <= (lowStockThreshold ?? 5);
                return (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 700 }}>{v.variant_name}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        className="form-input"
                        style={{ width: '90px', padding: '6px 8px' }}
                        value={d.price}
                        onChange={(e) => setDrafts({ ...drafts, [v.id]: { ...d, price: e.target.value } })}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          disabled={qty <= 0}
                          onClick={() => onAdjustStock(product.id, v.id, 'DECREASE', 1)}
                          title="Decrease stock by 1"
                        >
                          -1
                        </button>
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          style={{ width: '72px', padding: '6px 8px' }}
                          value={d.stock_quantity}
                          onChange={(e) => setDrafts({ ...drafts, [v.id]: { ...d, stock_quantity: e.target.value } })}
                        />
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => onAdjustStock(product.id, v.id, 'INCREASE', 1)}
                          title="Increase stock by 1"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => onAdjustStock(product.id, v.id, 'INCREASE', 5)}
                          title="Increase stock by 5"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td>
                      <span
                        className="admin-badge"
                        style={{
                          background: isOos ? '#fef2f2' : isLow ? '#fef3c7' : '#f0fdf4',
                          color: isOos ? '#991b1b' : isLow ? '#92400e' : '#166534'
                        }}
                      >
                        {isOos ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={Boolean(d.is_active)}
                        onChange={(e) => setDrafts({ ...drafts, [v.id]: { ...d, is_active: e.target.checked } })}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-sm admin-btn-success"
                        onClick={() => onUpdateVariant(product.id, v.id, {
                          price: Number(d.price),
                          stock_quantity: Number(d.stock_quantity),
                          is_active: Boolean(d.is_active)
                        })}
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form onSubmit={onAddVariant} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <h4 style={{ margin: '0 0 10px 0', color: 'var(--dark-brown)' }}>Add Weight Variant</h4>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              required
              placeholder="e.g. 2kg"
              className="form-input"
              style={{ width: '110px' }}
              value={newVariant.variant_name}
              onChange={(e) => setNewVariant({ ...newVariant, variant_name: e.target.value })}
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Price ₹"
              className="form-input"
              style={{ width: '110px' }}
              value={newVariant.price}
              onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
            />
            <input
              type="number"
              required
              min="0"
              placeholder="Stock"
              className="form-input"
              style={{ width: '100px' }}
              value={newVariant.stock_quantity}
              onChange={(e) => setNewVariant({ ...newVariant, stock_quantity: e.target.value })}
            />
            <button type="submit" className="btn-primary-gradient" style={{ padding: '9px 16px' }}>
              <Plus size={15} /> Add Variant
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProducts;
