import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const CartContext = createContext();

const GUEST_CART_KEY = 'anu_foods_cart';

const safeParseStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

const resolveVariantIdForProduct = (product, selectedWeight) => {
  if (!product) return null;
  if (Array.isArray(product.variants)) {
    const match = product.variants.find(
      v => String(v.variant_name || v.weight || '').toLowerCase() === String(selectedWeight || '').toLowerCase()
    );
    if (match?.id) return match.id;
  }
  return product.variantId || null;
};

export const CartProvider = ({ children }) => {
  const { user, token, loading: authLoading } = useAuth();

  // Initialize from guest localStorage ONLY when unauthenticated;
  // authenticated users always hydrate from MySQL GET /api/cart (or merge guest items first).
  const [cartItems, setCartItems] = useState(() => {
    const savedToken = localStorage.getItem('anu_foods_token');
    return savedToken ? [] : safeParseStorage(GUEST_CART_KEY, []);
  });
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState(null);

  const [coupon, setCoupon] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Start as null so even on full page refresh with an existing session, GET /api/cart runs
  const prevUserRef = useRef(null);

  const clearCartError = useCallback(() => setCartError(null), []);

  const refreshCart = useCallback(async () => {
    const currentToken = token || localStorage.getItem('anu_foods_token');
    if (!user?.id || !currentToken) return;
    setCartLoading(true);
    setCartError(null);
    const res = await api.getCart(currentToken);
    if (res?.success && Array.isArray(res.data)) {
      setCartItems(res.data);
    } else if (!res?.offline) {
      setCartError(res?.message || 'Failed to load your saved cart.');
    }
    setCartLoading(false);
  }, [user, token]);

  // Synchronize cart on login, refresh, and logout
  useEffect(() => {
    if (authLoading) return;

    const handleAuthCartSync = async () => {
      const prevUser = prevUserRef.current;

      if (user && user.id && (!prevUser || prevUser.id !== user.id)) {
        const currentToken = token || localStorage.getItem('anu_foods_token');
        if (!currentToken) return;

        setCartLoading(true);
        setCartError(null);

        // Read any guest items accumulated prior to login
        const guestItems = safeParseStorage(GUEST_CART_KEY, []);

        if (Array.isArray(guestItems) && guestItems.length > 0) {
          const payloadItems = guestItems.map(item => ({
            productId: item.productId || item.id,
            variantId: item.variantId || null,
            selectedWeight: item.selectedWeight || '500g',
            quantity: Number(item.quantity || 1)
          }));

          const mergeRes = await api.mergeCart(payloadItems, currentToken);
          if (mergeRes && mergeRes.success && Array.isArray(mergeRes.data)) {
            setCartItems(mergeRes.data);
            // Database cart is now authoritative — clear guest localStorage cart
            localStorage.removeItem(GUEST_CART_KEY);
            if (Array.isArray(mergeRes.warnings) && mergeRes.warnings.length > 0) {
              setCartError(mergeRes.warnings[0]);
            }
          } else {
            // Do not drop guest items silently if server could not merge; fetch DB cart if reachable
            if (!mergeRes?.offline) {
              setCartError(mergeRes?.message || 'Could not merge guest cart items.');
            }
            const getRes = await api.getCart(currentToken);
            if (getRes?.success && Array.isArray(getRes.data)) {
              setCartItems(getRes.data);
            }
          }
        } else {
          // Pure login or page refresh: fetch authoritative database cart
          const getRes = await api.getCart(currentToken);
          if (getRes && getRes.success && Array.isArray(getRes.data)) {
            setCartItems(getRes.data);
            localStorage.removeItem(GUEST_CART_KEY);
          } else if (!getRes?.offline) {
            setCartError(getRes?.message || 'Failed to restore your saved cart.');
          }
        }

        setCartLoading(false);
      } else if (prevUser && !user) {
        // User logged out: clear ONLY UI state & guest storage (never wipe DB cart!)
        setCartItems([]);
        setCoupon('');
        setDiscountPercent(0);
        setCartError(null);
        localStorage.removeItem(GUEST_CART_KEY);
      }

      prevUserRef.current = user || null;
    };

    handleAuthCartSync();
  }, [user, token, authLoading]);

  // Persist guest cart in localStorage strictly while unauthenticated
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems, user, authLoading]);

  const addToCart = async (product, selectedWeight = '500g', quantity = 1) => {
    setCartError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      setCartLoading(true);
      const variantId = resolveVariantIdForProduct(product, selectedWeight);
      const res = await api.addCartItem(
        {
          productId: product.id,
          variantId,
          selectedWeight,
          quantity
        },
        currentToken
      );
      setCartLoading(false);

      if (res && res.success && Array.isArray(res.data)) {
        setCartItems(res.data);
        return { success: true, data: res.data };
      }

      const errorMsg = res?.message || 'Could not add item to cart.';
      setCartError(errorMsg);
      return { success: false, message: errorMsg, status: res?.status };
    }

    // Guest cart (localStorage) — stockStatus enforced; exact stock validated on login/checkout
    const matchedVariant = Array.isArray(product.variants)
      ? product.variants.find(v => String(v.variant_name).toLowerCase() === String(selectedWeight).toLowerCase())
      : null;
    const effectiveStatus = matchedVariant?.stockStatus || product.stockStatus || 'IN_STOCK';
    const hasNumericStock = matchedVariant?.stock_quantity !== undefined || product.stock !== undefined;
    const maxStock = hasNumericStock
      ? Number(matchedVariant?.stock_quantity ?? product.stock ?? 50)
      : 99;
    let validationError = null;

    if (effectiveStatus === 'OUT_OF_STOCK' || matchedVariant?.is_active === false) {
      const oosMsg = `${product.name} (${selectedWeight}) is currently out of stock.`;
      setCartError(oosMsg);
      return { success: false, message: oosMsg };
    }

    setCartItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.id === product.id && item.selectedWeight === selectedWeight
      );
      const existingQty = existingIndex > -1 ? Number(prev[existingIndex].quantity) : 0;
      const desiredQty = existingQty + Number(quantity || 1);

      if (maxStock <= 0 || desiredQty > maxStock) {
        validationError = maxStock <= 0
          ? `${product.name} (${selectedWeight}) is currently out of stock.`
          : `Insufficient stock for ${product.name} (${selectedWeight}). Please reduce quantity.`;
        return prev;
      }

      const unitPrice = Number(product.weightPrices?.[selectedWeight] ?? product.price);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], quantity: desiredQty };
        return updated;
      }

      return [
        ...prev,
        {
          ...product,
          variantId: resolveVariantIdForProduct(product, selectedWeight),
          selectedWeight,
          unitPrice,
          quantity: Number(quantity || 1)
        }
      ];
    });

    if (validationError) {
      setCartError(validationError);
      return { success: false, message: validationError };
    }
    return { success: true };
  };

  const removeFromCart = async (productId, selectedWeight) => {
    setCartError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      const target = cartItems.find(
        item => item.id === productId && item.selectedWeight === selectedWeight
      );
      if (!target?.itemId) {
        await refreshCart();
        return { success: false, message: 'Cart item not found.' };
      }

      setCartLoading(true);
      const res = await api.removeCartItem(target.itemId, currentToken);
      setCartLoading(false);

      if (res && res.success && Array.isArray(res.data)) {
        setCartItems(res.data);
        return { success: true, data: res.data };
      }

      const errorMsg = res?.message || 'Could not remove item from cart.';
      setCartError(errorMsg);
      return { success: false, message: errorMsg };
    }

    setCartItems(prev =>
      prev.filter(item => !(item.id === productId && item.selectedWeight === selectedWeight))
    );
    return { success: true };
  };

  const updateQuantity = async (productId, selectedWeight, quantity) => {
    if (quantity <= 0) {
      return await removeFromCart(productId, selectedWeight);
    }

    setCartError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      const target = cartItems.find(
        item => item.id === productId && item.selectedWeight === selectedWeight
      );
      if (!target?.itemId) {
        await refreshCart();
        return { success: false, message: 'Cart item not found.' };
      }

      setCartLoading(true);
      const res = await api.updateCartItem(target.itemId, quantity, currentToken);
      setCartLoading(false);

      if (res && res.success && Array.isArray(res.data)) {
        setCartItems(res.data);
        return { success: true, data: res.data };
      }

      const errorMsg = res?.message || 'Could not update item quantity.';
      setCartError(errorMsg);
      return { success: false, message: errorMsg };
    }

    let validationError = null;
    setCartItems(prev =>
      prev.map(item => {
        if (item.id !== productId || item.selectedWeight !== selectedWeight) return item;
        const maxStock = item.stock !== undefined ? Number(item.stock) : 99;
        if (item.stockStatus === 'OUT_OF_STOCK' || quantity > maxStock) {
          validationError = `Insufficient stock for ${item.name} (${selectedWeight}). Please reduce quantity.`;
          return item;
        }
        return { ...item, quantity };
      })
    );

    if (validationError) {
      setCartError(validationError);
      return { success: false, message: validationError };
    }
    return { success: true };
  };

  const applyCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'ANU10' || clean === 'PICKLE10') {
      setCoupon(clean);
      setDiscountPercent(10);
      return { success: true, messageKey: 'cart.couponApplied10', message: 'Coupon applied! 10% discount added.' };
    } else if (clean === 'FREESHIP') {
      setCoupon(clean);
      setDiscountPercent(5);
      return { success: true, messageKey: 'cart.couponAppliedFreeShip', message: 'Free shipping coupon applied!' };
    }
    return { success: false, messageKey: 'cart.couponInvalid', message: 'Invalid coupon code. Try ANU10!' };
  };

  const clearCart = async () => {
    setCartError(null);
    const currentToken = token || localStorage.getItem('anu_foods_token');

    if (user && user.id && currentToken) {
      setCartLoading(true);
      const res = await api.clearCart(currentToken);
      setCartLoading(false);

      if (res && res.success) {
        setCartItems([]);
        setCoupon('');
        setDiscountPercent(0);
        localStorage.removeItem(GUEST_CART_KEY);
        return { success: true };
      }

      const errorMsg = res?.message || 'Failed to clear cart.';
      setCartError(errorMsg);
      return { success: false, message: errorMsg };
    }

    setCartItems([]);
    setCoupon('');
    setDiscountPercent(0);
    localStorage.removeItem(GUEST_CART_KEY);
    return { success: true };
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.unitPrice) * Number(item.quantity)), 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const shippingFee = subtotal >= 500 || coupon === 'FREESHIP' || subtotal === 0 ? 0 : 50;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartContext.Provider value={{
      cartItems,
      cartLoading,
      cartError,
      clearCartError,
      refreshCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      subtotal,
      discountAmount,
      shippingFee,
      grandTotal,
      coupon,
      applyCoupon
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
