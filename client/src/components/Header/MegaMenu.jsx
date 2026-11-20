import { Link } from 'react-router-dom';
import './MegaMenu.css';

// Category icons as inline SVGs
const CATEGORY_ICONS = {
  default: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  tshirt: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 001.09.74L6 9.5V21a1 1 0 001 1h10a1 1 0 001-1V9.5l2.05.5a1 1 0 001.09-.74l.58-3.57a2 2 0 00-1.34-2.23z" />
    </svg>
  ),
  pants: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2h12l2 7-5 1-1 12H10L9 10 4 9z" />
    </svg>
  ),
  jacket: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l2 13h16L22 7z" /><path d="M12 2v20M2 7l4 2M22 7l-4 2" />
    </svg>
  ),
  dress: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l-4 6 4 2 4-2-4-6zM8 8l-5 14h18L16 8" />
    </svg>
  ),
  shoes: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 18l2-8 6-2 4 4 7-2 1 8H2z" />
    </svg>
  ),
  bag: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),
};

// Assign icons to categories by index cycling
const CAT_ICON_LIST = [
  CATEGORY_ICONS.tshirt,
  CATEGORY_ICONS.pants,
  CATEGORY_ICONS.jacket,
  CATEGORY_ICONS.dress,
  CATEGORY_ICONS.shoes,
  CATEGORY_ICONS.bag,
];

const QUICK_LINKS = [
  { label: 'New Arrivals', path: '/shop?sort=newest', emoji: '✨' },
  { label: 'Best Sellers', path: '/shop?sort=bestsellers', emoji: '🔥' },
  { label: 'Sale & Offers', path: '/shop?sale=true', emoji: '🏷️' },
  { label: 'Under ₹999', path: '/shop?maxPrice=999', emoji: '💸' },
];

const COLLECTIONS = [
  { label: 'Summer 2026', path: '/shop?collection=summer-2026', color: '#f59e0b' },
  { label: 'Winter Essentials', path: '/shop?collection=winter-essentials', color: '#6366f1' },
  { label: 'Everyday Basics', path: '/shop?collection=everyday-basics', color: '#10b981' },
];

export default function MegaMenu({ categories = [], isOpen, onClose, onMouseEnter, onMouseLeave }) {
  if (!isOpen) return null;

  return (
    <div className="mm-overlay" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      <div className="mm-panel">
        {/* ── LEFT: Category Cards ── */}
        <div className="mm-section mm-section--categories">
          <p className="mm-label">Shop by Category</p>
          <div className="mm-cat-grid">
            {categories.slice(0, 6).map((cat, i) => (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                onClick={onClose}
                className="mm-cat-card"
              >
                <span className="mm-cat-icon">{CAT_ICON_LIST[i % CAT_ICON_LIST.length]}</span>
                <span className="mm-cat-name">{cat.name}</span>
                <span className="mm-cat-arrow">→</span>
              </Link>
            ))}
            {/* Fallback if no categories */}
            {categories.length === 0 && (
              <>
                {['T-Shirts', 'Pants', 'Jackets', 'Dresses', 'Shoes', 'Bags'].map((name, i) => (
                  <Link
                    key={name}
                    to="/shop"
                    onClick={onClose}
                    className="mm-cat-card"
                  >
                    <span className="mm-cat-icon">{CAT_ICON_LIST[i]}</span>
                    <span className="mm-cat-name">{name}</span>
                    <span className="mm-cat-arrow">→</span>
                  </Link>
                ))}
              </>
            )}
          </div>
        </div>

        {/* ── DIVIDER ── */}
        <div className="mm-divider" />

        {/* ── MIDDLE: Quick Links + Collections ── */}
        <div className="mm-section mm-section--middle">
          <div className="mm-quick-links">
            <p className="mm-label">Quick Shop</p>
            <ul className="mm-ql-list">
              {QUICK_LINKS.map((ql) => (
                <li key={ql.label}>
                  <Link to={ql.path} onClick={onClose} className="mm-ql-item">
                    <span className="mm-ql-emoji">{ql.emoji}</span>
                    <span className="mm-ql-text">{ql.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mm-collections">
            <p className="mm-label">Collections</p>
            <ul className="mm-col-list">
              {COLLECTIONS.map((col) => (
                <li key={col.label}>
                  <Link to={col.path} onClick={onClose} className="mm-col-item">
                    <span className="mm-col-dot" style={{ background: col.color }} />
                    <span>{col.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── DIVIDER ── */}
        <div className="mm-divider" />

        {/* ── RIGHT: Featured Banner ── */}
        <div className="mm-section mm-section--featured">
          <p className="mm-label">Featured</p>
          <div className="mm-banner">
            <img
              src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=400&fit=crop"
              alt="New Arrival - Organic Cotton Tees"
              className="mm-banner-img"
            />
            <div className="mm-banner-overlay">
              <span className="mm-banner-badge">New Arrival</span>
              <h5 className="mm-banner-title">Organic Cotton Tees</h5>
              <p className="mm-banner-sub">Premium comfort, everyday style</p>
              <Link to="/shop/t-shirts" onClick={onClose} className="mm-banner-btn">
                Shop Now →
              </Link>
            </div>
          </div>

          {/* Promo strip */}
          <div className="mm-promo-strip">
            <span className="mm-promo-icon">🚚</span>
            <span className="mm-promo-text">Free shipping on orders above <strong>₹1,999</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
