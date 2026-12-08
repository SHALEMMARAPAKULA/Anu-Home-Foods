import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X, Globe, ChevronDown, Flame, LogOut, Home, BookOpen, Phone, Bell, CheckCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotifications } from '../context/NotificationContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import '../styles/navbar.css';

const Navbar = () => {
  const { cartItems, grandTotal } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const langDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);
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
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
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
            <Link to="/wishlist" className="nav-icon-btn" title={t('nav.wishlistTitle')}>
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="cart-badge-count wishlist-badge">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Notifications Bell & Dropdown List (for signed-in customers) */}
            {user && (
              <div ref={notifDropdownRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="nav-icon-btn"
                  aria-label={t('notifications.bellTitle')}
                  title={t('notifications.bellTitle')}
                  onClick={() => setNotifDropdownOpen(o => !o)}
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="cart-badge-count wishlist-badge" style={{ background: 'var(--chili-red)' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '125%',
                      right: 0,
                      width: '330px',
                      maxWidth: 'calc(100vw - 24px)',
                      background: 'var(--white)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '12px',
                      boxShadow: '0 14px 30px rgba(0,0,0,0.18)',
                      zIndex: 9999,
                      overflow: 'hidden'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderBottom: '1px solid var(--border-color)', background: '#fbf7f0' }}>
                      <strong style={{ color: 'var(--dark-brown)', fontSize: '0.92rem' }}>
                        {t('notifications.title')} ({unreadCount})
                      </strong>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          style={{ background: 'none', border: 'none', color: 'var(--chili-red)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <CheckCheck size={14} /> {t('notifications.markAllRead')}
                        </button>
                      )}
                    </div>

                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '24px 16px', textAlign: 'center', color: '#776a5c', fontSize: '0.86rem' }}>
                          {t('notifications.emptyMessage')}
                        </div>
                      ) : (
                        notifications.slice(0, 6).map(item => (
                          <div
                            key={item.id}
                            onClick={async () => {
                              if (!item.is_read) await markAsRead(item.id);
                              setNotifDropdownOpen(false);
                              if (item.order_id) navigate('/orders');
                            }}
                            style={{
                              padding: '11px 14px',
                              borderBottom: '1px solid #f0e8dc',
                              background: item.is_read ? '#fff' : '#fff8ec',
                              cursor: 'pointer'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontWeight: item.is_read ? 600 : 800, fontSize: '0.84rem', color: 'var(--dark-brown)' }}>
                                {item.title}
                              </span>
                              {!item.is_read && (
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--chili-red)', flexShrink: 0 }} />
                              )}
                            </div>
                            <p style={{ margin: '4px 0', fontSize: '0.81rem', color: '#55483c' }}>{item.message}</p>
                            <span style={{ fontSize: '0.72rem', color: '#8a7c6d' }}>
                              {new Date(item.created_at).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <Link
                      to="/notifications"
                      onClick={() => setNotifDropdownOpen(false)}
                      style={{ display: 'block', textAlign: 'center', padding: '10px', background: '#fbf7f0', borderTop: '1px solid var(--border-color)', color: 'var(--chili-red)', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                    >
                      {t('notifications.viewAll')}
                    </Link>
                  </div>
                )}
              </div>
            )}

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
                <NavLink to="/wishlist" onClick={() => setMobileMenuOpen(false)}>
                  <Heart size={18} color="var(--mustard-gold)" /> {t('nav.wishlist')} ({wishlist.length})
                </NavLink>
                {user && (
                  <NavLink to="/notifications" onClick={() => setMobileMenuOpen(false)}>
                    <Bell size={18} color="var(--mustard-gold)" /> {t('notifications.title')} ({unreadCount})
                  </NavLink>
                )}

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
