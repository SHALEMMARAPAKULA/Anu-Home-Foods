import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const CartContext = createContext();

const safeParseStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();

  const [cartItems, setCartItems] = useState(() => safeParseStorage('anu_foods_cart', []));

  const [coupon, setCoupon] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  const prevUserRef = useRef(user);
  const isSyncingRef = useRef(false);

  // Sync & restore user-specific persistent cart when authentication state changes
  useEffect(() => {
    const handleAuthCartSync = async () => {
      const prevUser = prevUserRef.current;

      if (user && user.id && (!prevUser || prevUser.id !== user.id)) {
        isSyncingRef.current = true;
        const currentToken = token || localStorage.getItem('anu_foods_token');
        const userCartKey = `anu_foods_cart_user_${user.id}`;

        // Preserve guest items added prior to logging in
        const guestItems = cartItems || [];

        let mergedItems = null;

        // 1. Fetch & merge persistent cart from backend REST API / DB
        if (currentToken) {
          try {
            const res = await api.mergeCart(guestItems, currentToken);
            if (res && res.success && Array.isArray(res.data)) {
              mergedItems = res.data;
            }
          } catch (e) {
            console.warn('API mergeCart failed, falling back to local user storage:', e);
          }
        }

        // 2. Client-side fallback if backend API is offline
        if (!mergedItems) {
          const userSavedItems = safeParseStorage(userCartKey, []);

          if (guestItems.length > 0) {
            const mergedMap = new Map();
            userSavedItems.forEach(i => mergedMap.set(`${i.id}_${i.selectedWeight}`, { ...i }));
            guestItems.forEach(activeItem => {
              const key = `${activeItem.id}_${activeItem.selectedWeight}`;
              if (mergedMap.has(key)) {
                mergedMap.get(key).quantity += activeItem.quantity;
              } else {
                mergedMap.set(key, { ...activeItem });
              }
            });
            mergedItems = Array.from(mergedMap.values());
          } else {
            mergedItems = userSavedItems;
          }
        }

        if (mergedItems) {
          setCartItems(mergedItems);
          localStorage.setItem('anu_foods_cart', JSON.stringify(mergedItems));
          localStorage.setItem(userCartKey, JSON.stringify(mergedItems));
        }

        setTimeout(() => {
          isSyncingRef.current = false;
        }, 300);

      } else if (prevUser && !user) {
        // User logged out: clear active displayed cart
        setCartItems([]);
        setCoupon('');
        setDiscountPercent(0);
        localStorage.removeItem('anu_foods_cart');
      }

      prevUserRef.current = user;
    };

    handleAuthCartSync();
  }, [user, token]);

  // Save active cart to local storage and sync with backend DB for logged in user
  useEffect(() => {
    localStorage.setItem('anu_foods_cart', JSON.stringify(cartItems));

    if (user && user.id) {
      const userCartKey = `anu_foods_cart_user_${user.id}`;
      localStorage.setItem(userCartKey, JSON.stringify(cartItems));

      if (!isSyncingRef.current) {
        const currentToken = token || localStorage.getItem('anu_foods_token');
        if (currentToken) {
          api.syncCart(cartItems, currentToken);
        }
      }
    }
  }, [cartItems, user, token]);

  const addToCart = (product, selectedWeight = '500g', quantity = 1) => {
    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.id === product.id && item.selectedWeight === selectedWeight);
      const unitPrice = product.weightPrices?.[selectedWeight] || product.price;

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }

      return [...prev, {
        ...product,
        selectedWeight,
        unitPrice,
        quantity
      }];
    });
  };

  const removeFromCart = (productId, selectedWeight) => {
    setCartItems(prev => prev.filter(item => !(item.id === productId && item.selectedWeight === selectedWeight)));
  };

  const updateQuantity = (productId, selectedWeight, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedWeight);
      return;
    }
    setCartItems(prev => prev.map(item =>
      (item.id === productId && item.selectedWeight === selectedWeight)
        ? { ...item, quantity }
        : item
    ));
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

  const clearCart = () => {
    setCartItems([]);
    setCoupon('');
    setDiscountPercent(0);
    localStorage.removeItem('anu_foods_cart');
    if (user && user.id) {
      localStorage.removeItem(`anu_foods_cart_user_${user.id}`);
      const currentToken = token || localStorage.getItem('anu_foods_token');
      if (currentToken) {
        api.clearCart(currentToken);
      }
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const shippingFee = subtotal >= 500 || coupon === 'FREESHIP' || subtotal === 0 ? 0 : 50;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <CartContext.Provider value={{
      cartItems,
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
