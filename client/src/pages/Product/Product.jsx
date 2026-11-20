import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, formatPrice, calcDiscount, getImageUrl } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../components/Toast/Toast';
import ProductCard from '../../components/ProductCard/ProductCard';
import Skeleton from '../../components/Skeleton/Skeleton';
import './Product.css';

const PRODUCT_FAQS = [
  {
    q: 'How should I care for and wash this garment?',
    a: 'We recommend machine washing cold on a gentle cycle with like colors using mild detergent. Tumble dry low or hang dry to preserve garment shape and longevity.',
  },
  {
    q: 'What is the fabric composition and material quality?',
    a: 'Crafted from 100% long-staple organic cotton and premium sustainable fibers, pre-shrunk for an enduring soft touch and true-to-size fit.',
  },
  {
    q: 'How fast is express delivery?',
    a: 'Orders are dispatched within 24 hours. Express delivery arrives within 2 to 4 business days with live SMS and AWB tracking updates.',
  },
  {
    q: 'What if the size does not fit me perfectly?',
    a: 'We offer a seamless 7-day return and instant size exchange policy. Simply initiate an exchange from your order dashboard for a free door-step pickup.',
  },
];

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL'];

export function sortSizeVariants(variants) {
  if (!variants || variants.length === 0) return [];
  return variants.slice().sort((a, b) => {
    const idxA = SIZE_ORDER.indexOf(String(a.value).toUpperCase().trim());
    const idxB = SIZE_ORDER.indexOf(String(b.value).toUpperCase().trim());
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    const numA = parseInt(a.value, 10);
    const numB = parseInt(b.value, 10);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return String(a.value).localeCompare(String(b.value));
  });
}

