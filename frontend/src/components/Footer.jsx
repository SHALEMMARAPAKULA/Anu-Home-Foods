import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Facebook, Youtube } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/footer.css';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand Info */}
          <div className="footer-brand">
            <h3 className="footer-logo">{t('brand.name')}</h3>
            <p className="footer-tagline">{t('brand.tagline')}</p>
            <p className="footer-about-text">
              {t('brand.footerAbout')}
            </p>
            <div className="footer-socials">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icon-btn" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-icon-btn" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="social-icon-btn" aria-label="YouTube">
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="footer-col-title">{t('footer.quickLinks')}</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><Link to="/">{t('nav.home')}</Link></li>
              <li className="footer-link-item"><Link to="/shop">{t('nav.shop')}</Link></li>
              <li className="footer-link-item"><Link to="/about">{t('nav.about')}</Link></li>
              <li className="footer-link-item"><Link to="/contact">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div>
            <h4 className="footer-col-title">{t('footer.customerSupport')}</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><a href="#shipping">{t('footer.shipping')}</a></li>
              <li className="footer-link-item"><a href="#returns">{t('footer.returns')}</a></li>
              <li className="footer-link-item"><a href="#faqs">{t('footer.faqs')}</a></li>
              <li className="footer-link-item"><a href="#privacy">{t('footer.privacy')}</a></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h4 className="footer-col-title">{t('footer.kitchenContact')}</h4>
            <ul className="footer-links-list" style={{ gap: '14px' }}>
              <li style={{ display: 'flex', gap: '10px', fontSize: '0.9rem', color: '#f7ebd4' }}>
                <MapPin size={18} color="var(--mustard-gold)" style={{ flexShrink: 0 }} />
                <span>{t('footer.location')}</span>
              </li>
              <li style={{ display: 'flex', gap: '10px', fontSize: '0.9rem', color: '#f7ebd4' }}>
                <Phone size={18} color="var(--mustard-gold)" style={{ flexShrink: 0 }} />
                <span>+91 78160 41108</span>
              </li>
              <li style={{ display: 'flex', gap: '10px', fontSize: '0.9rem', color: '#f7ebd4' }}>
                <Mail size={18} color="var(--mustard-gold)" style={{ flexShrink: 0 }} />
                <span>support@anuhomefoods.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {t('brand.copyright')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
