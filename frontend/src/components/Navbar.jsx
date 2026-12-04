import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X, Globe, ChevronDown, Flame, LogOut, Home, BookOpen, Phone } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import '../styles/navbar.css';

const Navbar = () => {
  const { cartItems, grandTotal } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const langDropdownRef = useRef(null);
  const navigate = useNavigate();
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    const handleOutsideClick = (e) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearchModal(false);
      setSearchQuery('');
    }
  };

  const selectLanguage = (code) => {
    setLanguage(code);
    setLangDropdownOpen(false);
  };

  const renderAnnouncementItem = (key) => (
    <div key={key} className="announcement-item">
      <span className="announcement-fire"><Flame size={14} /></span>
      <span>
        <strong>{t('nav.announcementDeal')}</strong> {t('nav.announcementUseCode')} <strong className="promo-code-pill">ANU10</strong> {t('nav.announcementOffer')}
      </span>
      <Link to="/shop" className="announcement-link">
        {t('nav.announcementCta')}
      </Link>
    </div>
  );

  return (
    <>
      {/* Top Gold Announcement Marquee Bar */}
      <div className="announcement-bar">
        <div className="announcement-marquee-track">
          {[1, 2, 3].map(renderAnnouncementItem)}
        </div>
      </div>

      {/* Main Glassmorphic Sticky Navbar */}
      <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="container navbar-container">
          {/* Brand Logo */}
          <Link to="/" className="navbar-logo-wrapper">
            <div className="ahf-badge-container">
              <div className="ahf-badge">AHF</div>
              <div className="badge-pulse-ring" />
            </div>
            <div className="navbar-logo-text">
              <span className="brand-name">{t('brand.name')}</span>
              <span className="brand-tagline">{t('brand.tagline')}</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="nav-links">
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {t('nav.shop')}
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {t('nav.about')}
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {t('nav.contact')}
            </NavLink>
          </nav>

          {/* Right Header Actions */}
          <div className="header-actions">
            {/* Language Selector Dropdown */}
            <div className="lang-selector-wrapper" ref={langDropdownRef}>
              <button
                type="button"
                className="lang-selector-btn"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                title={t('nav.changeLanguage')}
              >
                <Globe size={15} color="var(--mustard-gold)" />
                <span>{language}</span>
                <ChevronDown size={13} />
              </button>

              {langDropdownOpen && (
                <div className="lang-dropdown-menu">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      type="button"
                      key={lang.code}
                      className={`lang-dropdown-item ${language === lang.code ? 'active' : ''}`}
                      onClick={() => selectLanguage(lang.code)}
                    >
                      <span className="lang-flag">{lang.flag}</span>
                      <span className="lang-name">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Search Icon Toggle */}
            <button type="button" className="nav-icon-btn" onClick={() => setShowSearchModal(!showSearchModal)} title={t('nav.searchTitle')}>
              <Search size={19} />
            </button>

            {/* Wishlist Heart Icon */}
            <Link to="/shop?wishlist=true" className="nav-icon-btn" title={t('nav.wishlistTitle')}>
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="cart-badge-count wishlist-badge">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* User Profile / Auth Action */}
            {user ? (
              <Link to="/profile" className="user-profile-pill" title={`${user.name || user.full_name} - ${t('nav.myAccount')}`}>
                <User size={16} color="var(--mustard-gold)" />
                <span className="user-firstname">{(user.name || user.full_name || 'User').split(' ')[0]}</span>
              </Link>
            ) : (
              <Link to="/login" className="nav-icon-btn" title={t('nav.loginTitle')}>
                <User size={19} />
              </Link>
            )}

            {/* Floating Shopping Cart Button */}
            <Link to="/cart" className="header-cart-btn" title={t('nav.cartTitle')}>
              <div className="cart-icon-container">
                <ShoppingBag size={18} />
                {totalCartCount > 0 && <span className="cart-badge-count">{totalCartCount}</span>}
              </div>
              {totalCartCount > 0 && <span className="cart-header-price">₹{grandTotal}</span>}
            </Link>

            {/* Mobile Drawer Hamburger Button */}
            <button type="button" className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle Navigation Menu">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Expandable Live Search Modal Bar */}
        {showSearchModal && (
          <div className="search-modal-overlay">
            <div className="container">
              <form onSubmit={handleSearchSubmit} className="search-form-inline">
                <Search size={20} color="var(--chili-red)" style={{ marginLeft: '14px' }} />
                <input
                  type="text"
                  placeholder={t('nav.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="search-modal-input"
                />
                <button type="submit" className="btn-primary-gradient" style={{ padding: '8px 22px', borderRadius: 'var(--border-radius-pill)' }}>
                  {t('nav.searchBtn')}
                </button>
                <button type="button" onClick={() => setShowSearchModal(false)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: '5px' }}>
                  <X size={20} />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Full-Height Side Slide Bar Drawer & Backdrop */}
        {mobileMenuOpen && (
          <div className="mobile-sidebar-overlay" onClick={() => setMobileMenuOpen(false)}>
            <div className="mobile-sidebar-panel" onClick={(e) => e.stopPropagation()}>
              {/* Drawer Header */}
              <div className="mobile-sidebar-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="ahf-badge" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>AHF</div>
                  <span className="brand-name" style={{ fontSize: '1.05rem' }}>{t('brand.name')}</span>
                </div>
                <button type="button" className="mobile-sidebar-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close Side Menu">
                  <X size={22} color="var(--cream)" />
                </button>
              </div>

              {/* Drawer Nav Links */}
              <nav className="mobile-nav-links">
                <NavLink to="/" onClick={() => setMobileMenuOpen(false)}>
                  <Home size={18} color="var(--mustard-gold)" /> {t('nav.home')}
                </NavLink>
                <NavLink to="/shop" onClick={() => setMobileMenuOpen(false)}>
                  <ShoppingBag size={18} color="var(--mustard-gold)" /> {t('nav.shop')}
                </NavLink>
                <NavLink to="/about" onClick={() => setMobileMenuOpen(false)}>
                  <BookOpen size={18} color="var(--mustard-gold)" /> {t('nav.about')}
                </NavLink>
                <NavLink to="/contact" onClick={() => setMobileMenuOpen(false)}>
                  <Phone size={18} color="var(--mustard-gold)" /> {t('nav.contact')}
                </NavLink>
                <NavLink to="/cart" onClick={() => setMobileMenuOpen(false)}>
                  <ShoppingBag size={18} color="var(--mustard-gold)" /> {t('nav.cart')} ({totalCartCount})
                </NavLink>
                <NavLink to="/shop?wishlist=true" onClick={() => setMobileMenuOpen(false)}>
                  <Heart size={18} color="var(--mustard-gold)" /> {t('nav.wishlist')} ({wishlist.length})
                </NavLink>

                {/* Mobile Language Selector Row */}
                <div className="mobile-lang-box">
                  <span className="mobile-lang-title">
                    {t('nav.selectLanguage')}
                  </span>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        type="button"
                        key={lang.code}
                        onClick={() => { selectLanguage(lang.code); setMobileMenuOpen(false); }}
                        className={`mobile-lang-chip ${language === lang.code ? 'active' : ''}`}
                      >
                        {lang.flag} {lang.name}
                      </button>
                    ))}
                  </div>
                </div>

                {user ? (
                  <>
                    <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)}>
                      <User size={18} color="var(--mustard-gold)" /> {t('nav.myAccount')} ({user.name || user.full_name})
                    </NavLink>
                    <button type="button" onClick={() => { logout(); setMobileMenuOpen(false); }} className="mobile-logout-btn">
                      <LogOut size={16} /> {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <NavLink to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <User size={18} color="var(--mustard-gold)" /> {t('nav.loginRegister')}
                  </NavLink>
                )}
              </nav>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;
