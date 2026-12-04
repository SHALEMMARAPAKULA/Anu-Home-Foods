import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import '../styles/hero.css';

const Hero = () => {
  const { t } = useLanguage();

  return (
    <section className="hero-section">
      <div className="hero-bg-glow" />

      <div className="container">
        <div className="hero-grid">
          {/* Left Content Column */}
          <div>
            <div className="hero-badge">
              <span className="hero-badge-dot"></span> {t('hero.badge')}
            </div>

            <h1 className="hero-heading">
              <span className="hero-heading-white">{t('hero.headingWhite')}</span>
              <span className="hero-heading-gold">{t('hero.headingGold')}</span>
            </h1>

            <p className="hero-subtitle">
              {t('hero.subtitle')}
            </p>

            <div className="hero-actions">
              <Link to="/shop" className="btn-primary-gradient">
                <ShoppingBag size={18} /> {t('hero.shopCta')}
              </Link>

              <Link to="/about" className="btn-secondary-outline">
                {t('hero.storyCta')} <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right Column: 2x2 Pickle Photo Grid matching Figma reference */}
          <div className="hero-photo-grid">
            <div className="hero-photo-card">
              <img src="/images/mango_pickle.png" alt="Andhra Cut Mango Pickle" />
            </div>

            <div className="hero-photo-card">
              <img src="/images/gongura_pickle.png" alt="Authentic Gongura Pickle" />
            </div>

            <div className="hero-photo-card">
              <img src="/images/garlic_pickle.png" alt="Spicy Garlic Pickle" />
            </div>

            <div className="hero-photo-card">
              <img src="/images/chicken_pickle.png" alt="Boneless Chicken Pickle" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
