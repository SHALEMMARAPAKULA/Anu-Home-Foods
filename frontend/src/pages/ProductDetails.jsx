import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, Check, Star, Edit2, CheckCircle2, AlertCircle } from 'lucide-react';
import Rating from '../components/Rating';
import QuantitySelector from '../components/QuantitySelector';
import ProductGrid from '../components/ProductGrid';
import Loading from '../components/Loading';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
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
  const { user, token, isAuthenticated } = useAuth();

  const [reviewData, setReviewData] = useState({
    averageRating: 0,
    reviewCount: 0,
    reviews: [],
    myReviews: [],
    eligibleOrders: [],
    canReview: false,
    hasPurchased: false
  });
  const [selectedReviewOrderId, setSelectedReviewOrderId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editReviewText, setEditReviewText] = useState('');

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

  useEffect(() => {
    let cancelled = false;
    setReviewFeedback(null);
    setEditingReviewId(null);

    const fetchReviews = async () => {
      const res = await api.getProductReviews(id, token);
      if (cancelled) return;
      if (res && res.success) {
        setReviewData({
          averageRating: Number(res.averageRating || 0),
          reviewCount: Number(res.reviewCount || 0),
          reviews: Array.isArray(res.reviews) ? res.reviews : [],
          myReviews: Array.isArray(res.myReviews) ? res.myReviews : [],
          eligibleOrders: Array.isArray(res.eligibleOrders) ? res.eligibleOrders : [],
          canReview: Boolean(res.canReview),
          hasPurchased: Boolean(res.hasPurchased)
        });
        if (Array.isArray(res.eligibleOrders) && res.eligibleOrders.length > 0) {
          setSelectedReviewOrderId(res.eligibleOrders[0].order_id);
        } else {
          setSelectedReviewOrderId('');
        }
      }
    };

    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, [id, token]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (reviewSubmitting) return;
    setReviewFeedback(null);
    setReviewSubmitting(true);
    const res = await api.submitProductReview(
      {
        productId: product.id,
        orderId: selectedReviewOrderId || undefined,
        rating: reviewRating,
        reviewText
      },
      token
    );
    setReviewSubmitting(false);
    if (res && res.success) {
      if (res.summary) {
        setReviewData({
          averageRating: Number(res.summary.averageRating || 0),
          reviewCount: Number(res.summary.reviewCount || 0),
          reviews: Array.isArray(res.summary.reviews) ? res.summary.reviews : [],
          myReviews: Array.isArray(res.summary.myReviews) ? res.summary.myReviews : [],
          eligibleOrders: Array.isArray(res.summary.eligibleOrders) ? res.summary.eligibleOrders : [],
          canReview: Boolean(res.summary.canReview),
          hasPurchased: Boolean(res.summary.hasPurchased)
        });
        setSelectedReviewOrderId(res.summary.eligibleOrders?.[0]?.order_id || '');
      }
      setReviewText('');
      setReviewRating(5);
      setReviewFeedback({ type: 'success', message: res.message || 'Review submitted!' });
    } else {
      setReviewFeedback({ type: 'error', message: res?.message || 'Unable to submit review.' });
    }
  };

  const startEditReview = (rev) => {
    setReviewFeedback(null);
    setEditingReviewId(rev.id);
    setEditRating(Number(rev.rating || 5));
    setEditReviewText(rev.review_text || '');
  };

  const handleSaveEditReview = async (e, reviewId) => {
    e.preventDefault();
    if (reviewSubmitting) return;
    setReviewFeedback(null);
    setReviewSubmitting(true);
    const res = await api.updateMyReview(
      reviewId,
      { rating: editRating, reviewText: editReviewText },
      token
    );
    setReviewSubmitting(false);
    if (res && res.success) {
      setEditingReviewId(null);
      if (res.summary) {
        setReviewData({
          averageRating: Number(res.summary.averageRating || 0),
          reviewCount: Number(res.summary.reviewCount || 0),
          reviews: Array.isArray(res.summary.reviews) ? res.summary.reviews : [],
          myReviews: Array.isArray(res.summary.myReviews) ? res.summary.myReviews : [],
          eligibleOrders: Array.isArray(res.summary.eligibleOrders) ? res.summary.eligibleOrders : [],
          canReview: Boolean(res.summary.canReview),
          hasPurchased: Boolean(res.summary.hasPurchased)
        });
      }
      setReviewFeedback({ type: 'success', message: res.message || 'Review updated!' });
    } else {
      setReviewFeedback({ type: 'error', message: res?.message || 'Unable to update review.' });
    }
  };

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

            <Rating rating={reviewData.averageRating} reviewsCount={reviewData.reviewCount} />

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
              {t('productDetails.tabReviews')} ({reviewData.reviewCount})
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Overall Rating Summary */}
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  background: 'var(--cream)',
                  padding: '18px 22px',
                  borderRadius: 'var(--border-radius-sm)',
                  border: '1px solid #eadfce'
                }}>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#776a5c', textTransform: 'uppercase' }}>
                      {t('productDetails.averageRating')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                      <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--dark-brown)' }}>
                        {Number(reviewData.averageRating || 0).toFixed(1)}
                      </span>
                      <div>
                        <Rating rating={reviewData.averageRating} />
                        <div style={{ fontSize: '0.82rem', color: '#6b5e50', marginTop: '2px' }}>
                          {t('productDetails.basedOn')} <strong>{reviewData.reviewCount}</strong> {t('productDetails.reviewsLabel')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {reviewFeedback && (
                  <div
                    role="alert"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 16px',
                      borderRadius: 'var(--border-radius-sm)',
                      background: reviewFeedback.type === 'error' ? '#fef2f2' : '#f0fdf4',
                      color: reviewFeedback.type === 'error' ? '#991b1b' : '#166534',
                      border: `1px solid ${reviewFeedback.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
                      fontWeight: 600,
                      fontSize: '0.9rem'
                    }}
                  >
                    {reviewFeedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                    {reviewFeedback.message}
                  </div>
                )}

                {/* Write Review Box */}
                {isAuthenticated && reviewData.canReview ? (
                  <form
                    onSubmit={handleSubmitReview}
                    style={{
                      background: '#fffdf9',
                      border: '1px solid #e6d7c3',
                      borderRadius: 'var(--border-radius-sm)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px'
                    }}
                  >
                    <h4 style={{ margin: 0, fontFamily: 'var(--font-heading)', color: 'var(--dark-brown)' }}>
                      {t('productDetails.writeReviewTitle')}
                    </h4>

                    {reviewData.eligibleOrders.length > 0 && (
                      <div>
                        <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px' }}>
                          {t('productDetails.selectOrderLabel')}
                        </label>
                        <select
                          value={selectedReviewOrderId}
                          onChange={(e) => setSelectedReviewOrderId(e.target.value)}
                          style={{
                            width: '100%',
                            maxWidth: '320px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid #d5c5b0',
                            background: '#fff'
                          }}
                        >
                          {reviewData.eligibleOrders.map(ord => (
                            <option key={ord.order_id} value={ord.order_id}>
                              {ord.order_id} ({ord.order_status})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <span style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px' }}>
                        {t('productDetails.yourRatingLabel')}
                      </span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            aria-label={`Rate ${starVal} stars`}
                            onClick={() => setReviewRating(starVal)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                          >
                            <Star
                              size={24}
                              fill={starVal <= reviewRating ? '#E5A523' : 'none'}
                              color={starVal <= reviewRating ? '#E5A523' : '#ccc'}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '6px' }}>
                        {t('productDetails.yourReviewLabel')}
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={3}
                        maxLength={2000}
                        placeholder={t('productDetails.reviewPlaceholder')}
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid #d5c5b0',
                          fontFamily: 'inherit',
                          resize: 'vertical'
                        }}
                      />
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="btn-primary-gradient"
                        style={{ padding: '10px 22px' }}
                      >
                        {reviewSubmitting ? '...' : t('productDetails.submitReviewBtn')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div style={{
                    background: '#f8f5ef',
                    border: '1px solid #e6dccd',
                    padding: '14px 18px',
                    borderRadius: 'var(--border-radius-sm)',
                    fontSize: '0.9rem',
                    color: '#5f5346'
                  }}>
                    {!isAuthenticated ? (
                      <>
                        {t('productDetails.loginToReviewNote')}{' '}
                        <Link to="/login" style={{ color: 'var(--crimson-red)', fontWeight: 700 }}>
                          {t('nav.login')}
                        </Link>
                      </>
                    ) : reviewData.hasPurchased ? (
                      t('productDetails.alreadyReviewedNote')
                    ) : (
                      t('productDetails.purchaseRequiredNote')
                    )}
                  </div>
                )}

                {/* Author's own hidden reviews (so buyer can still view/edit if hidden) */}
                {reviewData.myReviews.filter(mr => !mr.is_approved).map(r => (
                  <div
                    key={`hidden-${r.id}`}
                    style={{
                      background: '#fff7ed',
                      border: '1px solid #fed7aa',
                      padding: '16px 20px',
                      borderRadius: 'var(--border-radius-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, color: 'var(--dark-brown)' }}>{r.customer_name}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: '#ffedd5', color: '#9a3412' }}>
                          {t('productDetails.hiddenByAdminNote')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditReview(r)}
                        style={{ background: 'none', border: 'none', color: 'var(--crimson-red)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Edit2 size={14} /> {t('productDetails.editBtn')}
                      </button>
                    </div>
                    {editingReviewId === r.id ? (
                      <form onSubmit={(e) => handleSaveEditReview(e, r.id)} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button key={starVal} type="button" onClick={() => setEditRating(starVal)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                              <Star size={20} fill={starVal <= editRating ? '#E5A523' : 'none'} color={starVal <= editRating ? '#E5A523' : '#ccc'} />
                            </button>
                          ))}
                        </div>
                        <textarea rows={3} required minLength={3} maxLength={2000} value={editReviewText} onChange={(e) => setEditReviewText(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d5c5b0' }} />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="submit" disabled={reviewSubmitting} className="btn-primary-gradient" style={{ padding: '8px 16px' }}>{t('productDetails.saveReviewBtn')}</button>
                          <button type="button" onClick={() => setEditingReviewId(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}>{t('productDetails.cancelEditBtn')}</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <Rating rating={r.rating} />
                        <p style={{ marginTop: '8px', fontSize: '0.95rem' }}>{r.review_text}</p>
                      </>
                    )}
                  </div>
                ))}

                {/* Approved Reviews List */}
                {reviewData.reviews.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {reviewData.reviews.map(r => {
                      const isOwner = Boolean(user && Number(r.user_id) === Number(user.id));
                      const isEdited = r.updated_at && r.created_at && String(r.updated_at) !== String(r.created_at);
                      return (
                        <div key={r.id} style={{ background: 'var(--cream)', padding: '16px 20px', borderRadius: 'var(--border-radius-sm)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 700, color: 'var(--dark-brown)' }}>{r.customer_name}</span>
                              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#166534', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '2px 8px', borderRadius: '999px' }}>
                                ✓ {t('productDetails.verifiedBuyer')}
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ fontSize: '0.8rem', color: '#888' }}>
                                {r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}
                                {isEdited ? ` (${t('productDetails.editedTag')})` : ''}
                              </span>
                              {isOwner && editingReviewId !== r.id && (
                                <button
                                  type="button"
                                  onClick={() => startEditReview(r)}
                                  style={{ background: 'none', border: 'none', color: 'var(--crimson-red)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.84rem' }}
                                >
                                  <Edit2 size={14} /> {t('productDetails.editBtn')}
                                </button>
                              )}
                            </div>
                          </div>

                          {editingReviewId === r.id ? (
                            <form onSubmit={(e) => handleSaveEditReview(e, r.id)} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {[1, 2, 3, 4, 5].map((starVal) => (
                                  <button key={starVal} type="button" onClick={() => setEditRating(starVal)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                                    <Star size={20} fill={starVal <= editRating ? '#E5A523' : 'none'} color={starVal <= editRating ? '#E5A523' : '#ccc'} />
                                  </button>
                                ))}
                              </div>
                              <textarea
                                rows={3}
                                required
                                minLength={3}
                                maxLength={2000}
                                value={editReviewText}
                                onChange={(e) => setEditReviewText(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d5c5b0', fontFamily: 'inherit' }}
                              />
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button type="submit" disabled={reviewSubmitting} className="btn-primary-gradient" style={{ padding: '8px 16px' }}>
                                  {t('productDetails.saveReviewBtn')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReviewId(null)}
                                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}
                                >
                                  {t('productDetails.cancelEditBtn')}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <Rating rating={r.rating} />
                              <p style={{ marginTop: '8px', fontSize: '0.95rem' }}>{r.review_text}</p>
                            </>
                          )}
                        </div>
                      );
                    })}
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
