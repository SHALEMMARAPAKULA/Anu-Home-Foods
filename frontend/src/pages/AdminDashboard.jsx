import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import Loading from '../components/Loading';

const AdminDashboard = () => {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [status, setStatus] = useState({ loading: true, authorized: false, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    const verifyBackendAccess = async () => {
      const res = await api.getAdminDashboard(token);
      if (cancelled) return;
      if (res && res.success) {
        setStatus({ loading: false, authorized: true, data: res, error: null });
      } else {
        setStatus({ loading: false, authorized: false, data: null, error: res?.message || t('admin.accessDeniedMessage') });
      }
    };
    verifyBackendAccess();
    return () => {
      cancelled = true;
    };
  }, [token, t]);

  if (status.loading) {
    return (
      <div className="container" style={{ padding: '60px 20px' }}>
        <Loading message={t('admin.verifyingAdmin')} />
      </div>
    );
  }

  if (!status.authorized) {
    return (
      <div className="container" style={{ padding: '80px 20px', maxWidth: '580px', textAlign: 'center' }}>
        <div style={{
          background: 'var(--white)',
          padding: '45px 30px',
          borderRadius: 'var(--border-radius-lg)',
          border: '2px solid var(--chili-red)',
          boxShadow: 'var(--shadow-md)'
        }}>
          <ShieldAlert size={56} color="var(--chili-red)" style={{ margin: '0 auto 16px auto' }} />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--dark-brown)', marginBottom: '10px' }}>
            {t('admin.accessDeniedTitle')}
          </h1>
          <p style={{ color: '#665a4e', marginBottom: '26px', lineHeight: '1.6' }}>
            {status.error}
          </p>
          <Link to="/" className="btn-primary-gradient" style={{ padding: '12px 28px', borderRadius: 'var(--border-radius-pill)' }}>
            {t('admin.returnHome')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '60px 20px', maxWidth: '900px' }}>
      <div style={{
        background: 'var(--white)',
        padding: '35px',
        borderRadius: 'var(--border-radius-lg)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <ShieldCheck size={30} color="var(--pickle-green)" />
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--dark-brown)', margin: 0 }}>
            {t('admin.shellTitle')}
          </h1>
        </div>
        <p style={{ color: '#665a4e', marginBottom: '20px' }}>
          {t('admin.shellSubtitle')}
        </p>
        <p style={{ fontSize: '0.92rem', color: 'var(--dark-brown)', marginBottom: '25px' }}>
          <strong>{t('admin.authorizedAs')}</strong> {status.data?.admin?.email} ({status.data?.admin?.role})
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'var(--cream)', padding: '18px', borderRadius: 'var(--border-radius-sm)' }}>
            <span style={{ fontSize: '0.85rem', color: '#665a4e', display: 'block' }}>{t('admin.statsProducts')}</span>
            <strong style={{ fontSize: '1.6rem', color: 'var(--chili-red)' }}>{status.data?.stats?.productsCount ?? 0}</strong>
          </div>
          <div style={{ background: 'var(--cream)', padding: '18px', borderRadius: 'var(--border-radius-sm)' }}>
            <span style={{ fontSize: '0.85rem', color: '#665a4e', display: 'block' }}>{t('admin.statsOrders')}</span>
            <strong style={{ fontSize: '1.6rem', color: 'var(--chili-red)' }}>{status.data?.stats?.ordersCount ?? 0}</strong>
          </div>
          <div style={{ background: 'var(--cream)', padding: '18px', borderRadius: 'var(--border-radius-sm)' }}>
            <span style={{ fontSize: '0.85rem', color: '#665a4e', display: 'block' }}>{t('admin.statsUsers')}</span>
            <strong style={{ fontSize: '1.6rem', color: 'var(--chili-red)' }}>{status.data?.stats?.usersCount ?? 0}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
