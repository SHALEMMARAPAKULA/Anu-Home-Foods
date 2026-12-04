import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Tag, AlertCircle, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import CartItem from '../components/CartItem';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import '../styles/cart.css';

const Cart = () => {
  const {
    cartItems,
    cartLoading,
    cartError,
    clearCartError,
    clearCart,
    subtotal,
    discountAmount,
    shippingFee,
    grandTotal,
    applyCoupon,
    coupon
  } = useCart();
  const { t } = useLanguage();
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState(null);
  const navigate = useNavigate();

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMessage(res);
  };

  if (cartLoading && (!cartItems || cartItems.length === 0)) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        {cartError && (
          <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} /> {cartError}
            </span>
            <button onClick={clearCartError} style={{ background: 'none', border: 'none', color: '#9b1c1c', fontWeight: 700, cursor: 'pointer' }}>×</button>
          </div>
        )}
        <EmptyState
          title={t('cart.emptyTitle')}
          message={t('cart.emptyMessage')}
          actionText={t('cart.emptyAction')}
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('cart.breadcrumb')}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '30px' }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', color: 'var(--dark-brown)', fontWeight: 800, margin: 0 }}>
            {t('cart.heading')}
          </h1>
          <button
            type="button"
            onClick={clearCart}
            disabled={cartLoading}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid #d4c5b5', color: '#776a5c', padding: '8px 14px', borderRadius: '8px', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}
          >
            <Trash2 size={15} /> {t('cart.clearCartBtn')}
          </button>
        </div>

        {cartError && (
          <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} /> {cartError}
            </span>
            <button onClick={clearCartError} style={{ background: 'none', border: 'none', color: '#9b1c1c', fontWeight: 700, cursor: 'pointer' }}>×</button>
          </div>
        )}

        <div className="cart-layout">
          {/* Cart Table */}
          <div className="cart-table-wrapper">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>{t('cart.colProduct')}</th>
                  <th>{t('cart.colPrice')}</th>
                  <th>{t('cart.colQuantity')}</th>
                  <th>{t('cart.colSubtotal')}</th>
                  <th>{t('cart.colAction')}</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map(item => (
                  <CartItem key={`${item.id}-${item.selectedWeight}`} item={item} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Order Summary Side Box */}
          <div className="order-summary-box">
            <h3 className="summary-title">{t('cart.orderSummary')}</h3>

            <div className="summary-row">
              <span>{t('cart.subtotalLabel')} ({cartItems.length} {t('cart.itemsLabel')}):</span>
              <span style={{ fontWeight: 700 }}>₹{subtotal}</span>
            </div>

            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: 'var(--pickle-green)' }}>
                <span>{t('cart.discountLabel')} ({coupon}):</span>
                <span style={{ fontWeight: 700 }}>-₹{discountAmount}</span>
              </div>
            )}

            <div className="summary-row">
              <span>{t('cart.shippingFee')}</span>
              <span>
                {shippingFee === 0 ? (
                  <span style={{ color: 'var(--pickle-green)', fontWeight: 700 }}>{t('common.free')}</span>
                ) : (
                  `₹${shippingFee}`
                )}
              </span>
            </div>

            {subtotal < 500 && shippingFee > 0 && (
              <p style={{ fontSize: '0.8rem', color: 'var(--chili-red)', background: 'rgba(184, 24, 32, 0.08)', padding: '8px 12px', borderRadius: '4px', margin: '10px 0' }}>
                {t('cart.freeShippingHintPrefix')}{500 - subtotal} {t('cart.freeShippingHintMiddle')} <strong>{t('cart.freeShippingHintBold')}</strong>!
              </p>
            )}

            {/* Coupon Input Form */}
            <form onSubmit={handleCouponSubmit} className="coupon-box">
              <input
                type="text"
                className="coupon-input"
                placeholder={t('cart.couponPlaceholder')}
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="submit" className="btn-apply-coupon">
                {t('cart.applyBtn')}
              </button>
            </form>

            {couponMessage && (
              <p style={{ fontSize: '0.84rem', color: couponMessage.success ? 'var(--pickle-green)' : 'var(--chili-red)', marginBottom: '15px' }}>
                {couponMessage.messageKey ? t(couponMessage.messageKey) : couponMessage.message}
              </p>
            )}

            <div className="summary-row total-row">
              <span>{t('cart.totalAmount')}</span>
              <span>₹{grandTotal}</span>
            </div>

            <button
              className="btn-primary-gradient"
              style={{ width: '100%', marginTop: '20px', padding: '14px', justifyContent: 'center' }}
              onClick={() => navigate('/checkout')}
            >
              {t('cart.proceedCheckout')} <ArrowRight size={18} />
            </button>

            <Link
              to="/shop"
              style={{ display: 'block', textAlign: 'center', marginTop: '15px', color: '#776a5c', fontSize: '0.9rem', fontWeight: 600 }}
            >
              {t('cart.continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