export function getSizePrice(basePrice, sizeValue, variant) {
  const base = Number(basePrice) || 0;
  if (!sizeValue) return base;

  // 1. Explicit DB price modifier if set
  if (variant && variant.price_modifier && Number(variant.price_modifier) !== 0) {
    return Math.max(1, base + Number(variant.price_modifier));
  }

  // 2. Standardized size ladder (dynamic pricing per size)
  const s = String(sizeValue).trim().toUpperCase();
  const letterOffsets = {
    'XXS': -200,
    'XS': -150,
    'S': -100,
    'M': 0,
    'L': 150,
    'XL': 300,
    'XXL': 450,
    '2XL': 450,
    '3XL': 600,
    '4XL': 750,
  };

  if (letterOffsets[s] !== undefined) {
    return Math.max(1, base + letterOffsets[s]);
  }

  const num = parseInt(s, 10);
  if (!isNaN(num) && num >= 20 && num <= 60) {
    const diff = Math.round((num - 30) / 2) * 100;
    return Math.max(1, base + diff);
  }

  return base;
}

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem, openCart } = useCart();
  const toast = useToast();

  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const imgWrapRef = useRef(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(() => {
    try {
      const saved = localStorage.getItem('kavy_wishlist');
      if (saved) {
        const list = JSON.parse(saved);
        return Array.isArray(list) && list.includes(slug);
      }
    } catch { /* ignore */ }
    return false;
  });

  const handleToggleWishlist = () => {
    const next = !isWishlisted;
    setIsWishlisted(next);
    try {
      const saved = localStorage.getItem('kavy_wishlist');
      let list = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(list)) list = [];
      if (next) {
        if (!list.includes(slug)) list.push(slug);
        toast.success(`${product.title} added to Wishlist!`);
      } else {
        list = list.filter((s) => s !== slug);
        toast.info(`${product.title} removed from Wishlist`);
      }
      localStorage.setItem('kavy_wishlist', JSON.stringify(list));
    } catch { /* ignore */ }
  };

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const res = await api.get(`/products/${slug}`);
        setProductData(res);
        const p = res.product;
        if (p.images && p.images.length > 0) {
          const primary = p.images.find((img) => (typeof img === 'object' ? img.is_primary : false)) || p.images[0];
          const primaryUrl = typeof primary === 'string' ? primary : (primary?.url || p.primary_image);
          setSelectedImage(primaryUrl);
        } else if (p.primary_image) {
          setSelectedImage(p.primary_image);
        }

        if (p.variants && p.variants.length > 0) {
          const sizes = sortSizeVariants(p.variants.filter((v) => v.type === 'size'));
          const firstSize = sizes[0];
          if (firstSize) {
            setSelectedSize(firstSize.value);
            setSelectedVariant(firstSize);
          }
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    const el = imgWrapRef.current;
    if (!el) return;

    const onWheel = (e) => {
      e.preventDefault();
      setZoomScale((prev) => {
        const step = 0.3;
        let next = e.deltaY < 0 ? prev + step : prev - step;
        if (next < 1) next = 1;
        if (next > 4) next = 4;
        return Number(next.toFixed(2));
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [loading, selectedImage]);

  if (loading) {
    return (
      <div className="container page-padding">
        <Skeleton variant="page" />
      </div>
    );
  }

  if (!productData || !productData.product) {
    return (
      <div className="container page-padding text-center">
        <h2>Product Not Found</h2>
        <p className="text-secondary mt-md">
          The product you are looking for does not exist or has been removed.
        </p>
        <Link to="/shop" className="btn btn--primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  const { product, related } = productData;
  const isOutOfStock = product.stock <= 0;

  const sizeVariants = sortSizeVariants(
    product.variants ? product.variants.filter((v) => v.type === 'size') : []
  );

  const currentPrice = getSizePrice(product.price, selectedSize, selectedVariant);
  const currentComparePrice = product.compare_at_price
    ? getSizePrice(product.compare_at_price, selectedSize, selectedVariant)
    : 0;
  const discount = calcDiscount(currentPrice, currentComparePrice);

  const isBestseller = Boolean(
    product.is_bestseller ||
    product.is_featured ||
    (product.tags && (
      product.tags.toLowerCase().includes('bestseller') ||
      product.tags.toLowerCase().includes('best-seller')
    ))
  );

  const handleMouseMove = (e) => {
    if (!imgWrapRef.current) return;
    const { left, top, width, height } = imgWrapRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleMouseLeave = () => {
    setZoomScale(1);
    setZoomOrigin({ x: 50, y: 50 });
  };

  const handleResetZoom = (e) => {
    if (e) e.stopPropagation();
    setZoomScale(1);
    setZoomOrigin({ x: 50, y: 50 });
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant ? selectedVariant.id : null,
      variantLabel: selectedSize ? `Size: ${selectedSize}` : '',
      title: product.title,
      price: currentPrice,
      compareAtPrice: currentComparePrice,
      image: selectedImage || product.primary_image,
      slug: product.slug,
      quantity,
    });
    toast.success(`${product.title} (Size: ${selectedSize}) added to cart`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    openCart();
    navigate('/checkout');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title} on KAVY`,
          url: window.location.href,
        });
      } catch (err) {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Product link copied to clipboard!');
  };

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  return (
    <div className="product-page container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span className="breadcrumb__sep">/</span>
        <Link to="/shop">Shop</Link>
        {product.category_name && (
          <>
            <span className="breadcrumb__sep">/</span>
            <Link to={`/shop/${product.category_slug}`}>{product.category_name}</Link>
          </>
        )}
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">{product.title}</span>
      </nav>

      {/* Main Two-Column Layout */}
      <div className="product-main">
        {/* Left: Gallery — Shopify-style: vertical thumbs on left, big image on right */}
        <div className="product-gallery">
          {/* Vertical thumbnail strip */}
          {product.images && product.images.length > 1 && (
            <div className="product-gallery__thumbs-vert">
              {product.images.map((img, idx) => {
                const rawImgUrl = typeof img === 'string' ? img : (img?.url || img?.src || '');
                const imgUrl = getImageUrl(rawImgUrl);
                const imgAlt = typeof img === 'object' && img?.alt_text ? img.alt_text : `${product.title} - View ${idx + 1}`;
                const key = typeof img === 'object' && img?.id ? img.id : idx;
                return (
                  <button
                    key={key}
                    className={`product-gallery__thumb ${selectedImage === imgUrl ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedImage(imgUrl);
                      setZoomScale(1);
                    }}
                  >
                    <img src={imgUrl} alt={imgAlt} />
                  </button>
                );
              })}
            </div>
          )}

          {/* Large main image */}
          <div className="product-gallery__main-area">
            <div
              ref={imgWrapRef}
              className={`product-gallery__main-wrap ${zoomScale > 1 ? 'is-zoomed' : ''}`}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={zoomScale > 1 ? handleResetZoom : undefined}
            >
              {isBestseller && (
                <div className="product-gallery__bestseller-ribbon">
                  <span className="ribbon-fire">🔥</span>
                  <span>#1 BESTSELLER</span>
                </div>
              )}
              <img
                src={getImageUrl(selectedImage || product.primary_image)}
                alt={product.title}
                className="product-gallery__main-img"
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />
              {zoomScale > 1 ? (
                <div className="product-gallery__zoom-badge" onClick={handleResetZoom}>
                  <span>{Math.round(zoomScale * 100)}%</span>
                  <button type="button" aria-label="Reset zoom">Reset</button>
                </div>
              ) : (
                <div className="product-gallery__zoom-hint">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                  <span>Scroll to zoom</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Product Details Panel */}
        <div className="product-details">
          <div className="product-details__top-row">
            <div className="product-details__tag-group">
              {product.category_name && (
                <span className="product-details__category">{product.category_name}</span>
              )}
              {isBestseller && (
                <span className="product-bestseller-pill">
                  <span className="bestseller-icon">★</span>
                  <span>BESTSELLER</span>
                </span>
              )}
            </div>
            <button
              className="product-share-btn"
              onClick={handleShare}
              title="Share Product"
              aria-label="Share product link"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              <span>Share</span>
            </button>
          </div>

          <h1 className="product-details__title">{product.title}</h1>

          {/* Rating */}
          <div className="product-details__rating">
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <span className="product-details__rating-text">
              {product.avg_rating || '4.8'} ({product.review_count || '120'} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="product-details__price-row">
            <span className="price__current">{formatPrice(currentPrice)}</span>
            {currentComparePrice > currentPrice && (
              <span className="price__compare">{formatPrice(currentComparePrice)}</span>
            )}
            {discount > 0 && (
              <span className="badge-luxury-discount">{discount}% OFF</span>
            )}
          </div>

          <p className="product-details__sku">SKU: {product.sku || 'KAVY-DRE-003'}</p>

          <div className="divider" />

          {/* Size Selector */}
          {sizeVariants.length > 0 && (
            <div className="product-option product-option--size">
              <div className="product-option__header">
                <div className="product-option__header-left">
                  <span className="product-option__label">Select Size:</span>
                  <span className="product-option__selected"><strong>{selectedSize}</strong></span>
                </div>
                <button
                  type="button"
                  className="product-size-guide-btn"
                  onClick={() => setShowSizeGuide(true)}
                >
                  Size guide
                </button>
              </div>
              <div className="product-option__chips">
                {sizeVariants.map((v) => {
                  const isSelected = selectedSize === v.value;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className={`filter-chip ${isSelected ? 'filter-chip--active' : ''}`}
                      onClick={() => {
                        setSelectedSize(v.value);
                        setSelectedVariant(v);
                      }}
                      title={`Size ${v.value}`}
                    >
                      <span className="filter-chip__size-text">{v.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions inline */}
          <div className="product-option product-option--quantity-and-actions">
            <span className="product-option__label">Quantity:</span>
            <div className="product-actions-inline">
              <div className="quantity-stepper-pill">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="stepper-val">{quantity}</span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn-pill btn-pill--cart"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
              >
                {isOutOfStock ? 'SOLD OUT' : 'ADD TO CART'}
              </button>

              {!isOutOfStock && (
                <button
                  type="button"
                  className="btn-pill btn-pill--buy"
                  onClick={handleBuyNow}
                >
                  BUY NOW
                </button>
              )}

              <button
                type="button"
                className={`btn-wishlist-circle ${isWishlisted ? 'is-active' : ''}`}
                onClick={handleToggleWishlist}
                title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-label="Wishlist"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={isWishlisted ? '#E11D48' : 'none'}
                  stroke={isWishlisted ? '#E11D48' : '#0F172A'}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Horizontal Row: Big Icon Top, Title Bottom (No Overlay) */}
          <div className="product-trust-row-big">
            <div className="product-trust-col">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <span>Express Delivery</span>
            </div>

            <div className="product-trust-col">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>Organic Quality</span>
            </div>

            <div className="product-trust-col">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
              </svg>
              <span>24/7 Support</span>
            </div>

            <div className="product-trust-col">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 4v6h6" />
                <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
              </svg>
              <span>7-Day Returns</span>
            </div>
          </div>

          <div className="divider" />

          {/* Description with Extra Feature Icons */}
          {product.description && (
            <div className="product-description-wrap">
              <h3 className="product-desc-title">Product Details &amp; Highlights</h3>
              <p className="product-description-text">{product.description}</p>

              {/* Extra Feature Icons Grid */}
              <div className="product-feature-icons-grid">
                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a16 16 0 0013.8 13.8l3.47.58a2 2 0 002.23-1.34L22 16a4 4 0 010-8l-1.62-4.54z" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>100% Premium Fabric</strong>
                    <span>Ultra-breathable &amp; luxury soft handfeel</span>
                  </div>
                </div>

                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>Authentic ByKAVY</strong>
                    <span>Hand-inspected luxury craftsmanship</span>
                  </div>
                </div>

                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>Quick 24-Hr Dispatch</strong>
                    <span>Express doorstep delivery with live tracking</span>
                  </div>
                </div>

                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>Pre-Shrunk &amp; Anti-Fade</strong>
                    <span>Zero shrinkage &amp; color retention after wash</span>
                  </div>
                </div>

                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <polyline points="1 20 1 14 7 14" />
                      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>Hassle-Free Size Exchange</strong>
                    <span>7 Days instant doorstep replacement</span>
                  </div>
                </div>

                <div className="product-feature-icon-item">
                  <div className="feature-icon-circle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                      <line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                  </div>
                  <div className="feature-icon-text">
                    <strong>Cash on Delivery (COD)</strong>
                    <span>Pay at your doorstep with Zero Risk</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 1. Related Products ("You May Also Like" FIRST) */}
      {related && related.length > 0 && (
        <section className="section related-products">
          <div className="section__header">
            <h2 className="section__title">You May Also Like</h2>
            <p className="section__subtitle">Explore similar items from this collection</p>
          </div>
          <div className="product-grid">
            {related.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* 2. Product FAQ Section (THEN FAQ) */}
      <section className="section product-faq-section">
        <div className="product-faq-container">
          <h2 className="product-faq-title">Product FAQ</h2>
          <div className="product-faq-list">
            {PRODUCT_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className={`product-faq-item ${activeFaq === idx ? 'product-faq-item--active' : ''}`}
                onClick={() => toggleFaq(idx)}
              >
                <div className="product-faq-question">
                  <h3>{faq.q}</h3>
                  <span className="product-faq-toggle">{activeFaq === idx ? '−' : '+'}</span>
                </div>
                {activeFaq === idx && (
                  <div className="product-faq-answer animate-fade-down">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="size-guide-modal-overlay" onClick={() => setShowSizeGuide(false)}>
          <div className="size-guide-modal" onClick={(e) => e.stopPropagation()}>
            <div className="size-guide-modal__header">
              <div>
                <h3>Size Guide & Measurements</h3>
                <p>Standard apparel dimensions in inches</p>
              </div>
              <button
                type="button"
                className="size-guide-modal__close"
                onClick={() => setShowSizeGuide(false)}
                aria-label="Close size guide"
              >
                ✕
              </button>
            </div>
            <div className="size-guide-modal__body">
              <table className="size-guide-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Bust / Chest (in)</th>
                    <th>Waist (in)</th>
                    <th>Hips (in)</th>
                    <th>Length (in)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={selectedSize === 'XS' ? 'active-size-row' : ''}>
                    <td><strong>XS</strong></td>
                    <td>32 - 34</td>
                    <td>26 - 28</td>
                    <td>34 - 36</td>
                    <td>38</td>
                  </tr>
                  <tr className={selectedSize === 'S' ? 'active-size-row' : ''}>
                    <td><strong>S</strong></td>
                    <td>34 - 36</td>
                    <td>28 - 30</td>
                    <td>36 - 38</td>
                    <td>39</td>
                  </tr>
                  <tr className={selectedSize === 'M' ? 'active-size-row' : ''}>
                    <td><strong>M</strong></td>
                    <td>36 - 38</td>
                    <td>30 - 32</td>
                    <td>38 - 40</td>
                    <td>40</td>
                  </tr>
                  <tr className={selectedSize === 'L' ? 'active-size-row' : ''}>
                    <td><strong>L</strong></td>
                    <td>38 - 40</td>
                    <td>32 - 34</td>
                    <td>40 - 42</td>
                    <td>41</td>
                  </tr>
                  <tr className={selectedSize === 'XL' ? 'active-size-row' : ''}>
                    <td><strong>XL</strong></td>
                    <td>40 - 42</td>
                    <td>34 - 36</td>
                    <td>42 - 44</td>
                    <td>42</td>
                  </tr>
                  <tr className={selectedSize === 'XXL' ? 'active-size-row' : ''}>
                    <td><strong>XXL</strong></td>
                    <td>42 - 44</td>
                    <td>36 - 38</td>
                    <td>44 - 46</td>
                    <td>43</td>
                  </tr>
                </tbody>
              </table>
              <div className="size-guide-modal__tips">
                <p>💡 <em>If you are between sizes, we recommend ordering one size up for a comfortable relaxed fit.</em></p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
