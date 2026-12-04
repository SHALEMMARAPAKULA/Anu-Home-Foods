import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sun, ShieldCheck, Sparkles, Award, Home as HomeIcon, BookOpen } from 'lucide-react';
import SectionTitle from '../components/SectionTitle';
import Newsletter from '../components/Newsletter';
import { useLanguage } from '../context/LanguageContext';
import '../styles/about.css';

const About = () => {
  const { t, language } = useLanguage();

  useEffect(() => {
    document.title = t('about.pageTitle');
  }, [language, t]);

  return (
    <div className="about-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('nav.about')}</span>
        </div>

        {/* Hero Section */}
        <div className="about-hero">
          <span className="hero-badge" style={{ background: 'var(--mustard-gold)', color: 'var(--dark-brown)' }}>
            {t('about.badge')}
          </span>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3.2rem', color: 'var(--dark-brown)', fontWeight: 800, margin: '15px 0' }}>
            {t('about.heroTitle')}
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#665a4e', fontStyle: 'italic' }}>
            {t('brand.tagline')}
          </p>
        </div>

        {/* Our Story Grid */}
        <div className="about-story-grid">
          <div className="story-img-box">
            <img src="/images/mango_pickle.png" alt="Grandmother Homemade Pickle Craft" style={{ width: '100%', height: '380px', objectFit: 'cover' }} />
          </div>

          <div className="story-content">
            <h2>{t('about.storyHeading')}</h2>
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
            <p>{t('about.p3')}</p>
          </div>
        </div>

        {/* Major Pickle Green to Brine Beige Gradient Section */}
        <div className="green-trust-banner">
          <SectionTitle title={t('about.trustTitle')} subtitle={t('about.trustSubtitle')} centered={true} />

          <div className="trust-features-grid">
            <div className="trust-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="trust-icon" style={{ marginBottom: '10px' }}><HomeIcon size={32} color="var(--chili-red)" /></div>
              <h3 className="trust-card-title">{t('about.t1Title')}</h3>
              <p className="trust-card-desc">{t('about.t1Desc')}</p>
            </div>

            <div className="trust-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="trust-icon" style={{ marginBottom: '10px' }}><BookOpen size={32} color="var(--mustard-gold)" /></div>
              <h3 className="trust-card-title">{t('about.t2Title')}</h3>
              <p className="trust-card-desc">{t('about.t2Desc')}</p>
            </div>

            <div className="trust-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="trust-icon" style={{ marginBottom: '10px' }}><Sun size={32} color="var(--mustard-gold)" /></div>
              <h3 className="trust-card-title">{t('about.t3Title')}</h3>
              <p className="trust-card-desc">{t('about.t3Desc')}</p>
            </div>

            <div className="trust-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="trust-icon" style={{ marginBottom: '10px' }}><Heart size={32} color="var(--chili-red)" /></div>
              <h3 className="trust-card-title">{t('about.t4Title')}</h3>
              <p className="trust-card-desc">{t('about.t4Desc')}</p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div style={{ textAlign: 'center', margin: '60px 0 20px 0' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', marginBottom: '15px' }}>
            {t('about.ctaTitle')}
          </h2>
          <p style={{ color: '#665a4e', marginBottom: '25px', fontSize: '1.05rem' }}>
            {t('about.ctaSubtitle')}
          </p>
          <Link to="/shop" className="btn-primary-gradient" style={{ padding: '14px 38px', borderRadius: 'var(--border-radius-pill)' }}>
            {t('about.ctaBtn')}
          </Link>
        </div>

        <Newsletter />
      </div>
    </div>
  );
};

export default About;
