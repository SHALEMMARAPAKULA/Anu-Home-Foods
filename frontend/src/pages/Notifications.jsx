import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, Package, AlertCircle } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useLanguage } from '../context/LanguageContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const Notifications = () => {
  const { notifications, unreadCount, loading, error, markAsRead, markAllAsRead } = useNotifications();
  const { t, language } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${t('notifications.title')} | ${t('brand.name')}`;
  }, [language, t]);

  if (loading && notifications.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 80px 0' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('notifications.title')}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '26px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', color: 'var(--dark-brown)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <Bell size={26} color="var(--chili-red)" /> {t('notifications.title')}
            </h1>
            <p style={{ color: '#776a5c', marginTop: '4px', fontSize: '0.92rem' }}>
              {unreadCount} {t('notifications.unreadLabel')}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="btn-secondary-outline"
              style={{ padding: '9px 16px', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <CheckCheck size={16} /> {t('notifications.markAllRead')}
            </button>
          )}
        </div>

        {error && (
          <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {notifications.length === 0 ? (
          <EmptyState
            title={t('notifications.emptyTitle')}
            message={t('notifications.emptyMessage')}
            actionText={t('orders.emptyAction')}
            actionLink="/shop"
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map(item => (
              <div
                key={item.id}
                style={{
                  background: item.is_read ? 'var(--white)' : '#fff9ee',
                  border: item.is_read ? '1px solid var(--border-color)' : '1px solid var(--mustard-gold)',
                  borderRadius: 'var(--border-radius)',
                  padding: '18px 20px',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px'
                }}
              >
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    {!item.is_read && (
                      <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: 'var(--chili-red)', display: 'inline-block' }} />
                    )}
                    <strong style={{ fontSize: '1rem', color: 'var(--dark-brown)' }}>{item.title}</strong>
                  </div>
                  <p style={{ margin: '4px 0 8px 0', color: '#55483c', fontSize: '0.94rem' }}>{item.message}</p>
                  <div style={{ fontSize: '0.78rem', color: '#8a7c6d' }}>
                    {new Date(item.created_at).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {item.order_id && (
                    <Link
                      to="/orders"
                      style={{
                        padding: '7px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        color: 'var(--dark-brown)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <Package size={14} /> {t('checkout.viewOrders')}
                    </Link>
                  )}

                  {!item.is_read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(item.id)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '8px',
                        border: '1px solid #bbf7d0',
                        background: '#f0fdf4',
                        color: '#166534',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <Check size={14} /> {t('notifications.markRead')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
