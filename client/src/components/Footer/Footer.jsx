import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import siteLogoWhite from '../../assets/logo-white.png';
import './Footer.css';

export default function Footer() {
  const { siteName } = useTheme();
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setNewsletterStatus('loading');
    setTimeout(() => {
      setNewsletterStatus('success');
      setEmail('');
      setTimeout(() => setNewsletterStatus('idle'), 4000);
    }, 600);
  };

  return (
    <footer className="site-footer" role="contentinfo">

      {/* ─── 1. Newsletter Banner ─── */}
      <div className="newsletter-banner">
        <div className="newsletter-banner__left">
          <div className="newsletter-banner__icon-wrap">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.2"/>
              <polyline points="2,4 12,13 22,4" fill="none" stroke="#94a3b8" strokeWidth="1.4"/>
              <circle cx="18" cy="6" r="3" fill="#f97316"/>
              <circle cx="18" cy="6" r="1.5" fill="#fed7aa"/>
            </svg>
          </div>
          <div className="newsletter-banner__text">
            <h3 className="newsletter-banner__title">Subscribe to our Newsletter</h3>
            <p className="newsletter-banner__subtitle">Get the latest updates, offers and more.</p>
          </div>
        </div>

        <div className="newsletter-banner__right">
          <form className="newsletter-banner__form" onSubmit={handleNewsletterSubmit}>
            <div className="newsletter-banner__input-pill">
              <input
                type="email"
                className="newsletter-banner__input"
                placeholder="Your Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button
                type="submit"
                className="newsletter-banner__btn"
                disabled={newsletterStatus === 'loading'}
              >
                {newsletterStatus === 'loading' ? 'Sending…' : newsletterStatus === 'success' ? '✓ Done!' : (
                  <>Subscribe <span className="nl-send-arrow">➤</span></>
                )}
              </button>
            </div>
          </form>
          <div className="newsletter-banner__plane" aria-hidden="true">
            <svg width="68" height="52" viewBox="0 0 90 70" fill="none">
              <path d="M10 58 C 24 66, 48 64, 58 48 C 66 34, 54 24, 44 34 C 37 41, 44 54, 58 44 C 70 36, 76 24, 80 16"
                stroke="rgba(255,255,255,0.4)" strokeWidth="1.6" strokeDasharray="4 4" fill="none" strokeLinecap="round"/>
              <g transform="translate(54,2) rotate(12) scale(0.92)">
                <polygon points="26,2 3,18 13,20" fill="#f8fafc"/>
                <polygon points="26,2 13,20 18,27" fill="#cbd5e1"/>
                <polygon points="26,2 18,27 27,24" fill="#ffffff"/>
                <polygon points="13,20 15,25 18,27" fill="#94a3b8"/>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* ─── 2. Shop Smarter. Live Better. Trust Section ─── */}
      <div className="footer-trust">
        <div className="footer-trust__header">
          <div className="gaming-title-badge gaming-title-badge--center">
            <span className="badge-slash">/</span>
            <h3 className="badge-text">SHOP SMARTER. LIVE BETTER.</h3>
            <div className="badge-trail-line" />
          </div>
          <p className="footer-trust__subtitle">Your one-stop destination for the latest fashion trends.</p>
        </div>

        <div className="footer-trust__grid">

          {/* Free Shipping — 3D Truck */}
          <div className="footer-trust__item trust-slide" style={{"--delay":"0s"}}>
            <div className="trust-icon-wrap">
              <svg viewBox="0 0 100 80" width="90" height="72" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="t3dTrailer" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb923c"/>
                    <stop offset="50%" stopColor="#f97316"/>
                    <stop offset="100%" stopColor="#c2410c"/>
                  </linearGradient>
                  <linearGradient id="t3dTrailerTop" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fdba74"/>
                    <stop offset="100%" stopColor="#fb923c"/>
                  </linearGradient>
                  <linearGradient id="t3dCab" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60a5fa"/>
                    <stop offset="50%" stopColor="#3b82f6"/>
                    <stop offset="100%" stopColor="#1d4ed8"/>
                  </linearGradient>
                  <linearGradient id="t3dWindow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#bfdbfe"/>
                    <stop offset="100%" stopColor="#93c5fd"/>
                  </linearGradient>
                  <filter id="t3dSoft"><feGaussianBlur in="SourceGraphic" stdDeviation="0.5"/></filter>
                  <filter id="t3dShadow">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.25"/>
                  </filter>
                </defs>
                {/* Ground shadow */}
                <ellipse cx="45" cy="72" rx="42" ry="5" fill="rgba(0,0,0,0.08)"/>
                {/* Trailer body */}
                <rect x="2" y="22" width="55" height="40" rx="4" fill="url(#t3dTrailer)" filter="url(#t3dShadow)"/>
                {/* Trailer top highlight */}
                <rect x="2" y="22" width="55" height="14" rx="4" fill="url(#t3dTrailerTop)"/>
                <rect x="2" y="34" width="55" height="2" fill="rgba(255,255,255,0.08)"/>
                {/* Trailer panel lines */}
                <line x1="20" y1="24" x2="20" y2="60" stroke="rgba(194,65,12,0.3)" strokeWidth="0.8"/>
                <line x1="38" y1="24" x2="38" y2="60" stroke="rgba(194,65,12,0.3)" strokeWidth="0.8"/>
                {/* Top specular */}
                <rect x="4" y="23" width="51" height="5" rx="2" fill="rgba(255,255,255,0.2)"/>
                {/* FREE label */}
                <rect x="12" y="40" width="30" height="12" rx="3" fill="rgba(0,0,0,0.3)"/>
                <text x="27" y="50" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="9" fontWeight="900" fill="#ffffff" letterSpacing="0.08em">FREE</text>
                {/* Cab */}
                <rect x="57" y="32" width="34" height="30" rx="5" fill="url(#t3dCab)" filter="url(#t3dShadow)"/>
                {/* Cab top specular */}
                <rect x="58" y="33" width="32" height="6" rx="3" fill="rgba(255,255,255,0.18)"/>
                {/* Windshield */}
                <rect x="60" y="35" width="16" height="13" rx="3" fill="url(#t3dWindow)"/>
                <rect x="60" y="35" width="16" height="4" rx="2" fill="rgba(255,255,255,0.4)"/>
                {/* Headlight */}
                <rect x="82" y="43" width="7" height="6" rx="2" fill="#fbbf24"/>
                <rect x="83" y="44" width="5" height="2" rx="1" fill="#fef3c7"/>
                {/* Front bumper */}
                <rect x="82" y="56" width="8" height="4" rx="1.5" fill="#94a3b8"/>
                {/* Wheels with 3D depth */}
                <circle cx="18" cy="64" r="9" fill="#1e293b"/>
                <circle cx="18" cy="64" r="7" fill="#334155"/>
                <circle cx="18" cy="64" r="4" fill="#64748b"/>
                <circle cx="18" cy="64" r="2" fill="#94a3b8"/>
                <ellipse cx="18" cy="64" rx="1" ry="0.5" fill="#cbd5e1"/>
                <circle cx="74" cy="64" r="9" fill="#1e293b"/>
                <circle cx="74" cy="64" r="7" fill="#334155"/>
                <circle cx="74" cy="64" r="4" fill="#64748b"/>
                <circle cx="74" cy="64" r="2" fill="#94a3b8"/>
                <ellipse cx="74" cy="64" rx="1" ry="0.5" fill="#cbd5e1"/>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Free Shipping</h4>
            <p className="footer-trust__item-desc">On Orders Above ₹999</p>
          </div>

          {/* Easy Returns — 3D Recycling Arrows */}
          <div className="footer-trust__item trust-slide" style={{"--delay":"0.15s"}}>
            <div className="trust-icon-wrap">
              <svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="r3dArrow1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4ade80"/>
                    <stop offset="50%" stopColor="#22c55e"/>
                    <stop offset="100%" stopColor="#15803d"/>
                  </linearGradient>
                  <linearGradient id="r3dArrow2" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#86efac"/>
                    <stop offset="50%" stopColor="#4ade80"/>
                    <stop offset="100%" stopColor="#16a34a"/>
                  </linearGradient>
                  <linearGradient id="r3dArrow3" x1="0.5" y1="1" x2="0.5" y2="0">
                    <stop offset="0%" stopColor="#166534"/>
                    <stop offset="100%" stopColor="#22c55e"/>
                  </linearGradient>
                  <filter id="r3dShadow">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#15803d" floodOpacity="0.3"/>
                  </filter>
                  <filter id="r3dGlow">
                    <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#22c55e" floodOpacity="0.2"/>
                  </filter>
                </defs>
                {/* Outer glow ring */}
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(34,197,94,0.08)" strokeWidth="6"/>
                {/* Top right arrow */}
                <path d="M40 12 C55 12 66 22 66 36" fill="none" stroke="url(#r3dArrow1)" strokeWidth="8" strokeLinecap="round" filter="url(#r3dShadow)"/>
                {/* Top right highlight */}
                <path d="M42 13 C54 14 63 22 64 34" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round"/>
                <polygon points="66,22 68,40 54,32" fill="url(#r3dArrow1)"/>
                <polygon points="66,24 67,36 57,31" fill="rgba(255,255,255,0.15)"/>
                {/* Bottom left arrow */}
                <path d="M40 68 C25 68 14 58 14 44" fill="none" stroke="url(#r3dArrow2)" strokeWidth="8" strokeLinecap="round" filter="url(#r3dShadow)"/>
                <path d="M38 67 C26 66 17 58 16 46" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round"/>
                <polygon points="14,58 12,40 26,48" fill="url(#r3dArrow2)"/>
                <polygon points="14,56 13,44 23,47" fill="rgba(255,255,255,0.15)"/>
                {/* Center circle 3D */}
                <circle cx="40" cy="40" r="10" fill="url(#r3dArrow3)" filter="url(#r3dGlow)"/>
                <circle cx="40" cy="40" r="7" fill="#22c55e"/>
                <ellipse cx="40" cy="37" rx="5" ry="3" fill="rgba(255,255,255,0.25)"/>
                <circle cx="40" cy="40" r="3.5" fill="#166534"/>
                <circle cx="40" cy="40" r="2" fill="#22c55e"/>
                <ellipse cx="40" cy="39" rx="1.2" ry="0.8" fill="rgba(255,255,255,0.4)"/>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Easy Returns</h4>
            <p className="footer-trust__item-desc">Within 7 Days</p>
          </div>

          {/* Secure Payments — 3D Shield */}
          <div className="footer-trust__item trust-slide" style={{"--delay":"0.3s"}}>
            <div className="trust-icon-wrap">
              <svg viewBox="0 0 80 90" width="72" height="82" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="s3dOuter" x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stopColor="#fbbf24"/>
                    <stop offset="30%" stopColor="#d97706"/>
                    <stop offset="100%" stopColor="#78350f"/>
                  </linearGradient>
                  <linearGradient id="s3dInner" x1="0.3" y1="0" x2="0.7" y2="1">
                    <stop offset="0%" stopColor="#60a5fa"/>
                    <stop offset="30%" stopColor="#3b82f6"/>
                    <stop offset="100%" stopColor="#1e3a8a"/>
                  </linearGradient>
                  <linearGradient id="s3dShine" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.35)"/>
                    <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
                  </linearGradient>
                  <filter id="s3dShadow">
                    <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#78350f" floodOpacity="0.35"/>
                  </filter>
                </defs>
                {/* Ground shadow */}
                <ellipse cx="40" cy="86" rx="26" ry="4" fill="rgba(0,0,0,0.06)"/>
                {/* Outer shield — gold border */}
                <path d="M40 4 L72 18 L72 46 C72 66 56 78 40 84 C24 78 8 66 8 46 L8 18 Z" fill="url(#s3dOuter)" filter="url(#s3dShadow)"/>
                {/* Gold edge highlight */}
                <path d="M40 6 L70 19 L70 22 C60 18 50 15 40 15 Z" fill="rgba(255,255,255,0.2)"/>
                {/* Inner shield — blue */}
                <path d="M40 12 L64 23 L64 46 C64 62 52 72 40 78 C28 72 16 62 16 46 L16 23 Z" fill="url(#s3dInner)"/>
                {/* Blue shine */}
                <path d="M40 14 L62 24 L62 30 C52 26 44 22 40 22 Z" fill="url(#s3dShine)"/>
                {/* Left edge bevel */}
                <path d="M16 24 L18 25 L18 46 C18 60 28 70 40 76 L40 78 C28 72 16 62 16 46 Z" fill="rgba(0,0,0,0.12)"/>
                {/* Checkmark */}
                <polyline points="27,46 36,56 56,34" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="27,44 36,54 56,32" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                {/* Green verified badge */}
                <circle cx="62" cy="18" r="12" fill="#15803d" stroke="#ffffff" strokeWidth="2.5"/>
                <circle cx="62" cy="18" r="10" fill="#22c55e"/>
                <ellipse cx="62" cy="15" rx="6" ry="3.5" fill="rgba(255,255,255,0.2)"/>
                <polyline points="57,18 60.5,22 68,13" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Secure Payments</h4>
            <p className="footer-trust__item-desc">100% Safe</p>
          </div>

          {/* 24/7 Support — 3D Headset */}
          <div className="footer-trust__item trust-slide" style={{"--delay":"0.45s"}}>
            <div className="trust-icon-wrap">
              <svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="h3dArc" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fdba74"/>
                    <stop offset="50%" stopColor="#f97316"/>
                    <stop offset="100%" stopColor="#c2410c"/>
                  </linearGradient>
                  <linearGradient id="h3dCupL" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb923c"/>
                    <stop offset="50%" stopColor="#f97316"/>
                    <stop offset="100%" stopColor="#c2410c"/>
                  </linearGradient>
                  <linearGradient id="h3dCupInner" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fed7aa"/>
                    <stop offset="100%" stopColor="#fdba74"/>
                  </linearGradient>
                  <linearGradient id="h3dMic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6b7280"/>
                    <stop offset="100%" stopColor="#374151"/>
                  </linearGradient>
                  <filter id="h3dShadow">
                    <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#c2410c" floodOpacity="0.25"/>
                  </filter>
                </defs>
                {/* Ground shadow */}
                <ellipse cx="40" cy="74" rx="22" ry="4" fill="rgba(0,0,0,0.06)"/>
                {/* Head arc — 3D thick */}
                <path d="M14 42 C14 22 25 8 40 8 C55 8 66 22 66 42" fill="none" stroke="url(#h3dArc)" strokeWidth="7" strokeLinecap="round" filter="url(#h3dShadow)"/>
                {/* Arc highlight */}
                <path d="M16 40 C16 22 27 10 40 10 C53 10 64 22 64 40" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinecap="round"/>
                {/* Left ear cup — outer */}
                <rect x="6" y="38" width="14" height="24" rx="7" fill="url(#h3dCupL)" filter="url(#h3dShadow)"/>
                <rect x="6" y="38" width="14" height="6" rx="4" fill="rgba(255,255,255,0.15)"/>
                {/* Left ear cup — inner pad */}
                <rect x="9" y="42" width="8" height="16" rx="4" fill="url(#h3dCupInner)"/>
                <rect x="10" y="43" width="6" height="4" rx="2" fill="rgba(255,255,255,0.3)"/>
                {/* Right ear cup — outer */}
                <rect x="60" y="38" width="14" height="24" rx="7" fill="url(#h3dCupL)" filter="url(#h3dShadow)"/>
                <rect x="60" y="38" width="14" height="6" rx="4" fill="rgba(255,255,255,0.15)"/>
                {/* Right ear cup — inner pad */}
                <rect x="63" y="42" width="8" height="16" rx="4" fill="url(#h3dCupInner)"/>
                <rect x="64" y="43" width="6" height="4" rx="2" fill="rgba(255,255,255,0.3)"/>
                {/* Mic arm */}
                <path d="M20 60 Q20 72 38 72" fill="none" stroke="url(#h3dMic)" strokeWidth="3.5" strokeLinecap="round"/>
                <path d="M21 59 Q22 70 37 71" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeLinecap="round"/>
                {/* Mic head */}
                <rect x="34" y="68" width="10" height="8" rx="4" fill="url(#h3dMic)"/>
                <rect x="35" y="69" width="8" height="3" rx="1.5" fill="#9ca3af"/>
                <rect x="36" y="69.5" width="6" height="1.5" rx="0.75" fill="rgba(255,255,255,0.2)"/>
                {/* Mic grille dots */}
                <circle cx="37" cy="73" r="0.6" fill="#6b7280"/>
                <circle cx="39" cy="73" r="0.6" fill="#6b7280"/>
                <circle cx="41" cy="73" r="0.6" fill="#6b7280"/>
                {/* Online badge — 3D */}
                <circle cx="62" cy="14" r="12" fill="#15803d" stroke="#ffffff" strokeWidth="2.5"/>
                <circle cx="62" cy="14" r="10" fill="#22c55e"/>
                <ellipse cx="62" cy="11" rx="6" ry="3.5" fill="rgba(255,255,255,0.2)"/>
                <polyline points="57,14 60.5,18 68,9" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">24/7 Support</h4>
            <p className="footer-trust__item-desc">Always Here</p>
          </div>

        </div>
      </div>

      {/* ─── 3. Main 5-Column Footer ─── */}
      <div className="footer-main-wrapper">
        <div className="container">
          <div className="footer-main">

            {/* Col 1: Brand */}
            <div className="footer-main__col footer-main__col--brand">
              <Link to="/" className="footer-logo">
                <img src={siteLogoWhite} alt="ByKAVY.in" className="footer-logo-img" />
              </Link>
              <p className="footer-brand__tagline">
                Fashion that speaks your style. Shop the latest trends from Surat, delivered across India.
              </p>
              <div className="footer-social">
                <a href="https://instagram.com/bykavy" target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Instagram">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a href="https://facebook.com/bykavy" target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Facebook">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a href="https://youtube.com/@bykavy" target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="YouTube">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#000000" />
                  </svg>
                </a>
                <a href="https://pinterest.com/bykavy" target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Pinterest">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12c0 4.25 2.67 7.87 6.42 9.31-.09-.78-.17-1.99.04-2.84.18-.78 1.2-5.1 1.2-5.1s-.31-.61-.31-1.51c0-1.42.82-2.48 1.84-2.48.87 0 1.29.65 1.29 1.43 0 .87-.56 2.18-.84 3.39-.24 1.01.5 1.83 1.49 1.83 1.79 0 3.17-1.89 3.17-4.61 0-2.41-1.73-4.1-4.21-4.1-2.87 0-4.55 2.15-4.55 4.37 0 .87.33 1.79.75 2.3.08.1.09.19.07.29l-.28 1.13c-.04.19-.15.23-.35.14-1.31-.61-2.13-2.53-2.13-4.07 0-3.31 2.41-6.36 6.94-6.36 3.65 0 6.48 2.6 6.48 6.07 0 3.62-2.28 6.53-5.45 6.53-1.06 0-2.06-.55-2.4-1.2l-.65 2.49c-.24.91-.88 2.05-1.32 2.74.99.31 2.04.47 3.13.47 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                  </svg>
                </a>
              </div>
              <div className="footer-store-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                Surat, Gujarat, India
              </div>
            </div>

            {/* Col 2: Shop */}
            <div className="footer-main__col">
              <h4 className="footer-col__title">Shop</h4>
              <ul className="footer-links">
                <li><Link to="/shop?category=men" className="footer-link">Men's Fashion</Link></li>
                <li><Link to="/shop?category=women" className="footer-link">Women's Fashion</Link></li>
                <li><Link to="/shop?category=t-shirts" className="footer-link">T-Shirts</Link></li>
                <li><Link to="/shop?category=shirts" className="footer-link">Shirts</Link></li>
                <li><Link to="/shop?category=jeans" className="footer-link">Jeans</Link></li>
                <li><Link to="/shop?category=dresses" className="footer-link">Dresses</Link></li>
                <li><Link to="/shop?category=accessories" className="footer-link">Accessories</Link></li>
                <li><Link to="/collections" className="footer-link">Collections</Link></li>
              </ul>
            </div>

            {/* Col 3: Quick Links */}
            <div className="footer-main__col">
              <h4 className="footer-col__title">Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/" className="footer-link">Home</Link></li>
                <li><Link to="/shop" className="footer-link">Shop All</Link></li>
                <li><Link to="/collections" className="footer-link">Collections</Link></li>
                <li><Link to="/page/about" className="footer-link">About Us</Link></li>
                <li><Link to="/contact" className="footer-link">Contact</Link></li>
                <li><Link to="/page/faqs" className="footer-link">FAQs</Link></li>
                <li><Link to="/page/track-order" className="footer-link">Track Order</Link></li>
              </ul>
            </div>

            {/* Col 4: Customer Care */}
            <div className="footer-main__col">
              <h4 className="footer-col__title">Customer Care</h4>
              <ul className="footer-links">
                <li><Link to="/page/shipping-policy" className="footer-link">Shipping Policy</Link></li>
                <li><Link to="/page/refund-policy" className="footer-link">Return & Refund</Link></li>
                <li><Link to="/page/privacy-policy" className="footer-link">Privacy Policy</Link></li>
                <li><Link to="/page/terms-and-conditions" className="footer-link">Terms & Conditions</Link></li>
                <li><Link to="/page/faqs" className="footer-link">Help Center</Link></li>
              </ul>
            </div>

            {/* Col 5: Contact */}
            <div className="footer-main__col">
              <h4 className="footer-col__title">Contact Us</h4>
              <ul className="footer-contact">
                <li className="footer-contact__item">
                  <div className="footer-contact__icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div className="footer-contact__info">
                    <span className="footer-contact__label">Phone / WhatsApp</span>
                    <span className="footer-contact__value">
                      <a href="tel:+919876543210">+91 98765 43210</a>
                    </span>
                  </div>
                </li>
                <li className="footer-contact__item">
                  <div className="footer-contact__icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div className="footer-contact__info">
                    <span className="footer-contact__label">Email Support</span>
                    <span className="footer-contact__value">
                      <a href="mailto:support@bykavy.in">support@bykavy.in</a>
                    </span>
                  </div>
                </li>
                <li className="footer-contact__item">
                  <div className="footer-contact__icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div className="footer-contact__info">
                    <span className="footer-contact__label">Support Hours</span>
                    <span className="footer-contact__value">Mon–Sat, 10AM–7PM IST</span>
                  </div>
                </li>
                <li className="footer-contact__item">
                  <div className="footer-contact__icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div className="footer-contact__info">
                    <span className="footer-contact__label">Our Store</span>
                    <span className="footer-contact__value">Surat, Gujarat — 395006</span>
                  </div>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* ─── 4. Bottom Bar ─── */}
      <div className="footer-bottom-wrapper">
        <div className="container">
          <div className="footer-bottom">
            <p className="footer-copyright">
              © {new Date().getFullYear()} <span>ByKAVY.in</span>. All Rights Reserved. Made with ♥ in Surat, India.
            </p>

            <div className="footer-bottom-links">
              <Link to="/page/privacy-policy" className="footer-bottom-link">Privacy</Link>
              <Link to="/page/terms-and-conditions" className="footer-bottom-link">Terms</Link>
              <Link to="/page/refund-policy" className="footer-bottom-link">Returns</Link>
            </div>

            <div className="footer-payments">
              {/* Visa */}
              <span className="payment-badge" title="Visa">
                <svg width="38" height="22" viewBox="0 0 38 24" fill="none">
                  <rect width="38" height="24" rx="4" fill="#1a1a2e" stroke="rgba(255,255,255,0.15)" />
                  <path d="M15.5 16.5L17.5 7.5H19.8L17.8 16.5H15.5Z" fill="#ffffff" />
                  <path d="M25.2 7.7C24.7 7.5 24 7.3 23.1 7.3C20.8 7.3 19.2 8.5 19.2 10.2C19.2 11.5 20.3 12.2 21.2 12.6C22.1 13 22.4 13.3 22.4 13.7C22.4 14.3 21.7 14.6 21 14.6C20.1 14.6 19.6 14.4 18.9 14.1L18.6 13.9L18.3 15.6C18.8 15.8 19.8 16 20.8 16C23.3 16 24.9 14.8 24.9 12.9C24.9 11.3 23.8 10.6 22.8 10.1C22 9.7 21.6 9.4 21.6 9C21.6 8.6 22.1 8.3 22.8 8.3C23.5 8.3 24.1 8.4 24.6 8.7L24.8 8.8L25.2 7.7Z" fill="#ffffff" />
                  <path d="M28.5 7.5H26.7C26.1 7.5 25.7 7.7 25.4 8.3L21.7 16.5H24.1L24.6 15.1H27.5L27.8 16.5H30L28.5 7.5ZM25.2 13.4C25.4 12.8 26.2 10.5 26.2 10.5C26.2 10.5 26.4 10 26.5 9.7L26.7 10.5C26.7 10.5 27.2 12.7 27.3 13.4H25.2Z" fill="#ffffff" />
                  <path d="M13.6 7.5L11.4 13.7L11.2 12.4C10.7 10.9 9.5 9.4 8 8.6L10.1 16.5H12.5L16.2 7.5H13.6Z" fill="#ffffff" />
                  <path d="M9.8 7.5H6L6 7.7C8.9 8.4 11 10.5 11.2 12.4L10.1 7.5H9.8Z" fill="#F7B600" />
                </svg>
              </span>

              {/* Mastercard */}
              <span className="payment-badge" title="Mastercard">
                <svg width="38" height="22" viewBox="0 0 38 24" fill="none">
                  <rect width="38" height="24" rx="4" fill="#1a1a2e" stroke="rgba(255,255,255,0.15)" />
                  <circle cx="15" cy="12" r="6" fill="#EB001B" />
                  <circle cx="23" cy="12" r="6" fill="#F79E1B" fillOpacity="0.85" />
                </svg>
              </span>

              {/* RuPay */}
              <span className="payment-badge" title="RuPay">
                <svg width="42" height="22" viewBox="0 0 46 24" fill="none">
                  <rect width="46" height="24" rx="4" fill="#1a1a2e" stroke="rgba(255,255,255,0.15)" />
                  <text x="5" y="16" fontFamily="sans-serif" fontSize="10" fontWeight="800" fill="#22c55e">Ru</text>
                  <text x="21" y="16" fontFamily="sans-serif" fontSize="10" fontWeight="800" fill="#60a5fa">Pay</text>
                  <polygon points="40,9 43,12 40,15" fill="#f97316" />
                </svg>
              </span>

              {/* UPI */}
              <span className="payment-badge" title="UPI">
                <svg width="38" height="22" viewBox="0 0 38 24" fill="none">
                  <rect width="38" height="24" rx="4" fill="#1a1a2e" stroke="rgba(255,255,255,0.15)" />
                  <path d="M19 6L24 12H21V18H17V12H14L19 6Z" fill="#22c55e" />
                  <text x="8" y="21" fontFamily="sans-serif" fontSize="7" fontWeight="800" fill="rgba(255,255,255,0.7)">UPI</text>
                </svg>
              </span>

              {/* COD */}
              <span className="payment-badge" title="Cash on Delivery">
                <svg width="42" height="22" viewBox="0 0 46 24" fill="none">
                  <rect width="46" height="24" rx="4" fill="#1a1a2e" stroke="rgba(255,255,255,0.15)" />
                  <text x="5" y="16" fontFamily="sans-serif" fontSize="8" fontWeight="800" fill="#fbbf24">COD</text>
                  <circle cx="38" cy="12" r="5" fill="#fbbf24" opacity="0.3"/>
                  <text x="36" y="15" fontFamily="sans-serif" fontSize="8" fontWeight="900" fill="#fbbf24">₹</text>
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}
