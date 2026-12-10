import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Package, AlertCircle, XCircle, Clock, CheckCircle2, Truck, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import { launchPayuForOrder } from '../utils/payuCheckout';

const STATUS_BADGE_COLORS = {
  PENDING_APPROVAL: { bg: '#fff7ed', color: '#9a3412', border: '#fed7aa' },
  ACCEPTED: { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  PREPARING: { bg: '#fefce8', color: '#854d0e', border: '#fef08a' },
  OUT_FOR_DELIVERY: { bg: '#f5f3ff', color: '#5b21b6', border: '#ddd6fe' },
  DELIVERED: { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
  CANCELLED: { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' }
};

const CANCELLABLE_STATUSES = ['PENDING_APPROVAL', 'ACCEPTED'];

const Orders = () => {
  const { token } = useAuth();
  const { t, language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [retryingId, setRetryingId] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await api.getOrders(token);
    if (res && res.success && Array.isArray(res.data)) {
      setOrders(res.data);
    } else {
      setError(res?.message || t('orders.loadError'));
    }
    setLoading(false);
  }, [token, t]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${t('orders.title')} | ${t('brand.name')}`;
    const payState = searchParams.get('payment');
    const payOrderId = searchParams.get('orderId');
    const payReason = searchParams.get('reason');
    if (payState === 'success' && payOrderId) {
      setPaymentMessage(`Payment verified via PayU for order ${payOrderId}!`);
      setSearchParams({}, { replace: true });
    } else if (payState === 'failed') {
      setError(`Payment was not completed${payOrderId ? ` for order ${payOrderId}` : ''}${payReason ? `: ${payReason}` : ''}. You can retry below.`);
      setSearchParams({}, { replace: true });
    }
    loadOrders();
  }, [language, loadOrders, t, searchParams, setSearchParams]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(t('orders.cancelConfirm'))) return;
    setCancellingId(orderId);
    setError(null);
    const res = await api.cancelOrder(orderId, token);
    setCancellingId(null);

    if (res && res.success && res.data) {
      setOrders(prev => prev.map(o => (o.order_id === orderId ? res.data : o)));
    } else {
      setError(res?.message || t('orders.cancelError'));
    }
  };

  const handleRetryPayment = async (order) => {
    if (retryingId) return;
    setRetryingId(order.order_id);
    setError(null);
    setPaymentMessage(null);

    const payRes = await launchPayuForOrder({
      orderId: order.order_id,
      token
    });

    if (payRes && payRes.redirecting) {
      return;
    }

    setRetryingId(null);
    await loadOrders();
    setError(payRes?.message || 'Online payment could not be initiated.');
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 80px 0' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <Link to="/profile">{t('nav.myAccount')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('orders.breadcrumb')}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '28px' }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.3rem', color: 'var(--dark-brown)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
            <Package size={28} color="var(--chili-red)" /> {t('orders.title')}
          </h1>
          <Link to="/shop" className="btn-secondary-outline" style={{ padding: '8px 16px', fontSize: '0.88rem' }}>
            {t('orders.shopMore')}
          </Link>
        </div>

        {error && (
          <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}
        {paymentMessage && (
          <div style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <CheckCircle2 size={18} /> {paymentMessage}
          </div>
        )}

        {orders.length === 0 ? (
          <EmptyState
            title={t('orders.emptyTitle')}
            message={t('orders.emptyMessage')}
            actionText={t('orders.emptyAction')}
            actionLink="/shop"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map(order => {
              const badge = STATUS_BADGE_COLORS[order.order_status] || STATUS_BADGE_COLORS.PENDING_APPROVAL;
              const canCancel = CANCELLABLE_STATUSES.includes(order.order_status);
              const canRetryPayment =
                order.payment_method === 'ONLINE' &&
                order.order_status !== 'CANCELLED' &&
                ['PENDING', 'CREATED', 'PROCESSING', 'FAILED'].includes(order.payment_status);

              return (
                <div
                  key={order.order_id}
                  style={{
                    background: 'var(--white)',
                    borderRadius: 'var(--border-radius)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-sm)',
                    padding: '22px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--dark-brown)' }}>
                        {t('checkout.orderIdLabel')} {order.order_id}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: '#776a5c', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} /> {new Date(order.created_at).toLocaleString()}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{
                        background: badge.bg,
                        color: badge.color,
                        border: `1px solid ${badge.border}`,
                        padding: '5px 12px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 700
                      }}>
                        {order.order_status}
                      </span>
                      <span style={{
                        background: '#f8f5f0',
                        color: '#55483c',
                        border: '1px solid #e5dccf',
                        padding: '5px 12px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 600
                      }}>
                        {order.payment_method} · {order.payment_status}
                      </span>
                    </div>
                  </div>

                  {/* Line Items (Frozen Price Snapshot) */}
                  <div style={{ margin: '16px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {(order.items || []).map((item, idx) => (
                      <div key={`${order.order_id}-item-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.94rem' }}>
                        <div>
                          <span style={{ fontWeight: 700, color: 'var(--dark-brown)' }}>{item.product_name}</span>{' '}
                          <span style={{ color: '#776a5c', fontSize: '0.85rem' }}>
                            ({item.weight}) × {item.quantity} @ ₹{item.unit_price}
                          </span>
                        </div>
                        <span style={{ fontWeight: 700, color: 'var(--dark-brown)' }}>₹{item.total_price}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ paddingTop: '14px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ fontSize: '0.85rem', color: '#665a4e' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Truck size={15} color="var(--pickle-green)" /> {order.delivery_address}
                        {order.delivery_zone ? ` (${order.delivery_zone})` : ''}
                      </div>
                      {order.estimated_delivery && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', color: 'var(--pickle-green)', fontWeight: 600 }}>
                          <CheckCircle2 size={14} /> {order.estimated_delivery}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.8rem', color: '#776a5c' }}>
                          {t('checkout.subtotal')} ₹{order.subtotal} · {t('checkout.shippingFee')} ₹{order.shipping_fee}
                          {order.discount_amount > 0 ? ` · ${t('checkout.discount')} -₹${order.discount_amount}` : ''}
                        </div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--chili-red)' }}>
                          {t('checkout.grandTotal')} ₹{order.total_amount}
                        </div>
                      </div>

                      {canRetryPayment && (
                        <button
                          type="button"
                          disabled={retryingId === order.order_id}
                          onClick={() => handleRetryPayment(order)}
                          className="btn-primary-gradient"
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <CreditCard size={15} />
                          {retryingId === order.order_id
                            ? t('orders.verifyingPayment')
                            : (order.payment_status === 'FAILED' ? t('orders.retryPayment') : t('orders.payNow'))}
                        </button>
                      )}

                      {canCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === order.order_id}
                          onClick={() => handleCancelOrder(order.order_id)}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid #f8b4b4',
                            background: '#fef2f2',
                            color: '#991b1b',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <XCircle size={15} />
                          {cancellingId === order.order_id ? t('orders.cancelling') : t('orders.cancelBtn')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
