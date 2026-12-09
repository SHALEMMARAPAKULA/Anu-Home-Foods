import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, Check, Star } from 'lucide-react';
import Rating from '../components/Rating';
import QuantitySelector from '../components/QuantitySelector';
import ProductGrid from '../components/ProductGrid';
import Loading from '../components/Loading';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import '../styles/product-details.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeight, setSelectedWeight] = useState('500g');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addedToast, setAddedToast] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);
  const [isUpdatingWishlist, setIsUpdatingWishlist] = useState(false);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { t, language, getLocalizedProduct } = useLanguage();

  useEffect(() => {
    let cancelled = false;
    window.scrollTo(0, 0);
    setSelectedWeight('500g');
    setQuantity(1);

    const fetchProduct = async () => {
      setLoading(true);
      const res = await api.getProductById(id);
      if (cancelled) return;

      if (res.success && res.data) {
        setProduct(res.data);
        const variantsList = Array.isArray(res.data.variants) ? res.data.variants : [];
        const preferred =
          variantsList.find(v => String(v.variant_name).toLowerCase() === '500g' && v.stockStatus !== 'OUT_OF_STOCK') ||
          variantsList.find(v => v.stockStatus !== 'OUT_OF_STOCK') ||
          variantsList[0];
        if (preferred?.variant_name) {
          setSelectedWeight(preferred.variant_name);
        }

        // Fetch related products
        const allRes = await api.getProducts({ category: res.data.category });
        if (!cancelled && allRes.success) {
          setRelated(allRes.data.filter(p => p.id !== id).slice(0, 4));
        }
      } else {
        setProduct(null);
      }
      if (!cancelled) {
        setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const localizedProduct = getLocalizedProduct(product);

  useEffect(() => {
    if (localizedProduct) {
      document.title = `${localizedProduct.name} | ${t('brand.name')}`;
    }
  }, [localizedProduct, language, t]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <Loading />
      </div>
    );
  }

  if (!product || !localizedProduct) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '15px' }}>{t('productDetails.notFoundTitle')}</h2>
        <Link to="/shop" className="btn-primary-gradient" style={{ padding: '12px 28px' }}>
          {t('productDetails.backToShop')}
        </Link>
      </div>
    );
  }

  const calculatedPrice = localizedProduct.weightPrices?.[selectedWeight] || localizedProduct.price;
  const isFavorite = isInWishlist(product.id);
  const selectedVariant = Array.isArray(product.variants)
    ? product.variants.find(v => String(v.variant_name).toLowerCase() === String(selectedWeight).toLowerCase())
    : null;
  const selectedStockStatus = selectedVariant?.stockStatus || product.stockStatus || 'IN_STOCK';
  const isSelectedOutOfStock = selectedStockStatus === 'OUT_OF_STOCK' || selectedVariant?.is_active === false;
  const isSelectedLowStock = selectedStockStatus === 'LOW_STOCK';

  const handleAddToCart = async () => {
    if (isUpdatingCart || isSelectedOutOfStock) return;
    setActionError(null);
    setIsUpdatingCart(true);
    const res = await addToCart(product, selectedWeight, quantity);
    setIsUpdatingCart(false);

    if (res && res.success === false) {
      setActionError(res.message);
      return;
    }

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = async () => {
    if (isUpdatingCart || isSelectedOutOfStock) return;
    setActionError(null);
    setIsUpdatingCart(true);
    const res = await addToCart(product, selectedWeight, quantity);
    setIsUpdatingCart(false);

    if (res && res.success === false) {
      setActionError(res.message);
      return;
    }

    navigate('/checkout');
  };

  const handleToggleWishlist = async () => {
    if (isUpdatingWishlist) return;
    setActionError(null);
    setIsUpdatingWishlist(true);
    const res = await toggleWishlist(product);
    setIsUpdatingWishlist(false);
    if (res && res.success === false) {
      setActionError(res.message);
    }
  };

  return (
    <div className="product-details-container">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">{t('nav.home')}</Link>
          <span>/</span>
          <Link to="/shop">{t('shop.breadcrumbShop')}</Link>
          <span>/</span>
          <span style={{ color: 'var(--dark-brown)', fontWeight: 600 }}>{localizedProduct.name}</span>
        </div>

        {/* Added Toast Notification */}
        {addedToast && (
          <div style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            background: 'var(--pickle-green)',
            color: '#fff',
            padding: '14px 24px',
            borderRadius: 'var(--border-radius)',
            fontWeight: 700,
            boxShadow: 'var(--shadow-lg)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Check size={20} /> {quantity}x {localizedProduct.name} ({selectedWeight}) {t('productDetails.addedToastSuffix')}
          </div>
        )}

        {actionError && (
          <div role="alert" style={{
            background: '#fde8e8',
            color: '#9b1c1c',
            border: '1px solid #f8b4b4',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontWeight: 600
          }}>
            {actionError}
          </div>
        )}

        {/* Product Details Grid */}
        <div className="details-grid">
          {/* Left: Gallery */}
          <div className="details-gallery">
            <div className="main-image-box">
              <img
                src={localizedProduct.image}
                alt={localizedProduct.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500';
                }}
              />
            </div>
          </div>

          {/* Right: Info Column */}
          <div className="details-info">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              {localizedProduct.isVeg ? (
                <span className="badge-veg">{t('common.vegFull')}</span>
              ) : (
                <span className="badge-nonveg">{t('common.nonVegFull')}</span>
              )}
              {localizedProduct.isBestSeller && <span className="badge-bestseller">{t('common.bestseller')}</span>}
              {localizedProduct.discount && <span className="badge-discount">{localizedProduct.discount}</span>}
            </div>

            <h1 className="details-title">{localizedProduct.name}</h1>

            <Rating rating={localizedProduct.rating} reviewsCount={localizedProduct.reviewsCount} />

            <div className="details-price-row">
              <span className="details-price">₹{calculatedPrice}</span>
              {localizedProduct.oldPrice && <span className="details-old-price">₹{localizedProduct.oldPrice}</span>}
              <span style={{ fontSize: '0.85rem', color: 'var(--pickle-green)', fontWeight: 700 }}>{t('productDetails.inclusiveTaxes')}</span>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: isSelectedOutOfStock ? '#fef2f2' : isSelectedLowStock ? '#fef3c7' : '#f0fdf4',
                  color: isSelectedOutOfStock ? '#991b1b' : isSelectedLowStock ? '#92400e' : '#166534',
                  border: `1px solid ${isSelectedOutOfStock ? '#fecaca' : isSelectedLowStock ? '#fde68a' : '#bbf7d0'}`
                }}
              >
                {isSelectedOutOfStock ? t('common.outOfStock') : isSelectedLowStock ? t('common.lowStock') : t('common.inStock')}
              </span>
            </div>

            <p className="details-short-desc">{localizedProduct.shortDescription}</p>

            {/* Pack Size / Weight Selector */}
            <div className="selector-group">
              <span className="selector-label">{t('productDetails.selectWeight')}</span>
              <div className="weight-options">
                {localizedProduct.weights?.map((w) => {
                  const variantMeta = Array.isArray(product.variants)
                    ? product.variants.find(v => String(v.variant_name).toLowerCase() === String(w).toLowerCase())
                    : null;
                  const variantOos = variantMeta && (variantMeta.stockStatus === 'OUT_OF_STOCK' || variantMeta.is_active === false);
                  return (
                    <button
                      key={w}
                      className={`btn-weight ${selectedWeight === w ? 'active' : ''}`}
                      onClick={() => setSelectedWeight(w)}
                      style={variantOos ? { opacity: 0.65 } : undefined}
                    >
                      {w} - ₹{localizedProduct.weightPrices?.[w] || localizedProduct.price}
                      {variantOos ? ` (${t('common.outOfStock')})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="selector-group">
              <span className="selector-label">{t('productDetails.quantity')}</span>
              <QuantitySelector
                quantity={quantity}
                onDecrease={() => setQuantity(Math.max(1, quantity - 1))}
                onIncrease={() => setQuantity(quantity + 1)}
              />
            </div>

            {/* Action Buttons */}
            <div className="details-actions">
              <button
                className="btn-primary-gradient"
                disabled={isUpdatingCart || isSelectedOutOfStock}
                style={{
                  flex: 1,
                  padding: '14px',
                  justifyContent: 'center',
                  ...(isSelectedOutOfStock ? { opacity: 0.6, cursor: 'not-allowed', background: '#9ca3af' } : {})
                }}
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} /> {isSelectedOutOfStock ? t('common.outOfStock') : t('common.addToCart')}
              </button>

              <button
                className="btn-secondary-outline"
                disabled={isUpdatingCart || isSelectedOutOfStock}
                style={{
                  flex: 1,
                  padding: '14px',
                  textAlign: 'center',
                  borderColor: isSelectedOutOfStock ? '#9ca3af' : 'var(--chili-red)',
                  color: isSelectedOutOfStock ? '#6b7280' : 'var(--chili-red)',
                  ...(isSelectedOutOfStock ? { opacity: 0.6, cursor: 'not-allowed' } : {})
                }}
                onClick={handleBuyNow}
              >
                {t('productDetails.buyNow')}
              </button>

              <button
                className={`wishlist-btn ${isFavorite ? 'active' : ''}`}
                disabled={isUpdatingWishlist}
                style={{ position: 'relative', top: 'auto', right: 'auto', width: '48px', height: '48px' }}
                onClick={handleToggleWishlist}
                title={isFavorite ? t('common.removeFromWishlist') : t('common.saveToWishlist')}
              >
                <Heart size={20} fill={isFavorite ? '#B81820' : 'none'} color={isFavorite ? '#B81820' : '#666'} />
              </button>
            </div>

            {/* Trust Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#55483c' }}>
                <ShieldCheck size={20} color="var(--pickle-green)" /> {t('productDetails.trustAuthentic')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#55483c' }}>
                <Truck size={20} color="var(--mustard-gold)" /> {t('productDetails.trustShipping')}
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Info Section */}
        <div className="product-tabs-wrapper">
          <div className="tabs-header">
            <button className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>
              {t('productDetails.tabDescription')}
            </button>
            <button className={`tab-btn ${activeTab === 'ingredients' ? 'active' : ''}`} onClick={() => setActiveTab('ingredients')}>
              {t('productDetails.tabIngredients')}
            </button>
            <button className={`tab-btn ${activeTab === 'storage' ? 'active' : ''}`} onClick={() => setActiveTab('storage')}>
              {t('productDetails.tabStorage')}
            </button>
            <button className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
              {t('productDetails.tabReviews')} ({localizedProduct.reviews?.length || 0})
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'description' && (
              <div>
                <p>{localizedProduct.description}</p>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div>
                <p><strong>{t('productDetails.ingredientsHeading')}</strong></p>
                <p style={{ marginTop: '8px' }}>
                  {Array.isArray(localizedProduct.ingredients) ? localizedProduct.ingredients.join(', ') : localizedProduct.ingredients}
                </p>
              </div>
            )}

            {activeTab === 'storage' && (
              <div>
                <p><strong>{t('productDetails.storageHeading')}</strong></p>
                <p style={{ marginTop: '8px' }}>{localizedProduct.storageInstructions || localizedProduct.storageInfo}</p>
                <p style={{ marginTop: '8px' }}><strong>{t('productDetails.shippingHeading')}</strong> {localizedProduct.shippingInfo}</p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {localizedProduct.reviews && localizedProduct.reviews.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {localizedProduct.reviews.map(r => (
                      <div key={r.id} style={{ background: 'var(--cream)', padding: '16px 20px', borderRadius: 'var(--border-radius-sm)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontWeight: 700, color: 'var(--dark-brown)' }}>{r.user}</span>
                          <span style={{ fontSize: '0.8rem', color: '#888' }}>{r.date}</span>
                        </div>
                        <Rating rating={r.rating} />
                        <p style={{ marginTop: '8px', fontSize: '0.95rem' }}>{r.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>{t('productDetails.noReviews')}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div style={{ marginTop: '70px' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--dark-brown)', marginBottom: '25px' }}>
              {t('productDetails.relatedHeading')}
            </h2>
            <ProductGrid products={related} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
