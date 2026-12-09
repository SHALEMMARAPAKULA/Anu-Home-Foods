import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, CreditCard, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Loading from '../components/Loading';
import api from '../services/api';
import { launchRazorpayForOrder } from '../utils/razorpayCheckout';
import '../styles/checkout.css';

const createCheckoutIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const Checkout = () => {
  const { cartItems, cartLoading, coupon, subtotal, discountAmount, refreshCart } = useCart();
  const { user, token } = useAuth();
  const { t, getLocalizedProduct } = useLanguage();

  const idempotencyKeyRef = useRef(createCheckoutIdempotencyKey());
  const [deliveryZone, setDeliveryZone] = useState(null);
  const [deliveryError, setDeliveryError] = useState(null);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [activeZones, setActiveZones] = useState([]);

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
  const [pendingOnlineOrder, setPendingOnlineOrder] = useState(null);
  const [paymentStage, setPaymentStage] = useState('');
  const [orderError, setOrderError] = useState(null);

  // Compute preview shipping & total matching server formula (backend computes authoritative values)
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const threshold = Number(deliveryZone?.bulk_free_delivery_threshold ?? 500);
  const baseZoneFee = Number(deliveryZone?.delivery_fee ?? 50);
  const qualifiesBulkFree = subtotal === 0 || (deliveryZone ? subtotal >= threshold : subtotal >= 500);
  const computedShippingFee = coupon === 'FREESHIP' || qualifiesBulkFree ? 0 : baseZoneFee;
  const computedGrandTotal = Math.max(0, afterDiscount + computedShippingFee);

  useEffect(() => {
    let cancelled = false;
    api.getActiveDeliveryZones().then(res => {
      if (!cancelled && res?.success && Array.isArray(res.data)) {
        setActiveZones(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Check delivery eligibility whenever a 6-digit pincode is entered
  useEffect(() => {
    const pin = String(formData.pincode || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      setDeliveryZone(null);
      setDeliveryError(null);
      setCheckingDelivery(false);
      return;
    }

    let cancelled = false;
    const checkZone = async () => {
      setCheckingDelivery(true);
      const res = await api.checkDeliveryEligibility(pin, token);
      if (cancelled) return;
      setCheckingDelivery(false);
      if (res && res.success && res.data) {
        setDeliveryZone(res.data);
        setDeliveryError(null);
      } else {
        setDeliveryZone(null);
        setDeliveryError(res?.message || 'Delivery is currently unavailable for this pincode.');
      }
    };
    checkZone();
    return () => {
      cancelled = true;
    };
  }, [formData.pincode, token]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const startOnlinePayment = async (orderObj) => {
    setIsSubmitting(true);
    setOrderError(null);
    const payRes = await launchRazorpayForOrder({
      orderId: orderObj.order_id,
      prefill: {
        name: formData.fullName || orderObj.customer_name,
        email: formData.email || orderObj.customer_email,
        phone: formData.phone || orderObj.customer_phone
      },
      token,
      onStatusChange: ({ stage }) => setPaymentStage(stage)
    });
    setPaymentStage('');
    setIsSubmitting(false);

    if (payRes && payRes.success) {
      setPendingOnlineOrder(null);
      setOrderSuccess({
        success: true,
        orderId: orderObj.order_id,
        data: payRes.order || orderObj
      });
    } else {
      setPendingOnlineOrder(orderObj);
      setOrderError(payRes?.message || t('checkout.paymentFailedNotice'));
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setOrderError(null);

    const isOnline = formData.paymentMethod === 'online';
    const orderPayload = {
      customer: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode
      },
      paymentMethod: isOnline ? 'ONLINE' : 'COD',
      couponCode: coupon || undefined,
      idempotencyKey: idempotencyKeyRef.current
    };

    const res = await api.placeOrder(orderPayload, token, idempotencyKeyRef.current);
    if (res && res.success && res.data) {
      idempotencyKeyRef.current = createCheckoutIdempotencyKey();
      await refreshCart();

      if (isOnline) {
        await startOnlinePayment(res.data);
        return;
      }

      setOrderSuccess(res);
    } else {
      setOrderError(res?.message || t('checkout.orderError'));
    }
    setIsSubmitting(false);
  };

  if (pendingOnlineOrder && !orderSuccess) {
    return (
      <div className="container" style={{ padding: '80px 20px', maxWidth: '640px', textAlign: 'center' }}>
        <div style={{ background: 'var(--white)', padding: '44px 30px', borderRadius: 'var(--border-radius-lg)', border: '2px solid #f59e0b', boxShadow: 'var(--shadow-md)' }}>
          <CreditCard size={56} color="#d97706" style={{ margin: '0 auto 16px auto' }} />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--dark-brown)', marginBottom: '10px' }}>
            Complete Online Payment
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--dark-brown)', fontWeight: 700, marginBottom: '10px' }}>
            {t('checkout.orderIdLabel')} {pendingOnlineOrder.order_id} · ₹{pendingOnlineOrder.total_amount}
          </p>
          <p style={{ color: '#665a4e', marginBottom: '18px', lineHeight: '1.6' }}>
            {t('checkout.paymentFailedNotice')}
          </p>
          {orderError && (
            <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '10px 14px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.88rem', fontWeight: 600 }}>
              {orderError}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => startOnlinePayment(pendingOnlineOrder)}
              className="btn-primary-gradient"
              style={{ padding: '14px 28px', borderRadius: 'var(--border-radius-pill)' }}
            >
              {isSubmitting ? t('orders.verifyingPayment') : t('checkout.retryPayment')}
            </button>
            <Link to="/orders" className="btn-secondary-outline" style={{ padding: '14px 26px', borderRadius: 'var(--border-radius-pill)' }}>
              {t('checkout.viewOrders')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (orderSuccess) {
    const placedOrder = orderSuccess.data;
    return (
      <div className="container" style={{ padding: '80px 20px', maxWidth: '640px', textAlign: 'center' }}>
        <div style={{ background: 'var(--white)', padding: '50px 30px', borderRadius: 'var(--border-radius-lg)', border: '2px solid var(--pickle-green)', boxShadow: 'var(--shadow-md)' }}>
          <CheckCircle2 size={64} color="var(--pickle-green)" style={{ margin: '0 auto 20px auto' }} />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.4rem', color: 'var(--dark-brown)', marginBottom: '10px' }}>
            {t('checkout.successTitle')}
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--pickle-green)', fontWeight: 700, marginBottom: '10px' }}>
            {t('checkout.orderIdLabel')} {orderSuccess.orderId}
          </p>
          {placedOrder && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '18px', fontSize: '0.88rem' }}>
              <span style={{ background: '#f5efe6', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, color: 'var(--dark-brown)' }}>
                {t('orders.statusLabel')}: {placedOrder.order_status}
              </span>
              <span style={{ background: '#f5efe6', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, color: 'var(--dark-brown)' }}>
                {t('orders.paymentLabel')}: {placedOrder.payment_method} ({placedOrder.payment_status})
              </span>
              <span style={{ background: '#eef7ed', padding: '5px 12px', borderRadius: '999px', fontWeight: 700, color: 'var(--pickle-green)' }}>
                {t('checkout.grandTotal')} ₹{placedOrder.total_amount}
              </span>
            </div>
          )}
          <p style={{ color: '#665a4e', marginBottom: '30px', lineHeight: '1.7' }}>
            {t('checkout.successMessage')}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn-primary-gradient" style={{ padding: '14px 30px', borderRadius: 'var(--border-radius-pill)' }}>
              {t('checkout.viewOrders')}
            </Link>
            <Link to="/" className="btn-secondary-outline" style={{ padding: '14px 28px', borderRadius: 'var(--border-radius-pill)' }}>
              {t('checkout.returnHome')}
            </Link>
          </div>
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
              {checkingDelivery && (
                <p style={{ fontSize: '0.82rem', color: '#776a5c', marginTop: '6px' }}>
                  Checking delivery zone...
                </p>
              )}
              {deliveryZone && !checkingDelivery && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '10px 12px', borderRadius: '8px', fontSize: '0.84rem', marginTop: '8px', fontWeight: 600 }}>
                  <div>✓ Deliverable to {deliveryZone.zone_name} ({deliveryZone.pincode})</div>
                  <div style={{ marginTop: '3px', fontWeight: 500 }}>
                    Estimated delivery: Within {deliveryZone.estimated_hours} hours · Delivery fee:{' '}
                    <strong>
                      {computedShippingFee === 0
                        ? `${t('common.free')} ${subtotal >= deliveryZone.bulk_free_delivery_threshold && deliveryZone.delivery_fee > 0 ? `(Bulk order ≥ ₹${deliveryZone.bulk_free_delivery_threshold})` : ''}`
                        : `₹${deliveryZone.delivery_fee} (Free on orders ₹${deliveryZone.bulk_free_delivery_threshold}+)`}
                    </strong>
                  </div>
                </div>
              )}
              {deliveryError && !checkingDelivery && (
                <div role="alert" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '10px 12px', borderRadius: '8px', fontSize: '0.84rem', marginTop: '8px', fontWeight: 600 }}>
                  <div>{deliveryError}</div>
                  {activeZones.length > 0 && (
                    <div style={{ marginTop: '4px', fontSize: '0.78rem', fontWeight: 500, color: '#7f1d1d' }}>
                      Active local pincodes: {activeZones.map(z => `${z.pincode} (${z.zone_name})`).join(', ')}
                    </div>
                  )}
                </div>
              )}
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
                  {formData.paymentMethod === 'online' && (
                    <p style={{ fontSize: '0.75rem', color: '#92400e', marginTop: '4px', fontWeight: 600 }}>
                      Test mode active: In Razorpay popup use <strong>Netbanking</strong> or <strong>Cards</strong> (<code>4111 1111 1111 1111</code>) to test Success/Failure (UPI QR scan works only in Live mode).
                    </p>
                  )}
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
              <span>{computedShippingFee === 0 ? t('common.free') : `₹${computedShippingFee}`}</span>
            </div>

            <div className="summary-row total-row">
              <span>{t('checkout.grandTotal')}</span>
              <span>₹{computedGrandTotal}</span>
            </div>

            {orderError && (
              <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '10px 14px', borderRadius: '8px', marginTop: '16px', fontSize: '0.88rem', fontWeight: 600 }}>
                {orderError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || checkingDelivery || Boolean(deliveryError)}
              className="btn-primary-gradient"
              style={{ width: '100%', marginTop: '24px', padding: '14px', justifyContent: 'center', opacity: (isSubmitting || checkingDelivery || Boolean(deliveryError)) ? 0.7 : 1 }}
            >
              {isSubmitting
                ? (paymentStage === 'VERIFYING_PAYMENT' ? t('orders.verifyingPayment') : t('checkout.placingOrder'))
                : t('checkout.confirmOrder')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
