import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Send, CheckCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const { t, language } = useLanguage();

  useEffect(() => {
    document.title = t('contact.pageTitle');
  }, [language, t]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ padding: '50px 0 80px 0', background: 'var(--cream)' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('nav.contact')}</span>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.8rem', color: 'var(--dark-brown)', fontWeight: 800 }}>
            {t('contact.title')}
          </h1>
          <p style={{ color: '#665a4e', fontSize: '1.1rem', marginTop: '8px' }}>
            {t('contact.subtitle')}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '40px', background: 'var(--white)', padding: '40px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
          {/* Left Info Column */}
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--dark-brown)', marginBottom: '20px' }}>
              {t('contact.infoTitle')}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div style={{ display: 'flex', gap: '14px' }}>
                <MapPin size={22} color="var(--chili-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.98rem' }}>{t('contact.locationTitle')}</h4>
                  <p style={{ color: '#665a4e', fontSize: '0.9rem' }}>{t('contact.locationValue')}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <Phone size={22} color="var(--chili-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.98rem' }}>{t('contact.phoneTitle')}</h4>
                  <p style={{ color: '#665a4e', fontSize: '0.9rem' }}>{t('contact.phoneValue')}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <Mail size={22} color="var(--chili-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '0.98rem' }}>{t('contact.emailTitle')}</h4>
                  <p style={{ color: '#665a4e', fontSize: '0.9rem' }}>support@anuhomefoods.com</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '35px', padding: '16px', background: 'var(--cream)', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontWeight: 700, color: 'var(--dark-brown)', marginBottom: '6px' }}>{t('contact.bulkTitle')}</h4>
              <p style={{ fontSize: '0.85rem', color: '#665a4e' }}>{t('contact.bulkDesc')}</p>
            </div>
          </div>

          {/* Right Form Column */}
          <div>
            {!submitted ? (
              <form onSubmit={handleSubmit}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--dark-brown)', marginBottom: '20px' }}>
                  {t('contact.formTitle')}
                </h3>

                <div className="form-group">
                  <label className="form-label">{t('contact.yourName')}</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder={t('auth.fullNamePlaceholder')}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('contact.yourEmail')}</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    placeholder="shalem@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('contact.phoneNumber')}</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="7816041108"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('contact.yourMessage')}</label>
                  <textarea
                    rows="4"
                    required
                    className="form-input"
                    placeholder={t('contact.messagePlaceholder')}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn-primary-gradient" style={{ width: '100%', padding: '12px', justifyContent: 'center' }}>
                  <Send size={16} /> {t('contact.sendBtn')}
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <CheckCircle size={54} color="var(--pickle-green)" style={{ margin: '0 auto 15px auto' }} />
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', marginBottom: '10px' }}>
                  {t('contact.sentTitle')}
                </h3>
                <p style={{ color: '#665a4e', fontSize: '0.95rem' }}>
                  {t('contact.sentDesc')}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn-secondary-outline"
                  style={{ marginTop: '20px', color: 'var(--chili-red)', borderColor: 'var(--chili-red)' }}
                >
                  {t('contact.sendAnother')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
