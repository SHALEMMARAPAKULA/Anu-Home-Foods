import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, AlertCircle } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ProductGrid from '../components/ProductGrid';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';

const Wishlist = () => {
  const { wishlist, wishlistLoading, wishlistError, clearWishlistError } = useWishlist();
  const { user } = useAuth();
  const { t, language } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${t('wishlist.breadcrumb')} | ${t('brand.name')}`;
  }, [language, t]);

  if (wishlistLoading && (!wishlist || wishlist.length === 0)) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 70px 0' }}>
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{t('wishlist.breadcrumb')}</span>
        </div>

        <div style={{ marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.4rem', color: 'var(--dark-brown)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <Heart size={28} color="var(--chili-red)" fill="var(--chili-red)" /> {t('wishlist.title')}
            </h1>
            <p style={{ color: '#776a5c', marginTop: '6px', fontSize: '0.94rem' }}>
              {wishlist.length} {t('wishlist.itemsSaved')}
            </p>
          </div>
          {!user && (
            <Link to="/login" className="btn-secondary-outline" style={{ padding: '8px 16px', fontSize: '0.88rem' }}>
              {t('wishlist.loginLink')}
            </Link>
          )}
        </div>

        {!user && wishlist.length > 0 && (
          <div style={{ background: '#fff8e6', border: '1px solid #f0d794', color: '#705107', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            {t('wishlist.loginPrompt')}{' '}
            <Link to="/login" style={{ color: 'var(--chili-red)', fontWeight: 700, textDecoration: 'underline' }}>
              {t('wishlist.loginLink')}
            </Link>
          </div>
        )}

        {wishlistError && (
          <div role="alert" style={{ background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} /> {wishlistError}
            </span>
            <button onClick={clearWishlistError} style={{ background: 'none', border: 'none', color: '#9b1c1c', fontWeight: 700, cursor: 'pointer' }}>×</button>
          </div>
        )}

        {wishlist.length === 0 ? (
          <EmptyState
            title={t('wishlist.emptyTitle')}
            message={t('wishlist.emptyMessage')}
            actionText={t('wishlist.emptyAction')}
            actionLink="/shop"
          />
        ) : (
          <ProductGrid products={wishlist} />
        )}
      </div>
    </div>
  );
};

export default Wishlist;
