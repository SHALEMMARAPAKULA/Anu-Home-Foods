import React from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ADMIN_ROLES, hasAnyRole } from '../utils/roles';
import Loading from './Loading';

const AdminProtectedRoute = ({ children, allowedRoles = ADMIN_ROLES }) => {
  const { user, loading, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return <Loading message={t('common.verifyingSession')} />;
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const handleSwitchAdmin = async () => {
    await logout();
    navigate('/admin/login', { state: { from: location }, replace: true });
  };

  if (!hasAnyRole(user, allowedRoles)) {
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
            {t('admin.accessDeniedMessage')}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn-primary-gradient" style={{ padding: '12px 24px', borderRadius: 'var(--border-radius-pill)' }}>
              {t('admin.returnHome')}
            </Link>
            <button
              type="button"
              onClick={handleSwitchAdmin}
              className="btn-secondary-outline"
              style={{ padding: '12px 22px', borderRadius: 'var(--border-radius-pill)', borderColor: 'var(--chili-red)', color: 'var(--chili-red)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <LogIn size={16} /> {t('admin.switchAdminBtn')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminProtectedRoute;
