import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';
import { api } from '../../utils/api';
import SearchBar from '../SearchBar/SearchBar';
import MobileNav from './MobileNav';
import MegaMenu from './MegaMenu';
import './Header.css';
import siteLogo from '../../Assets/logo.png';
import trustCod from '../../Assets/trust-cod.png';
import trustUpi from '../../Assets/trust-upi.png';
import trustRazorpay from '../../Assets/trust-razorpay.png';
import trustCards from '../../Assets/trust-cards.png';

// 6 navigation buttons
const NAV_LINKS = [
  {
    id: 'home',
    label: 'HOME',
    path: '/',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'shop',
    label: 'SHOP ALL',
    path: '/shop',
    hasMega: true,
    hasDropdown: true,
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: 'collection',
    label: 'COLLECTION',
    path: '/collections',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="7" height="9" rx="1" />
        <rect x="13" y="3" width="9" height="5" rx="1" />
        <rect x="13" y="12" width="9" height="9" rx="1" />
        <rect x="2" y="16" width="7" height="5" rx="1" />
      </svg>
    ),
  },
  {
    id: 'mans',
    label: 'MEN',
    path: '/shop?category=men',
    isSpecialButton: true,
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10" cy="10" r="7" />
        <line x1="15" y1="15" x2="22" y2="22" />
        <line x1="18" y1="22" x2="22" y2="22" />
        <line x1="22" y1="18" x2="22" y2="22" />
      </svg>
    ),
  },
  {
    id: 'womans',
    label: 'WOMEN',
    path: '/shop?category=women',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="7" />
        <line x1="12" y1="15" x2="12" y2="22" />
        <line x1="9" y1="19" x2="15" y2="19" />
      </svg>
    ),
  },
  {
    id: 'contact',
    label: 'CONTACT',
    path: '/contact',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
];

