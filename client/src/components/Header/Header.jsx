import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import SearchBar from '../SearchBar/SearchBar';
import MobileNav from './MobileNav';
import MegaMenu from './MegaMenu';
import './Header.css';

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
    id: 'gaming',
    label: 'GAMING PCS',
    path: '/shop?category=gaming',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="4" />
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <circle cx="15.5" cy="10.5" r="1" fill="currentColor" />
        <circle cx="17.5" cy="13.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'build',
    label: 'BUILD YOUR PC',
    path: '/shop?action=custom-build',
    isSpecialButton: true,
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="14" x2="23" y2="14" />
        <line x1="1" y1="9" x2="4" y2="9" />
        <line x1="1" y1="14" x2="4" y2="14" />
      </svg>
    ),
  },
  {
    id: 'sell',
    label: 'SELL PARTS',
    path: '/page/sell-parts',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    ),
  },
  {
    id: 'contact',
    label: 'CONTACT',
    path: '/page/contact',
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
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  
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
          <span>Free shipping on orders above Rs. 50,000</span>
          <span className="notice-divider">|</span>
          <span>Delivery across India</span>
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
            <div className="logo-badge">
              <div className="logo-mascot">
                <svg viewBox="0 0 100 100" className="mascot-svg">
                  <defs>
                    <linearGradient id="bwMascotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#111827" />
                      <stop offset="100%" stopColor="#000000" />
                    </linearGradient>
                  </defs>
                  {/* Modern monochrome pixels */}
                  <rect x="8" y="44" width="8" height="8" fill="#111827" opacity="0.7" />
                  <rect x="18" y="24" width="7" height="7" fill="#374151" />
                  <rect x="12" y="68" width="6" height="6" fill="#111827" opacity="0.5" />
                  <rect x="4" y="32" width="6" height="6" fill="#000000" />
                  
                  {/* Pacman / Tech Head shape */}
                  <path
                    d="M 52 14 A 36 36 0 1 0 78 72 L 54 50 L 84 34 A 36 36 0 0 0 52 14 Z"
                    fill="url(#bwMascotGrad)"
                  />
                  <circle cx="48" cy="32" r="5" fill="#ffffff" />
                  
                  {/* Tech chip in mouth */}
                  <rect x="62" y="38" width="26" height="20" rx="3" fill="#1f2937" stroke="#e5e7eb" strokeWidth="2" />
                  <circle cx="68" cy="48" r="3" fill="#ffffff" />
                  <circle cx="78" cy="48" r="3" fill="#ffffff" />
                  <rect x="86" y="42" width="4" height="3" fill="#000000" />
                  <rect x="86" y="51" width="4" height="3" fill="#000000" />
                </svg>
              </div>

              <div className="logo-text-block">
                <span className="logo-subline">STORE BY KAVY</span>
                <span className="logo-title">
                  ByKAVY<span className="logo-title-accent">.in</span>
                </span>
                <div className="logo-pixel-trail" />
              </div>
            </div>
          </Link>

          {/* 6 DESKTOP NAVIGATION BUTTONS */}
          <nav className="navbar-nav-links" role="navigation" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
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
              to="/page/track-order"
              className="navbar-icon-btn"
              title="Delivery Status"
              aria-label="Delivery Tracking"
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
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
              to="/login"
              className="navbar-icon-btn"
              aria-label="Account"
              id="header-account-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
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
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="6" width="20" height="12" rx="2" />
                      <circle cx="12" cy="12" r="2" />
                      <path d="M6 12h.01M18 12h.01" />
                    </svg>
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
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2L4 14H10L8 22L20 8H13L16 2H12Z" fill="#111827" />
                    </svg>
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
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#111827">
                      <path d="M13.976 1.583L4.254 12.012h5.77L6.48 22.417 19.746 9.988h-5.77l3.544-8.405h-3.544z" />
                    </svg>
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
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="5" width="20" height="14" rx="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                      <line x1="6" y1="15" x2="10" y2="15" />
                    </svg>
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

          {/* EXPRESS DELIVERY PILL BAR */}
          <div className="navbar-delivery-bar">
            <div className="navbar-delivery-container">
              <div className="delivery-pill-box">
                <div className="delivery-pill-left">
                  <div className="delivery-truck-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="3" width="15" height="13" />
                      <polygon points="16 8 20 8 23 11 23 16 16 16" />
                      <circle cx="5.5" cy="18.5" r="2.5" />
                      <circle cx="18.5" cy="18.5" r="2.5" />
                    </svg>
                  </div>
                  <strong className="delivery-headline">EXPRESS DELIVERY IN DELHI NCR</strong>
                  <span className="delivery-timing">Delivered within 48 hours • Mon–Fri</span>
                </div>
                <div className="delivery-pill-right">
                  <span className="delivery-cities">Delhi • Gurugram • Noida • Ghaziabad</span>
                  <span className="delivery-arrow">→</span>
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
