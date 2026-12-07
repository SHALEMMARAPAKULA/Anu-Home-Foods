import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { isAdminUser } from '../utils/roles';
import '../styles/auth.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, login, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError(t('auth.loginErrorEmpty'));
      return;
    }

    setIsSubmitting(true);
    const res = await login({ email: trimmedEmail, password });

    if (res.success && isAdminUser(res.user)) {
      setIsSubmitting(false);
      navigate('/admin/dashboard', { replace: true });
      return;
    }

    if (res.success && !isAdminUser(res.user)) {
      // Do not keep a non-admin customer signed into the admin login flow
      await logout();
      setIsSubmitting(false);
      setError(t('admin.notAdminError'));
      return;
    }

    setIsSubmitting(false);
    setError(res.message || t('auth.loginErrorFailed'));
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="ahf-badge">AHF</div>
          <span className="brand-name" style={{ fontSize: '1.4rem' }}>{t('brand.name')}</span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(184, 24, 32, 0.08)', color: 'var(--chili-red)', padding: '5px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '12px' }}>
          <ShieldCheck size={15} /> RBAC ADMIN ACCESS
        </div>

        <h1 className="auth-title">{t('admin.loginTitle')}</h1>
        <p className="auth-subtitle">{t('admin.loginSubtitle')}</p>

        {user && isAdminUser(user) && (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#166534',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '0.84rem',
            marginBottom: '16px',
            textAlign: 'left'
          }}>
            <div>
              {t('admin.activeAdminNotice')} <strong>{user.email}</strong>.
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="admin-btn-sm admin-btn-success"
                onClick={() => navigate('/admin/dashboard')}
              >
                {t('admin.continueDashboard')}
              </button>
              <button
                type="button"
                className="admin-btn-sm admin-btn-danger"
                onClick={logout}
              >
                {t('profile.logout')}
              </button>
            </div>
          </div>
        )}

        {user && !isAdminUser(user) && (
          <div style={{
            background: 'rgba(217, 119, 6, 0.1)',
            color: '#92400e',
            padding: '10px 12px',
            borderRadius: '6px',
            fontSize: '0.84rem',
            marginBottom: '16px',
            textAlign: 'left'
          }}>
            {t('admin.customerNoticePrefix')} <strong>{user.email}</strong>. {t('admin.customerNoticeSuffix')}
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(184, 24, 32, 0.1)',
            color: 'var(--chili-red)',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '0.88rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textAlign: 'left'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.emailLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="admin@anuhomefoods.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.passwordLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-gradient"
            style={{ width: '100%', padding: '12px', justifyContent: 'center', marginTop: '10px' }}
          >
            {isSubmitting ? t('auth.signingIn') : t('admin.signInBtn')}
            {!isSubmitting && <ArrowRight size={18} style={{ marginLeft: '8px' }} />}
          </button>
        </form>

        <div className="auth-footer-link" style={{ marginTop: '25px' }}>
          <Link to="/">{t('admin.backToStore')}</Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
