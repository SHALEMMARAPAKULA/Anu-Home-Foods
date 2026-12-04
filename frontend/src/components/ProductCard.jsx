import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import Rating from './Rating';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { getLocalizedProduct, t } = useLanguage();

  const localizedProduct = getLocalizedProduct(product);
  const isFavorite = isInWishlist(product.id);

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
          onClick={() => toggleWishlist(product)}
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

        <div className="price-wrapper">
          <span className="current-price">₹{localizedProduct.price}</span>
          {localizedProduct.oldPrice && <span className="old-price">₹{localizedProduct.oldPrice}</span>}
        </div>

        <div className="card-actions">
          <button
            className="btn-card-add"
            onClick={() => addToCart(product, '500g', 1)}
          >
            <ShoppingBag size={15} /> {t('common.addToCart')}
          </button>
          <Link to={`/product/${localizedProduct.id}`} className="btn-card-view" title={t('common.viewDetails')}>
            <Eye size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