export default function Header() {
  const { itemCount, toggleCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { getSetting } = useTheme();
  const { wishlistCount } = useWishlist();
  const location = useLocation();

  const freeShippingThreshold = Number(getSetting('shipping', 'free_shipping_threshold', '1999')).toLocaleString('en-IN');
  const annoEnabled = getSetting('announcement', 'announcement_enabled', '0') === '1';
  const annoText = getSetting('announcement', 'announcement_text', '');
  const annoLink = getSetting('announcement', 'announcement_link', '');

  const accountLink = isAuthenticated
    ? (user?.role === 'admin' ? '/kavy-admin-x7' : '/account')
    : '/login';

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  // Fetch real categories for MegaMenu
  useEffect(() => {
    api.get('/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => { });
  }, []);

  // Hover & 2-second timeout state for bottom pill bars
  const [bottomBarsVisible, setBottomBarsVisible] = useState(false);
  const hideTimerRef = useRef(null);
  const megaTimerRef = useRef(null);

  const isHomePage = location.pathname === '/';

  // Sticky navbar shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close drawers on route change
  useEffect(() => {
    setMobileNavOpen(false);
    setSearchOpen(false);
    setMegaMenuOpen(false);
    setBottomBarsVisible(false);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  }, [location.pathname]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const handleHeaderMouseEnter = () => {
    if (!isHomePage) return;
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setBottomBarsVisible(true);
  };

  const handleHeaderMouseLeave = () => {
    if (!isHomePage) return;
    // Hide precisely after 2 seconds
    hideTimerRef.current = setTimeout(() => {
      setBottomBarsVisible(false);
    }, 2000);
  };

  const handleMegaEnter = () => {
    clearTimeout(megaTimerRef.current);
    setMegaMenuOpen(true);
  };

  const handleMegaLeave = () => {
    megaTimerRef.current = setTimeout(() => setMegaMenuOpen(false), 160);
  };

  return (
    <header
      className="site-header-block"
      role="banner"
      onMouseEnter={handleHeaderMouseEnter}
      onMouseLeave={handleHeaderMouseLeave}
    >
      {/* ─── 1. TOP NOTICE STRIP (White & Black Theme) ─── */}
      <div className="top-notice-strip">
        <div className="top-notice-content">
          {annoEnabled && annoText ? (
            annoLink ? (
              <Link to={annoLink} style={{ color: 'inherit', textDecoration: 'none' }}>{annoText}</Link>
            ) : (
              <span>{annoText}</span>
            )
          ) : (
            <>
              <span>Free shipping on orders above Rs. {freeShippingThreshold}</span>
              <span className="notice-divider">|</span>
              <span>Delivery across India</span>
            </>
          )}
        </div>
      </div>

      {/* ─── 2. STICKY MAIN NAVBAR (White & Black) ─── */}
      <div className={`navbar-main-sticky ${scrolled ? 'navbar-main-sticky--scrolled' : ''}`}>
        <div className="navbar-container">
          {/* Mobile hamburger */}
          <button
            className="navbar-hamburger"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            id="header-hamburger"
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>

          {/* BRAND LOGO DESIGN: ByKAVY.in */}
          <Link to="/" className="navbar-logo" id="header-logo" aria-label="ByKAVY.in">
            <img src={siteLogo} alt="ByKAVY.in - Store By Kavy" className="navbar-logo-img" />
          </Link>

          {/* 6 DESKTOP NAVIGATION BUTTONS */}
          <nav className="navbar-nav-links" role="navigation" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = link.path.includes('?')
                ? location.pathname + location.search === link.path
                : location.pathname === link.path && !location.search;
              if (link.isSpecialButton) {
                return (
                  <Link
                    key={link.id}
                    to={link.path}
                    className="nav-btn-special"
                  >
                    <span className="nav-btn-icon">{link.icon}</span>
                    <span className="nav-btn-text">{link.label}</span>
                    <span className="nav-special-glow" />
                  </Link>
                );
              }

              return (
                <div
                  key={link.id}
                  onMouseEnter={() => link.hasMega && handleMegaEnter()}
                  onMouseLeave={() => link.hasMega && handleMegaLeave()}
                  className="nav-item-wrapper"
                >
                  <Link
                    to={link.path}
                    className={`nav-btn-standard ${isActive ? 'nav-btn-standard--active' : ''}`}
                  >
                    <span className="nav-btn-icon">{link.icon}</span>
                    <span className="nav-btn-text">{link.label}</span>
                    {link.hasDropdown && (
                      <svg
                        className="nav-btn-arrow"
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    )}
                    <span className="nav-hover-bar" />
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* RIGHT ACTION ICONS */}
          <div className="navbar-actions">
            <Link
              to="/track-order"
              className="navbar-icon-btn"
              title="Track Order"
              aria-label="Track Order"
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </Link>

            <Link
              to="/wishlist"
              className="navbar-icon-btn navbar-cart-btn"
              title="Wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              id="header-wishlist-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && (
                <span className="navbar-cart-badge">{wishlistCount}</span>
              )}
            </Link>

            <button
              className="navbar-icon-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search"
              id="header-search-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>

            <Link
              to={accountLink}
              className={`navbar-icon-btn ${isAuthenticated ? 'navbar-icon-btn--logged-in' : ''}`}
              aria-label={isAuthenticated ? `Account (${user?.first_name || 'My Account'})` : 'Account'}
              title={isAuthenticated ? `Logged in as ${user?.first_name || user?.email}` : 'Sign In / Register'}
              id="header-account-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {isAuthenticated && (
                <span className="navbar-account-dot" />
              )}
            </Link>

            <button
              className="navbar-icon-btn navbar-cart-btn"
              onClick={toggleCart}
              aria-label={`Cart (${itemCount} items)`}
              id="header-cart-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              {itemCount > 0 && (
                <span className="navbar-cart-badge">{itemCount}</span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar Dropdown */}
        <SearchBar isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Mega Menu Dropdown */}
        <MegaMenu
          isOpen={megaMenuOpen}
          onClose={() => setMegaMenuOpen(false)}
          categories={categories}
          onMouseEnter={handleMegaEnter}
          onMouseLeave={handleMegaLeave}
        />
      </div>

      {/* ─── 3 & 4. BOTTOM PILL SECTIONS (HOME PAGE ONLY & HOVER WITH 2-SEC DELAY) ─── */}
      {isHomePage && (
        <div className={`navbar-bottom-hover-zone ${bottomBarsVisible ? 'is-visible' : ''}`}>
          {/* PAYMENT & TRUST PILL BAR */}
          <div className="navbar-features-bar">
            <div className="navbar-features-container">
              <div className="features-pill-box">
                {/* Item 1: COD Available */}
                <div className="feature-pill-item">
                  <div className="feature-pill-icon icon-emi">
                    <img src={trustCod} alt="COD Available" className="trust-icon-img" />
                  </div>
                  <div className="feature-pill-text">
                    <span className="feature-title">COD Available</span>
                    <span className="feature-sub">Cash on Delivery</span>
                  </div>
                </div>

                <div className="pill-separator" />

                {/* Item 2: UPI Accepted */}
                <div className="feature-pill-item">
                  <div className="feature-pill-icon icon-upi">
                    <img src={trustUpi} alt="UPI Accepted" className="trust-icon-img" />
                  </div>
                  <div className="feature-pill-text">
                    <span className="feature-title">UPI Accepted</span>
                    <span className="feature-sub">Pay via GPay, PhonePe, Paytm &amp; more</span>
                  </div>
                </div>

                <div className="pill-separator" />

                {/* Item 3: Razorpay Supported */}
                <div className="feature-pill-item">
                  <div className="feature-pill-icon icon-razorpay">
                    <img src={trustRazorpay} alt="Razorpay Supported" className="trust-icon-img" />
                  </div>
                  <div className="feature-pill-text">
                    <span className="feature-title">Razorpay Supported</span>
                    <span className="feature-sub">Secure &amp; Fast Payments</span>
                  </div>
                </div>

                <div className="pill-separator" />

                {/* Item 4: All Cards Accepted */}
                <div className="feature-pill-item">
                  <div className="feature-pill-icon icon-cards">
                    <img src={trustCards} alt="All Cards Accepted" className="trust-icon-img" />
                  </div>
                  <div className="feature-pill-text">
                    <span className="feature-title">All Cards Accepted</span>
                    <span className="feature-sub">Visa, MasterCard, RuPay &amp; more</span>
                  </div>
                </div>

                <div className="pill-separator" />

                {/* Item 5: 100% Secure Payments */}
                <div className="feature-pill-item">
                  <div className="feature-pill-icon icon-secure">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <polyline points="9 12 11 14 15 10" />
                    </svg>
                  </div>
                  <div className="feature-pill-text">
                    <span className="feature-title feature-title--green">100% Secure Payments</span>
                    <span className="feature-sub">PCI-DSS Compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        navLinks={NAV_LINKS}
      />
    </header>
  );
}
