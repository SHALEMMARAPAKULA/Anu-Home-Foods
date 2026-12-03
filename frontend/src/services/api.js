// =======================================================
// ANU HOME FOODS - Frontend API Service Layer
// Connects to Express REST API via same-origin /api (or VITE_API_BASE_URL)
// =======================================================

import { PRODUCTS, CATEGORIES } from '../data/products';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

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
      const queryParams = new URLSearchParams({ category, search, sortBy });
      const res = await fetch(`${API_BASE_URL}/products?${queryParams}`);
      if (res.ok) {
        const json = await res.json();
        const filtered = json.data.filter(p => p.price <= priceRange);
        return { success: true, count: filtered.length, data: filtered };
      }
    } catch (err) {
      console.warn('Backend REST API offline, using local repository fallback.');
    }

    let result = [...PRODUCTS];
    if (category && category !== 'all') {
      result = result.filter(p => p.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q));
    }
    result = result.filter(p => p.price <= priceRange);
    return { success: true, count: result.length, data: result };
  },

  getBestsellers: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/bestsellers`);
      if (res.ok) {
        const json = await res.json();
        return json.data;
      }
    } catch (err) {
      console.warn('Backend REST API offline, using local repository fallback.');
    }
    return PRODUCTS.filter(p => p.isBestSeller);
  },

  getProductById: async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline, using local repository fallback.');
    }
    const product = PRODUCTS.find(p => p.id === id);
    return product ? { success: true, data: product } : { success: false, message: 'Product not found' };
  },

  getCategories: async () => {
    return { success: true, data: CATEGORIES };
  },

  placeOrder: async (orderData) => {
    try {
      const token = localStorage.getItem('anu_foods_token');
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline, using local repository order placement fallback.');
    }

    return {
      success: true,
      orderId: 'AHF-' + Math.floor(100000 + Math.random() * 900000),
      message: 'Order placed successfully! Fresh pickles are being prepared.'
    };
  },

  // -------------------------------------------------------
  // AUTHENTICATION API METHODS
  // -------------------------------------------------------

  // Register User
  registerUser: async (userData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Registration failed' };
      }
      return data;
    } catch (err) {
      console.warn('Backend REST API offline for registration:', err);
      return {
        success: false,
        message: 'Cannot connect to server. Please check backend connection.'
      };
    }
  },

  // Login User
  loginUser: async (credentials) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Login failed' };
      }
      return data;
    } catch (err) {
      console.warn('Backend REST API offline for login:', err);
      return {
        success: false,
        message: 'Cannot connect to server. Please check backend connection.'
      };
    }
  },

  // Get Current Authenticated User Session (/api/auth/me)
  getCurrentUser: async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: getAuthHeaders(token)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Session invalid' };
      }
      return data;
    } catch (err) {
      console.warn('Backend REST API offline for me endpoint:', err);
      return { success: false, message: 'Server unreachable' };
    }
  },

  // Logout User
  logoutUser: async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(token)
      });
      return await res.json();
    } catch (err) {
      return { success: true, message: 'Logged out locally' };
    }
  },

  // Update Profile
  updateProfile: async (profileData, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(profileData)
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Failed to update profile' };
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Server unreachable' };
    }
  },

  // Toggle Account Activation / Deactivation Status
  toggleAccountStatus: async (isActive, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/status`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ is_active: isActive })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || 'Failed to update account status' };
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Server unreachable' };
    }
  },

  // -------------------------------------------------------
  // PERSISTENT CART API METHODS
  // -------------------------------------------------------
  getCart: async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/cart`, {
        method: 'GET',
        headers: getAuthHeaders(token)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline for cart fetch.');
    }
    return { success: false };
  },

  syncCart: async (items, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/sync`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ items })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline for cart sync.');
    }
    return { success: false };
  },

  mergeCart: async (guestItems, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/merge`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ guestItems })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline for cart merge.');
    }
    return { success: false };
  },

  clearCart: async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/cart`, {
        method: 'DELETE',
        headers: getAuthHeaders(token)
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Backend REST API offline for cart clear.');
    }
    return { success: false };
  }
};

export default api;
