import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Clock, ShieldCheck, ShoppingBag, LogOut, CheckCircle, AlertCircle, UserX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { isAdminUser } from '../utils/roles';
import '../styles/auth.css';

const Profile = () => {
  const { user, logout, updateProfile, toggleAccountStatus } = useAuth();
  const { clearCart } = useCart();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || user?.full_name || '',
    phone: user?.phone || ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.full_name || '',
        phone: user.phone || ''
      });
    }
  }, [user]);

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  if (!user) return null;

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setIsUpdating(true);

    const res = await updateProfile({ name: formData.name, phone: formData.phone });
    setIsUpdating(false);

    if (res.success) {
      setMessage(t('profile.updateSuccess'));
    } else {
      setError(res.message || t('profile.updateError'));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDeactivateAccount = async () => {
    if (!window.confirm(t('profile.deactivateConfirm'))) return;
    setError(null);
    setMessage(null);
    setIsDeactivating(true);
    const res = await toggleAccountStatus(false);
    setIsDeactivating(false);

    if (res.success) {
      clearCart();
      navigate('/login');
    } else {
      setError(res.message || t('profile.deactivateError'));
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return t('common.notAvailable');
    try {
      return new Date(dateStr).toLocaleString(language === 'TE' ? 'te-IN' : 'en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="container" style={{ padding: '60px 20px', maxWidth: '900px' }}>
      {/* Profile Header Box */}
      <div style={{
        background: 'var(--white)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '30px',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid rgba(0,0,0,0.06)',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--chili-red), var(--mustard-gold))',
              color: '#fff',
              fontSize: '2rem',
              fontWeight: '800',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(184,24,32,0.3)'
            }}>
              {(user.name || user.full_name || 'U').charAt(0).toUpperCase()}
            </div>

            <div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--dark-brown)', margin: 0 }}>
                {user.name || user.full_name}
              </h1>
              <p style={{ color: '#776a5c', margin: '4px 0 0 0', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={15} color="var(--chili-red)" /> {user.email}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              background: 'rgba(46, 125, 50, 0.1)',
              color: 'var(--pickle-green)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--pickle-green)' }} />
              {t('profile.accountActive')}
            </span>

            <span style={{
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              background: 'rgba(217, 119, 6, 0.1)',
              color: '#d97706',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <ShieldCheck size={14} />
              {user.role}
            </span>
          </div>
        </div>

        {/* Metadata Details Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
          marginTop: '25px',
          paddingTop: '20px',
          borderTop: '1px dashed #eee'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={18} color="var(--mustard-gold)" />
            <div>
              <span style={{ fontSize: '0.78rem', color: '#888', display: 'block' }}>{t('profile.lastLogin')}</span>
              <strong style={{ fontSize: '0.88rem', color: 'var(--dark-brown)' }}>{formatDate(user.last_login_at)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={18} color="var(--mustard-gold)" />
            <div>
              <span style={{ fontSize: '0.78rem', color: '#888', display: 'block' }}>{t('profile.memberSince')}</span>
              <strong style={{ fontSize: '0.88rem', color: 'var(--dark-brown)' }}>{formatDate(user.created_at)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Phone size={18} color="var(--mustard-gold)" />
            <div>
              <span style={{ fontSize: '0.78rem', color: '#888', display: 'block' }}>{t('profile.phoneContact')}</span>
              <strong style={{ fontSize: '0.88rem', color: 'var(--dark-brown)' }}>{user.phone || t('common.notProvided')}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form Card */}
      <div style={{
        background: 'var(--white)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '30px',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid rgba(0,0,0,0.06)'
      }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--dark-brown)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <User color="var(--chili-red)" size={22} /> {t('profile.sectionTitle')}
        </h2>

        {message && (
          <div style={{ background: 'rgba(46, 125, 50, 0.1)', color: 'var(--pickle-green)', padding: '12px 16px', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle size={18} /> {message}
          </div>
        )}

        {error && (
          <div style={{ background: 'rgba(184, 24, 32, 0.1)', color: 'var(--chili-red)', padding: '12px 16px', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSaveProfile}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">{t('profile.fullName')}</label>
              <div style={{ position: 'relative' }}>
                <User size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  name="name"
                  required
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">{t('profile.phoneNumber')}</label>
              <div style={{ position: 'relative' }}>
                <Phone size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  placeholder="e.g. 9876543210"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('profile.emailReadOnly')}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                readOnly
                disabled
                className="form-input"
                style={{ paddingLeft: '40px', background: '#f5f5f5', cursor: 'not-allowed' }}
                value={user.email}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '30px', flexWrap: 'wrap', gap: '15px' }}>
            <button
              type="submit"
              disabled={isUpdating}
              className="btn-primary-gradient"
              style={{ padding: '12px 28px' }}
            >
              {isUpdating ? t('profile.saving') : t('profile.saveChanges')}
            </button>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleDeactivateAccount}
                disabled={isDeactivating}
                style={{
                  padding: '12px 20px',
                  borderRadius: 'var(--border-radius-pill)',
                  border: '1px solid #d1d5db',
                  background: '#f9fafb',
                  color: '#6b7280',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <UserX size={16} /> {isDeactivating ? t('profile.deactivating') : t('profile.deactivateBtn')}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: '12px 24px',
                  borderRadius: 'var(--border-radius-pill)',
                  border: '1px solid var(--chili-red)',
                  background: 'rgba(184, 24, 32, 0.05)',
                  color: 'var(--chili-red)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <LogOut size={16} /> {t('profile.logout')}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Quick Action Navigation Shortcuts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '30px' }}>
        <Link to="/shop" style={{
          background: 'var(--white)',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          textDecoration: 'none',
          color: 'var(--dark-brown)',
          fontWeight: 700
        }}>
          <ShoppingBag color="var(--chili-red)" size={22} /> {t('profile.quickShop')}
        </Link>

        <Link to="/cart" style={{
          background: 'var(--white)',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          textDecoration: 'none',
          color: 'var(--dark-brown)',
          fontWeight: 700
        }}>
          <ShoppingBag color="var(--mustard-gold)" size={22} /> {t('profile.quickCart')}
        </Link>

        <Link to="/checkout" style={{
          background: 'var(--white)',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          textDecoration: 'none',
          color: 'var(--dark-brown)',
          fontWeight: 700
        }}>
          <ShieldCheck color="var(--pickle-green)" size={22} /> {t('profile.quickCheckout')}
        </Link>

        <Link to="/orders" style={{
          background: 'var(--white)',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          textDecoration: 'none',
          color: 'var(--dark-brown)',
          fontWeight: 700
        }}>
          <ShoppingBag color="var(--chili-red)" size={22} /> {t('profile.quickOrders')}
        </Link>

        {isAdminUser(user) && (
          <Link to="/admin/dashboard" style={{
            background: 'var(--white)',
            padding: '20px',
            borderRadius: '10px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
            color: 'var(--chili-red)',
            fontWeight: 700,
            border: '1px solid rgba(184, 24, 32, 0.2)'
          }}>
            <ShieldCheck color="var(--chili-red)" size={22} /> {t('admin.shellTitle')} →
          </Link>
        )}
      </div>
    </div>
  );
};

export default Profile;
