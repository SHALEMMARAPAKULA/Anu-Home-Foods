import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Loading from '../components/Loading';
import api from '../services/api';
import '../styles/checkout.css';

const Checkout = () => {
  const { cartItems, cartLoading, coupon, subtotal, discountAmount, shippingFee, grandTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { t, getLocalizedProduct } = useLanguage();

  const [formData, setFormData] = useState({
    fullName: user?.name || user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: 'Andhra Pradesh',
    pincode: '',
    paymentMethod: 'cod'
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || user.name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [orderError, setOrderError] = useState(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setOrderError(null);

    const orderPayload = {
      customer: formData,
      items: cartItems.map(item => ({
        productId: item.productId || item.id,
        variantId: item.variantId || null,
        selectedWeight: item.selectedWeight,
        quantity: item.quantity
      })),
      couponCode: coupon
    };

    const res = await api.placeOrder(orderPayload);
    if (res && res.success) {
      setOrderSuccess(res);
      await clearCart();
    } else {
      setOrderError(res?.message || t('checkout.orderError'));
    }
    setIsSubmitting(false);
  };

  if (orderSuccess) {
    return (
      <div className="container" style={{ padding: '80px 20px', maxWidth: '600px', textAlign: 'center' }}>
        <div style={{ background: 'var(--white)', padding: '50px 30px', borderRadius: 'var(--border-radius-lg)', border: '2px solid var(--pickle-green)', boxShadow: 'var(--shadow-md)' }}>
          <CheckCircle2 size={64} color="var(--pickle-green)" style={{ margin: '0 auto 20px auto' }} />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.4rem', color: 'var(--dark-brown)', marginBottom: '10px' }}>
            {t('checkout.successTitle')}
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--pickle-green)', fontWeight: 700, marginBottom: '20px' }}>
            {t('checkout.orderIdLabel')} {orderSuccess.orderId}
          </p>
          <p style={{ color: '#665a4e', marginBottom: '30px', lineHeight: '1.7' }}>
            {t('checkout.successMessage')}
          </p>
          <Link to="/" className="btn-primary-gradient" style={{ padding: '14px 34px', borderRadius: 'var(--border-radius-pill)' }}>
            {t('checkout.returnHome')}
          </Link>
        </div>
      </div>
    );
  }

  if (cartLoading && (!cartItems || cartItems.length === 0)) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
        <h2>{t('checkout.emptyTitle')}</h2>
        <Link to="/shop" className="btn-primary-gradient" style={{ display: 'inline-block', marginTop: '20px', padding: '12px 28px' }}>
          {t('checkout.exploreShop')}
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <Link to="/cart">{t('checkout.breadcrumbCart')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('checkout.breadcrumbCheckout')}</span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', color: 'var(--dark-brown)', marginBottom: '30px', fontWeight: 800 }}>
          {t('checkout.heading')}
        </h1>

        <form onSubmit={handlePlaceOrder} className="checkout-grid">
          {/* Left Column: Form Details */}
          <div className="checkout-form-box">
            {/* Customer Info Section */}
            <h3 className="form-section-title">
              <ShieldCheck color="var(--chili-red)" size={20} /> {t('checkout.sec1Title')}
            </h3>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">{t('checkout.fullName')}</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder={t('checkout.fullNamePlaceholder')}
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('checkout.phone')}</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder={t('checkout.phonePlaceholder')}
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('checkout.email')}</label>
              <input
                type="email"
                name="email"
                required
                placeholder={t('checkout.emailPlaceholder')}
                value={formData.email}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>

            {/* Shipping Address Section */}
            <h3 className="form-section-title" style={{ marginTop: '35px' }}>
              <Truck color="var(--chili-red)" size={20} /> {t('checkout.sec2Title')}
            </h3>

            <div className="form-group">
              <label className="form-label">{t('checkout.streetAddress')}</label>
              <textarea
                name="address"
                required
                rows="3"
                placeholder={t('checkout.streetPlaceholder')}
                value={formData.address}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">{t('checkout.city')}</label>
                <input
                  type="text"
                  name="city"
                  required
                  placeholder={t('checkout.cityPlaceholder')}
                  value={formData.city}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('checkout.state')}</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('checkout.pincode')}</label>
              <input
                type="text"
                name="pincode"
                required
                placeholder={t('checkout.pincodePlaceholder')}
                value={formData.pincode}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>

            {/* Payment Method Section */}
            <h3 className="form-section-title" style={{ marginTop: '35px' }}>
              <CreditCard color="var(--chili-red)" size={20} /> {t('checkout.sec3Title')}
            </h3>

            <div className="payment-methods">
              <div
                className={`payment-card ${formData.paymentMethod === 'cod' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'cod' })}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={handleInputChange}
                />
                <div>
                  <span className="payment-card-title">{t('checkout.codTitle')}</span>
                  <p style={{ fontSize: '0.82rem', color: '#776a5c' }}>{t('checkout.codDesc')}</p>
                </div>
              </div>

              <div
                className={`payment-card ${formData.paymentMethod === 'online' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, paymentMethod: 'online' })}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={formData.paymentMethod === 'online'}
                  onChange={handleInputChange}
                />
                <div>
                  <span className="payment-card-title">{t('checkout.onlineTitle')}</span>
                  <p style={{ fontSize: '0.82rem', color: '#776a5c' }}>{t('checkout.onlineDesc')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="order-summary-box">
            <h3 className="summary-title">{t('checkout.orderItems')} ({cartItems.length})</h3>

            <div style={{ maxHeight: '240px', overflowY: 'auto', marginBottom: '20px', paddingRight: '6px' }}>
              {cartItems.map(item => {
                const localizedItem = getLocalizedProduct(item);
                return (
                  <div key={`${item.id}-${item.selectedWeight}`} style={{ display: 'flex', gap: '12px', marginBottom: '14px', alignItems: 'center' }}>
                    <img src={localizedItem.image} alt={localizedItem.name} style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                      <h5 style={{ fontSize: '0.9rem', color: 'var(--dark-brown)' }}>{localizedItem.name}</h5>
                      <span style={{ fontSize: '0.78rem', color: '#888' }}>{item.selectedWeight} x {item.quantity}</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>₹{item.unitPrice * item.quantity}</span>
                  </div>
                );
              })}
            </div>

            <div className="summary-row">
              <span>{t('checkout.subtotal')}</span>
              <span>₹{subtotal}</span>
            </div>

            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: 'var(--pickle-green)' }}>
                <span>{t('checkout.discount')}</span>
                <span>-₹{discountAmount}</span>
              </div>
            )}

            <div className="summary-row">
              <span>{t('checkout.shippingFee')}</span>
              <span>{shippingFee === 0 ? t('common.free') : `₹${shippingFee}`}</span>
            </div>

            <div className="summary-row total-row">
              <span>{t('checkout.grandTotal')}</span>
              <span>₹{grandTotal}</span>
            </div>

            {orderError && (
              <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '10px 14px', borderRadius: '8px', marginTop: '16px', fontSize: '0.88rem', fontWeight: 600 }}>
                {orderError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary-gradient"
              style={{ width: '100%', marginTop: '24px', padding: '14px', justifyContent: 'center' }}
            >
              {isSubmitting ? t('checkout.placingOrder') : t('checkout.confirmOrder')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
