// =======================================================
// ANU HOME FOODS - Frontend API Service Layer
// Connects to Express REST API via /api (or VITE_API_BASE_URL)
// =======================================================

import { PRODUCTS, CATEGORIES } from '../data/products';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const REQUEST_TIMEOUT_MS = 15000;

const fetchWithTimeout = async (url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const filterAndSortLocalProducts = ({ category = 'all', search = '', sortBy = 'featured', priceRange = 2000 }) => {
  let result = [...PRODUCTS];
  if (category && category !== 'all') {
    result = result.filter(p => p.category === category || p.subcategory === category);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(q))
    );
  }
  result = result.filter(p => p.price <= priceRange);

  if (sortBy === 'price-low') {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'bestseller') {
    result.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  }

  return result;
};

const getAuthHeaders = (token) => {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token || localStorage.getItem('anu_foods_token');
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
};

export const api = {
  // Fetch products from backend REST API
  getProducts: async ({ category = 'all', search = '', sortBy = 'featured', priceRange = 2000 } = {}) => {
    try {
      const queryParams = new URLSearchParams({ category, search, sortBy, priceRange: String(priceRange) });
      const res = await fetchWithTimeout(`${API_BASE_URL}/products?${queryParams}`);
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.data)) {
          const filtered = json.data.filter(p => p.price <= priceRange);
          return { success: true, count: filtered.length, data: filtered };
        }
      }
    } catch {
      // Fall back to local catalog when API is offline or timed out
    }

    const result = filterAndSortLocalProducts({ category, search, sortBy, priceRange });
    return { success: true, count: result.length, data: result };
  },

  getBestsellers: async () => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products/bestsellers`);
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch {
      // Fall back to local catalog when API is offline
    }
    return PRODUCTS.filter(p => p.isBestSeller);
  },

  getProductById: async (id) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/products/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fall back to local catalog when API is offline
    }
    const product = PRODUCTS.find(p => p.id === id);
    return product ? { success: true, data: product } : { success: false, message: 'Product not found' };
  },

  getCategories: async () => {
    return { success: true, data: CATEGORIES };
  },

  placeOrder: async (orderData, token = null, idempotencyKey = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const headers = getAuthHeaders(authToken);
      if (idempotencyKey) {
        headers['X-Idempotency-Key'] = idempotencyKey;
      }
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/orders`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(orderData)
        },
        20000
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Order could not be placed.'
        };
      }
      return data;
    } catch (err) {
      if (err?.name === 'AbortError') {
        return {
          success: false,
          timeout: true,
          message: 'Checkout request timed out. Please check My Orders before trying again.'
        };
      }
      return {
        success: false,
        offline: true,
        message: 'Cannot connect to server. Please check backend connection.'
      };
    }
  },

  checkDeliveryEligibility: async (pincode, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/orders/delivery-eligibility/${encodeURIComponent(pincode)}`, {
        method: 'GET',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Delivery not available for this pincode.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot verify delivery zone.' };
    }
  },

  getActiveDeliveryZones: async () => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/orders/delivery-zones`);
      const data = await res.json().catch(() => ({}));
      if (res.ok) return data;
    } catch {
      // ignore
    }
    return { success: false, data: [] };
  },

  getOrders: async (token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/orders`, {
        method: 'GET',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to load your orders.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  getOrderById: async (orderId, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}`, {
        method: 'GET',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to load order details.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  cancelOrder: async (orderId, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/cancel`, {
        method: 'POST',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Could not cancel order.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  // -------------------------------------------------------
  // AUTHENTICATION API METHODS
  // -------------------------------------------------------

  // Register User
  registerUser: async (userData) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Registration failed' };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Cannot connect to server. Please check backend connection.'
      };
    }
  },

  // Login User
  loginUser: async (credentials) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Login failed' };
      }
      return data;
    } catch {
      return {
        success: false,
        message: 'Cannot connect to server. Please check backend connection.'
      };
    }
  },

  // Get Current Authenticated User Session (/api/auth/me)
  getCurrentUser: async (token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: getAuthHeaders(token)
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Session invalid'
        };
      }
      return data;
    } catch {
      return { success: false, unauthorized: false, message: 'Server unreachable' };
    }
  },

  // Logout User
  logoutUser: async (token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(token)
      });
      return await res.json();
    } catch {
      return { success: true, message: 'Logged out locally' };
    }
  },

  // Update Profile
  updateProfile: async (profileData, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Failed to update profile' };
      }
      return data;
    } catch {
      return { success: false, message: 'Server unreachable' };
    }
  },

  // Toggle Account Activation / Deactivation Status
  toggleAccountStatus: async (isActive, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/auth/status`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ is_active: isActive })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Failed to update account status' };
      }
      return data;
    } catch {
      return { success: false, message: 'Server unreachable' };
    }
  },

  // -------------------------------------------------------
  // PERSISTENT CART API METHODS
  // -------------------------------------------------------
  getCart: async (token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart`, {
        method: 'GET',
        headers: getAuthHeaders(token)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to load cart.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Server unreachable.' };
    }
  },

  addCartItem: async ({ productId, variantId = null, selectedWeight = '500g', quantity = 1 }, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart/items`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ productId, variantId, selectedWeight, quantity })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          availableStock: data.availableStock,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Could not add item to cart.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  updateCartItem: async (itemId, quantity, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart/items/${itemId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ quantity })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          availableStock: data.availableStock,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Could not update cart item quantity.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  removeCartItem: async (itemId, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart/items/${itemId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Could not remove item from cart.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  syncCart: async (items, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart/sync`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ items })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, status: res.status, message: data.message || 'Failed to sync cart.' };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  mergeCart: async (guestItems, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart/merge`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ guestItems })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to merge guest cart.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  clearCart: async (token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/cart`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to clear cart.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  // -------------------------------------------------------
  // PERSISTENT WISHLIST API METHODS
  // -------------------------------------------------------
  getWishlist: async (token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/wishlist`, {
        method: 'GET',
        headers: getAuthHeaders(token)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Failed to load wishlist.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Server unreachable.' };
    }
  },

  addWishlistItem: async (productId, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/wishlist`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ productId })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Could not add item to wishlist.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  removeWishlistItem: async (productId, token) => {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/wishlist/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Could not remove item from wishlist.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server.' };
    }
  },

  // -------------------------------------------------------
  // ORDER NOTIFICATIONS API METHODS
  // -------------------------------------------------------
  getNotifications: async (token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/notifications`, {
        method: 'GET',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, status: res.status, message: data.message || 'Failed to load notifications.' };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Server unreachable.' };
    }
  },

  markNotificationRead: async (notificationId, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, status: res.status, message: data.message || 'Failed to mark notification as read.' };
      }
      return data;
    } catch {
      return { success: false, offline: true };
    }
  },

  markAllNotificationsRead: async (token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: getAuthHeaders(authToken)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, status: res.status, message: data.message || 'Failed to mark all notifications as read.' };
      }
      return data;
    } catch {
      return { success: false, offline: true };
    }
  },

  // -------------------------------------------------------
  // ADMIN AUTHORIZATION & MANAGEMENT ENDPOINTS
  // -------------------------------------------------------
  adminRequest: async (path, options = {}, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/admin${path}`, {
        method: options.method || 'GET',
        headers: getAuthHeaders(authToken),
        ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {})
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          unauthorized: res.status === 401 || res.status === 403,
          message: data.message || 'Admin request failed.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Server unreachable' };
    }
  },

  getAdminDashboard: (token) => api.adminRequest('/dashboard', { method: 'GET' }, token),
  getAdminProducts: (token) => api.adminRequest('/products', { method: 'GET' }, token),
  createAdminProduct: (payload, token) => api.adminRequest('/products', { method: 'POST', body: payload }, token),
  updateAdminProduct: (productId, payload, token) =>
    api.adminRequest(`/products/${encodeURIComponent(productId)}`, { method: 'PUT', body: payload }, token),
  toggleAdminProductStatus: (productId, isActive, token) =>
    api.adminRequest(`/products/${encodeURIComponent(productId)}/status`, { method: 'PATCH', body: { is_active: Boolean(isActive) } }, token),
  addAdminVariant: (productId, payload, token) =>
    api.adminRequest(`/products/${encodeURIComponent(productId)}/variants`, { method: 'POST', body: payload }, token),
  updateAdminVariant: (productId, variantId, payload, token) =>
    api.adminRequest(`/products/${encodeURIComponent(productId)}/variants/${variantId}`, { method: 'PUT', body: payload }, token),

  getAdminOrders: (token) => api.adminRequest('/orders', { method: 'GET' }, token),
  getAdminOrderDetails: (orderId, token) =>
    api.adminRequest(`/orders/${encodeURIComponent(orderId)}`, { method: 'GET' }, token),
  updateAdminOrderStatus: (orderId, payload, token) =>
    api.adminRequest(`/orders/${encodeURIComponent(orderId)}/status`, { method: 'PUT', body: payload }, token),

  getAdminCustomers: (token) => api.adminRequest('/customers', { method: 'GET' }, token),
  getAdminCustomerOrders: (userId, token) =>
    api.adminRequest(`/customers/${userId}/orders`, { method: 'GET' }, token),
  toggleAdminCustomerStatus: (userId, isActive, token) =>
    api.adminRequest(`/customers/${userId}/status`, { method: 'PUT', body: { is_active: Boolean(isActive) } }, token),

  // -------------------------------------------------------
  // SECURE PAYMENT GATEWAY API METHODS (PAYU)
  // -------------------------------------------------------
  createPaymentOrder: async (orderId, token = null, frontendOrigin = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const origin = frontendOrigin || (typeof window !== 'undefined' ? window.location.origin : '');
      const res = await fetchWithTimeout(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify({ orderId, frontendOrigin: origin })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Failed to initiate payment.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to payment server.' };
    }
  },

  verifyPayment: async (payload, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/payments/verify`, {
        method: 'POST',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Payment verification failed.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to server to verify payment.' };
    }
  },

  recordPaymentFailure: async (payload, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/payments/failure`, {
        method: 'POST',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify(payload)
      });
      return await res.json().catch(() => ({ success: false }));
    } catch {
      return { success: false, offline: true };
    }
  },

  getAdminPayments: (token) => api.adminRequest('/payments', { method: 'GET' }, token),
  markAdminCodCollected: (orderId, token) =>
    api.adminRequest(`/payments/${encodeURIComponent(orderId)}/cod-collected`, { method: 'POST' }, token),

  getAdminDeliveryZones: (token) => api.adminRequest('/delivery', { method: 'GET' }, token),
  createAdminDeliveryZone: (payload, token) =>
    api.adminRequest('/delivery', { method: 'POST', body: payload }, token),
  updateAdminDeliveryZone: (zoneId, payload, token) =>
    api.adminRequest(`/delivery/${zoneId}`, { method: 'PUT', body: payload }, token),

  getAdminInventory: (token) => api.adminRequest('/inventory', { method: 'GET' }, token),
  updateLowStockThreshold: (threshold, token) =>
    api.adminRequest('/inventory/settings', { method: 'PUT', body: { low_stock_threshold: Number(threshold) } }, token),
  adjustAdminVariantStock: (variantId, payload, token) =>
    api.adminRequest(`/inventory/variants/${variantId}`, { method: 'PATCH', body: payload }, token),
  deactivateOutOfStockVariants: (productId = null, token = null) =>
    api.adminRequest('/inventory/deactivate-out-of-stock', { method: 'POST', body: { productId } }, token),

  // -------------------------------------------------------
  // VERIFIED PRODUCT REVIEWS & RATINGS API METHODS
  // -------------------------------------------------------
  getProductReviews: async (productId, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const headers = authToken ? getAuthHeaders(authToken) : { 'Content-Type': 'application/json' };
      const res = await fetchWithTimeout(`${API_BASE_URL}/reviews/product/${encodeURIComponent(productId)}`, {
        method: 'GET',
        headers
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Failed to load reviews.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, reviews: [], averageRating: 0, reviewCount: 0 };
    }
  },

  submitProductReview: async ({ productId, orderId, rating, reviewText }, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify({ productId, orderId, rating, reviewText })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Failed to submit review.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to review server.' };
    }
  },

  updateMyReview: async (reviewId, { rating, reviewText }, token = null) => {
    try {
      const authToken = token || localStorage.getItem('anu_foods_token');
      const res = await fetchWithTimeout(`${API_BASE_URL}/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'PUT',
        headers: getAuthHeaders(authToken),
        body: JSON.stringify({ rating, reviewText })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          code: data.code,
          message: data.message || 'Failed to update review.'
        };
      }
      return data;
    } catch {
      return { success: false, offline: true, message: 'Cannot connect to review server.' };
    }
  },

  getAdminReviews: (token) => api.adminRequest('/reviews', { method: 'GET' }, token),
  toggleAdminReviewStatus: (reviewId, isApproved, token) =>
    api.adminRequest(`/reviews/${encodeURIComponent(reviewId)}/status`, {
      method: 'PATCH',
      body: { is_approved: Boolean(isApproved) }
    }, token),
  deleteAdminReview: (reviewId, token) =>
    api.adminRequest(`/reviews/${encodeURIComponent(reviewId)}`, { method: 'DELETE' }, token),

  // -------------------------------------------------------
  // ADMIN ANALYTICS & REPORTING API METHODS
  // -------------------------------------------------------
  getAdminAnalytics: (params = {}, token = null) => {
    const query = new URLSearchParams();
    if (params.range) query.set('range', params.range);
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    const qs = query.toString();
    return api.adminRequest(`/analytics${qs ? `?${qs}` : ''}`, { method: 'GET' }, token);
  }
};

export default api;
