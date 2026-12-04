import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const WishlistContext = createContext();

const GUEST_WISHLIST_KEY = 'anu_foods_wishlist';

const safeParseWishlist = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

export const WishlistProvider = ({ children }) => {
  const { user, token, loading: authLoading } = useAuth();

  // Guest wishlist lives in localStorage; logged-in users hydrate from MySQL GET /api/wishlist
  const [wishlist, setWishlist] = useState(() => {
    const savedToken = localStorage.getItem('anu_foods_token');
    return savedToken ? [] : safeParseWishlist(GUEST_WISHLIST_KEY, []);
  });
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState(null);

  // Start as null so full page refresh with an existing session triggers GET /api/wishlist
  const prevUserRef = useRef(null);

  const clearWishlistError = useCallback(() => setWishlistError(null), []);

  const refreshWishlist = useCallback(async () => {
    const currentToken = token || localStorage.getItem('anu_foods_token');
    if (!user?.id || !currentToken) return;
    setWishlistLoading(true);
    setWishlistError(null);
    const res = await api.getWishlist(currentToken);
    if (res?.success && Array.isArray(res.data)) {
      setWishlist(res.data);
    } else if (!res?.offline) {
      setWishlistError(res?.message || 'Failed to load wishlist.');
    }
    setWishlistLoading(false);
  }, [user, token]);

  // Sync wishlist with MySQL on login, page refresh, and logout
  useEffect(() => {
    if (authLoading) return;

    const syncAuthWishlist = async () => {
      const prevUser = prevUserRef.current;

      if (user && user.id && (!prevUser || prevUser.id !== user.id)) {
        const currentToken = token || localStorage.getItem('anu_foods_token');
        if (!currentToken) return;

        setWishlistLoading(true);
        setWishlistError(null);

        // Migrate any guest wishlist items to user's DB wishlist on login
        const guestItems = safeParseWishlist(GUEST_WISHLIST_KEY, []);
        if (Array.isArray(guestItems) && guestItems.length > 0) {
          for (const guestItem of guestItems) {
            if (guestItem?.id) {
              await api.addWishlistItem(guestItem.id, currentToken);
            }
          }
          localStorage.removeItem(GUEST_WISHLIST_KEY);
        }

        const res = await api.getWishlist(currentToken);
        if (res && res.success && Array.isArray(res.data)) {
          setWishlist(res.data);
          localStorage.removeItem(GUEST_WISHLIST_KEY);
        } else if (!res?.offline) {
          setWishlistError(res?.message || 'Failed to restore your saved wishlist.');
        }

        setWishlistLoading(false);
      } else if (prevUser && !user) {
        // On logout: clear ONLY local React state & guest key (preserve DB wishlist!)
        setWishlist([]);
        setWishlistError(null);
        localStorage.removeItem(GUEST_WISHLIST_KEY);
      }

      prevUserRef.current = user || null;
    };

    syncAuthWishlist();
  }, [user, token, authLoading]);

  // Persist guest wishlist strictly when logged out
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlist));
    }
  }, [wishlist, user, authLoading]);

  const addToWishlist = async (product) => {
    if (!product?.id) return { success: false, message: 'Invalid product.' };
    setWishlistError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      setWishlistLoading(true);
      const res = await api.addWishlistItem(product.id, currentToken);
      setWishlistLoading(false);
      if (res && res.success && Array.isArray(res.data)) {
        setWishlist(res.data);
        return { success: true, duplicate: Boolean(res.duplicate), data: res.data };
      }
      const msg = res?.message || 'Failed to add product to wishlist.';
      setWishlistError(msg);
      return { success: false, message: msg };
    }

    setWishlist(prev => {
      if (prev.some(item => item.id === product.id)) return prev;
      return [...prev, product];
    });
    return { success: true };
  };

  const removeFromWishlist = async (productId) => {
    if (!productId) return { success: false, message: 'Invalid product ID.' };
    setWishlistError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      setWishlistLoading(true);
      const res = await api.removeWishlistItem(productId, currentToken);
      setWishlistLoading(false);
      if (res && res.success && Array.isArray(res.data)) {
        setWishlist(res.data);
        return { success: true, data: res.data };
      }
      const msg = res?.message || 'Failed to remove product from wishlist.';
      setWishlistError(msg);
      return { success: false, message: msg };
    }

    setWishlist(prev => prev.filter(item => item.id !== productId));
    return { success: true };
  };

  const toggleWishlist = async (product) => {
    if (!product?.id) return { success: false, message: 'Invalid product.' };
    const exists = wishlist.some(item => item.id === product.id);
    if (exists) {
      return await removeFromWishlist(product.id);
    }
    return await addToWishlist(product);
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlist,
      wishlistLoading,
      wishlistError,
      clearWishlistError,
      refreshWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
