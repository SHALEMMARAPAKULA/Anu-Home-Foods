import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, Mail, Phone, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import '../styles/auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/profile';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, from, navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError(t('auth.errNameRequired'));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError(t('auth.errEmailInvalid'));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.errPasswordMismatch'));
      return;
    }

    if (formData.password.length < 6) {
      setError(t('auth.errPasswordLength'));
      return;
    }

    setIsSubmitting(true);
    const res = await register({
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password
    });
    setIsSubmitting(false);

    if (res.success) {
      navigate(from, { replace: true });
    } else {
      setError(res.message || t('auth.errRegisterFailed'));
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="ahf-badge">AHF</div>
          <span className="brand-name" style={{ fontSize: '1.4rem' }}>{t('brand.name')}</span>
        </div>

        <h1 className="auth-title">{t('auth.registerTitle')}</h1>
        <p className="auth-subtitle">{t('auth.registerSubtitle')}</p>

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
            <label className="form-label">{t('auth.fullNameLabel')}</label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                name="fullName"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder={t('auth.fullNamePlaceholder')}
                value={formData.fullName}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.emailLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                name="email"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="shalem@example.com"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.phoneLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="tel"
                name="phone"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="7816041108"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.passwordMinLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                name="password"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">{t('auth.confirmPasswordLabel')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#888" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                name="confirmPassword"
                required
                className="form-input"
                style={{ paddingLeft: '40px' }}
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-gradient"
            style={{ width: '100%', padding: '12px', justifyContent: 'center', marginTop: '10px' }}
          >
            {isSubmitting ? t('auth.creatingAccount') : t('auth.createAccountBtn')}
            {!isSubmitting && <ArrowRight size={18} style={{ marginLeft: '8px' }} />}
          </button>
        </form>

        <div className="auth-footer-link" style={{ marginTop: '25px' }}>
          {t('auth.haveAccount')} <Link to="/login" state={{ from: location.state?.from }}>{t('auth.signInLink')}</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
