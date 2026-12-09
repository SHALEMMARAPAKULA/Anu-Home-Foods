import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import Rating from './Rating';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { getLocalizedProduct, t } = useLanguage();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);
  const [cardError, setCardError] = useState(null);

  const localizedProduct = getLocalizedProduct(product);
  const isFavorite = isInWishlist(product.id);

  // Determine default variant & customer-safe stock status (never expose numeric stock quantity)
  const activeVariants = Array.isArray(product.variants)
    ? product.variants.filter(v => v.is_active !== false)
    : [];
  const defaultVariant =
    activeVariants.find(v => String(v.variant_name).toLowerCase() === '500g' && v.stockStatus !== 'OUT_OF_STOCK') ||
    activeVariants.find(v => v.stockStatus !== 'OUT_OF_STOCK') ||
    activeVariants[0] ||
    null;
  const stockStatus = product.stockStatus || defaultVariant?.stockStatus || 'IN_STOCK';
  const isOutOfStock = stockStatus === 'OUT_OF_STOCK' || product.inStock === false;
  const isLowStock = stockStatus === 'LOW_STOCK';

  const handleToggleWishlist = async () => {
    if (togglingWishlist) return;
    setTogglingWishlist(true);
    setCardError(null);
    const res = await toggleWishlist(product);
    setTogglingWishlist(false);
    if (res && res.success === false) {
      setCardError(res.message);
    }
  };

  const handleQuickAdd = async () => {
    if (adding || isOutOfStock) return;
    setAdding(true);
    setCardError(null);
    const res = await addToCart(product, defaultVariant?.variant_name || '500g', 1);
    setAdding(false);
    if (res && res.success === false) {
      setCardError(res.message);
    } else {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1500);
    }
  };

  return (
    <div className="product-card">
      <div className="product-card-image-wrapper">
        <img
          src={localizedProduct.image}
          alt={localizedProduct.name}
          className="product-card-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500';
          }}
        />

        {/* Wishlist Button */}
        <button
          className={`wishlist-btn ${isFavorite ? 'active' : ''}`}
          disabled={togglingWishlist}
          onClick={handleToggleWishlist}
          aria-label={t('common.addToWishlist')}
          title={isFavorite ? t('common.removeFromWishlist') : t('common.addToWishlist')}
        >
          <Heart size={18} fill={isFavorite ? '#B81820' : 'none'} color={isFavorite ? '#B81820' : '#666'} />
        </button>

        {/* Badges */}
        <div className="card-badges">
          {localizedProduct.isVeg ? (
            <span className="badge-veg">{t('common.veg')}</span>
          ) : (
            <span className="badge-nonveg">{t('common.nonVeg')}</span>
          )}
          {localizedProduct.isBestSeller && <span className="badge-bestseller">{t('common.bestseller')}</span>}
          {localizedProduct.discount && <span className="badge-discount">{localizedProduct.discount}</span>}
        </div>
      </div>

      <div className="product-card-body">
        <h3 className="product-card-title">
          <Link to={`/product/${localizedProduct.id}`}>{localizedProduct.name}</Link>
        </h3>

        <Rating rating={localizedProduct.rating} reviewsCount={localizedProduct.reviewsCount} />

        <div className="price-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <span className="current-price">₹{localizedProduct.price}</span>
            {localizedProduct.oldPrice && <span className="old-price">₹{localizedProduct.oldPrice}</span>}
          </div>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '999px',
              background: isOutOfStock ? '#fef2f2' : isLowStock ? '#fef3c7' : '#f0fdf4',
              color: isOutOfStock ? '#991b1b' : isLowStock ? '#92400e' : '#166534',
              border: `1px solid ${isOutOfStock ? '#fecaca' : isLowStock ? '#fde68a' : '#bbf7d0'}`
            }}
          >
            {isOutOfStock ? t('common.outOfStock') : isLowStock ? t('common.lowStock') : t('common.inStock')}
          </span>
        </div>

        <div className="card-actions">
          <button
            className="btn-card-add"
            disabled={adding || isOutOfStock}
            onClick={handleQuickAdd}
            style={isOutOfStock ? { opacity: 0.6, cursor: 'not-allowed', background: '#9ca3af' } : undefined}
          >
            {justAdded ? <Check size={15} /> : <ShoppingBag size={15} />}{' '}
            {isOutOfStock
              ? t('common.outOfStock')
              : adding
                ? t('common.addingToCart')
                : justAdded
                  ? t('common.added')
                  : t('common.addToCart')}
          </button>
          <Link to={`/product/${localizedProduct.id}`} className="btn-card-view" title={t('common.viewDetails')}>
            <Eye size={15} />
          </Link>
        </div>
        {cardError && (
          <p role="alert" style={{ color: '#9b1c1c', fontSize: '0.76rem', marginTop: '8px', fontWeight: 600 }}>
            {cardError}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
