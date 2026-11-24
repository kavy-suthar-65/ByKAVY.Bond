import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../Toast/Toast';
import { api } from '../../utils/api';
import siteLogoWhite from '../../Assets/logo-white.png';
import featShippingImg from '../../Assets/features/feature-shipping.jpg';
import featReturnsImg from '../../Assets/features/feature-returns.jpg';
import featPaymentsImg from '../../Assets/features/feature-payments.jpg';
import featTrackingImg from '../../Assets/features/feature-tracking.jpg';
import featQualityImg from '../../Assets/features/feature-quality.jpg';
import featSupportImg from '../../Assets/features/feature-support.jpg';
import './Footer.css';

export default function Footer() {
  const { siteName, getSetting } = useTheme();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');

  const freeShippingThreshold = Number(getSetting('shipping', 'free_shipping_threshold', '1999')).toLocaleString('en-IN');
  const contactPhone = getSetting('general', 'contact_phone', '+91 98765 43210');
  const contactEmail = getSetting('general', 'contact_email', 'support@bykavy.bond');
  const storeAddress = getSetting('general', 'address', 'Surat, Gujarat — 395006');
  const instaUrl = getSetting('social', 'instagram_url', 'https://instagram.com/bykavy');
  const fbUrl = getSetting('social', 'facebook_url', 'https://facebook.com/bykavy');
  const ytUrl = getSetting('social', 'youtube_url', 'https://youtube.com/@bykavy');
  const pinUrl = getSetting('social', 'pinterest_url', 'https://pinterest.com/bykavy');

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setNewsletterStatus('loading');
    try {
      await api.post('/contact/newsletter', { email: email.trim() });
      setNewsletterStatus('success');
      toast.success('Subscribed to ByKAVY updates!');
      setEmail('');
      setTimeout(() => setNewsletterStatus('idle'), 4000);
    } catch (err) {
      setNewsletterStatus('idle');
      toast.error(err.message || 'Subscription failed');
    }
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

      {/* ─── 2. Shop Smarter. Live Better. — 6 Core Features Showcase ─── */}
      <section className="footer-trust" aria-label="ByKAVY Store Features">
        <div className="footer-trust__ambient" aria-hidden="true" />

        <div className="footer-trust__header">
          <div className="gaming-title-badge gaming-title-badge--center">
            <span className="badge-slash">/</span>
            <h3 className="badge-text">SHOP SMARTER. LIVE BETTER.</h3>
            <div className="badge-trail-line" />
          </div>
          <p className="footer-trust__subtitle">
            Everything built into <strong>ByKAVY.bond</strong> for effortless style, trusted checkout, and fast pan-India delivery.
          </p>
        </div>

        <div className="footer-trust__grid">

          {/* 1. Free & Fast Pan-India Shipping */}
          <article className="footer-trust__card footer-trust__card--shipping">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featShippingImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--shipping" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">PAN-INDIA DELIVERY</span>
              <span className="footer-trust__num">01</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--shipping" viewBox="0 0 110 86" width="96" height="76">
                <defs>
                  <linearGradient id="ft-ship-box" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fb923c" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                  <linearGradient id="ft-ship-cab" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                </defs>
                {/* Animated dashed road */}
                <line x1="6" y1="74" x2="104" y2="74" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
                <line className="ship-road-dash" x1="10" y1="74" x2="100" y2="74" stroke="#f97316" strokeWidth="2.5" strokeDasharray="8 10" strokeLinecap="round" />
                {/* Speed wind streaks */}
                <line className="ship-streak ship-streak--1" x1="4" y1="28" x2="18" y2="28" stroke="#fb923c" strokeWidth="2.5" strokeLinecap="round" />
                <line className="ship-streak ship-streak--2" x1="0" y1="38" x2="15" y2="38" stroke="#fdba74" strokeWidth="2" strokeLinecap="round" />
                <line className="ship-streak ship-streak--3" x1="6" y1="48" x2="18" y2="48" stroke="#fb923c" strokeWidth="2" strokeLinecap="round" />
                {/* Truck chassis */}
                <g className="ship-truck-body">
                  <rect x="20" y="20" width="48" height="38" rx="6" fill="url(#ft-ship-box)" />
                  <rect x="23" y="23" width="42" height="8" rx="3" fill="rgba(255,255,255,0.22)" />
                  <rect x="29" y="36" width="30" height="13" rx="3.5" fill="rgba(15,23,42,0.28)" />
                  <text x="44" y="46" textAnchor="middle" fontFamily="sans-serif" fontSize="8.5" fontWeight="900" fill="#ffffff" letterSpacing="0.08em">FREE</text>
                  <path d="M68 29 H86 C91 29 95 33 96 38 L98 52 C98 55 96 58 92 58 H68 Z" fill="url(#ft-ship-cab)" />
                  <path d="M72 33 H84 C87 33 89 35 90 38 L91 44 H72 Z" fill="#e0f2fe" />
                  <rect x="92" y="47" width="6" height="4.5" rx="1.5" fill="#fde047" />
                  <rect x="18" y="56" width="81" height="4" rx="2" fill="#334155" />
                </g>
                {/* Spinning wheels */}
                <g className="ship-wheel ship-wheel--rear">
                  <circle cx="36" cy="63" r="9.5" fill="#0f172a" />
                  <circle cx="36" cy="63" r="5" fill="#94a3b8" />
                  <line x1="36" y1="58" x2="36" y2="68" stroke="#0f172a" strokeWidth="1.6" />
                  <line x1="31" y1="63" x2="41" y2="63" stroke="#0f172a" strokeWidth="1.6" />
                </g>
                <g className="ship-wheel ship-wheel--front">
                  <circle cx="82" cy="63" r="9.5" fill="#0f172a" />
                  <circle cx="82" cy="63" r="5" fill="#94a3b8" />
                  <line x1="82" y1="58" x2="82" y2="68" stroke="#0f172a" strokeWidth="1.6" />
                  <line x1="77" y1="63" x2="87" y2="63" stroke="#0f172a" strokeWidth="1.6" />
                </g>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Free Express Shipping</h4>
            <p className="footer-trust__item-desc">
              Free shipping on orders above ₹{freeShippingThreshold} with fast dispatch within 24–48 hours across India.
            </p>
          </article>

          {/* 2. 7-Day Easy Returns & Size Exchange */}
          <article className="footer-trust__card footer-trust__card--returns">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featReturnsImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--returns" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">7-DAY WINDOW</span>
              <span className="footer-trust__num">02</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--returns" viewBox="0 0 90 90" width="84" height="84">
                <defs>
                  <linearGradient id="ft-ret-ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4ade80" />
                    <stop offset="100%" stopColor="#16a34a" />
                  </linearGradient>
                  <linearGradient id="ft-ret-box" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fef3c7" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                {/* Rotating return arrows */}
                <g className="returns-orbit">
                  <path d="M45 11 A34 34 0 0 1 77 35" fill="none" stroke="url(#ft-ret-ring)" strokeWidth="6" strokeLinecap="round" />
                  <polygon points="78,24 81,39 67,35" fill="#16a34a" />
                  <path d="M45 79 A34 34 0 0 1 13 55" fill="none" stroke="url(#ft-ret-ring)" strokeWidth="6" strokeLinecap="round" />
                  <polygon points="12,66 9,51 23,55" fill="#22c55e" />
                </g>
                {/* Center parcel */}
                <g className="returns-box">
                  <rect x="29" y="30" width="32" height="30" rx="6" fill="url(#ft-ret-box)" stroke="#d97706" strokeWidth="1.5" />
                  <path d="M29 39 H61" stroke="#b45309" strokeWidth="2" />
                  <rect x="41" y="30" width="8" height="12" rx="1.5" fill="#ffffff" opacity="0.7" />
                  <text x="45" y="54" textAnchor="middle" fontFamily="sans-serif" fontSize="9.5" fontWeight="900" fill="#78350f">7D</text>
                </g>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">7-Day Easy Returns</h4>
            <p className="footer-trust__item-desc">
              Wrong fit? Request an instant size exchange or doorstep pickup return within 7 days.
            </p>
          </article>

          {/* 3. Secure Payments & COD */}
          <article className="footer-trust__card footer-trust__card--payments">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featPaymentsImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--payments" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">UPI • CARDS • COD</span>
              <span className="footer-trust__num">03</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--payments" viewBox="0 0 90 90" width="84" height="84">
                <defs>
                  <linearGradient id="ft-pay-shield" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                  <linearGradient id="ft-pay-gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fde047" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <clipPath id="ft-pay-clip">
                    <path d="M45 14 L71 25 V47 C71 63 59 74 45 80 C31 74 19 63 19 47 V25 Z" />
                  </clipPath>
                </defs>
                {/* Outer shield */}
                <path d="M45 8 L77 21 V47 C77 67 62 79 45 86 C28 79 13 67 13 47 V21 Z" fill="url(#ft-pay-gold)" />
                {/* Inner blue shield */}
                <path d="M45 14 L71 25 V47 C71 63 59 74 45 80 C31 74 19 63 19 47 V25 Z" fill="url(#ft-pay-shield)" />
                {/* Animated security scanner beam */}
                <g clipPath="url(#ft-pay-clip)">
                  <rect className="pay-scan-beam" x="15" y="14" width="60" height="10" fill="rgba(255,255,255,0.32)" />
                </g>
                {/* Checkmark */}
                <polyline className="pay-check" points="32,48 41,57 59,37" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Verified pulse badge */}
                <circle className="pay-badge-halo" cx="70" cy="20" r="11" fill="#22c55e" opacity="0.35" />
                <circle cx="70" cy="20" r="9.5" fill="#16a34a" stroke="#ffffff" strokeWidth="2" />
                <polyline points="65.5,20 68.5,23 74.5,17" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h4 className="footer-trust__item-title">100% Secure Payments</h4>
            <p className="footer-trust__item-desc">
              Pay safely via UPI, Cards, NetBanking &amp; Razorpay — or choose Cash on Delivery at checkout.
            </p>
          </article>

          {/* 4. Live Order Tracking */}
          <article className="footer-trust__card footer-trust__card--tracking">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featTrackingImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--tracking" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">LIVE AWB UPDATES</span>
              <span className="footer-trust__num">04</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--tracking" viewBox="0 0 90 90" width="84" height="84">
                <defs>
                  <linearGradient id="ft-trk-card" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f1f5f9" />
                    <stop offset="100%" stopColor="#e2e8f0" />
                  </linearGradient>
                  <linearGradient id="ft-trk-pin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#6d28d9" />
                  </linearGradient>
                </defs>
                {/* Map base */}
                <rect x="12" y="18" width="66" height="54" rx="12" fill="url(#ft-trk-card)" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Animated route line */}
                <path d="M24 58 C34 58 34 34 48 38 C56 40 58 50 65 44" fill="none" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
                <path className="trk-route-flow" d="M24 58 C34 58 34 34 48 38 C56 40 58 50 65 44" fill="none" stroke="#7c3aed" strokeWidth="4" strokeDasharray="6 7" strokeLinecap="round" />
                {/* Origin dot */}
                <circle cx="24" cy="58" r="5" fill="#0f172a" />
                <circle cx="24" cy="58" r="2" fill="#ffffff" />
                {/* Radar pulse rings */}
                <circle className="trk-radar-ring trk-radar-ring--1" cx="65" cy="43" r="8" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                <circle className="trk-radar-ring trk-radar-ring--2" cx="65" cy="43" r="8" fill="none" stroke="#a855f7" strokeWidth="1.5" />
                {/* Floating GPS pin */}
                <g className="trk-pin-float">
                  <path d="M65 13 C57.5 13 52 18.8 52 26 C52 35 65 46 65 46 C65 46 78 35 78 26 C78 18.8 72.5 13 65 13 Z" fill="url(#ft-trk-pin)" />
                  <circle cx="65" cy="25.5" r="4.8" fill="#ffffff" />
                </g>
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Live Order Tracking</h4>
            <p className="footer-trust__item-desc">
              Follow every order step-by-step with real-time AWB tracking, SMS &amp; WhatsApp alerts.
            </p>
          </article>

          {/* 5. Handpicked Quality & Fabrics */}
          <article className="footer-trust__card footer-trust__card--quality">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featQualityImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--quality" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">CURATED CRAFT</span>
              <span className="footer-trust__num">05</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--quality" viewBox="0 0 90 90" width="84" height="84">
                <defs>
                  <linearGradient id="ft-qlt-gem" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fda4af" />
                    <stop offset="50%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#be123c" />
                  </linearGradient>
                  <linearGradient id="ft-qlt-top" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe4e6" />
                    <stop offset="100%" stopColor="#fb7185" />
                  </linearGradient>
                </defs>
                {/* Faceted Diamond Badge */}
                <g className="qlt-gem-body">
                  <polygon points="27,24 63,24 76,41 45,74 14,41" fill="url(#ft-qlt-gem)" />
                  <polygon points="27,24 63,24 55,41 35,41" fill="url(#ft-qlt-top)" />
                  <polygon points="27,24 35,41 14,41" fill="#fb7185" />
                  <polygon points="63,24 76,41 55,41" fill="#e11d48" />
                  <polygon points="35,41 55,41 45,74" fill="rgba(255,255,255,0.2)" />
                  <line x1="14" y1="41" x2="76" y2="41" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
                </g>
                {/* Twinkling sparkles */}
                <path className="qlt-star qlt-star--1" d="M74 12 L76 17 L81 19 L76 21 L74 26 L72 21 L67 19 L72 17 Z" fill="#f43f5e" />
                <path className="qlt-star qlt-star--2" d="M16 14 L17.5 18 L21.5 19.5 L17.5 21 L16 25 L14.5 21 L10.5 19.5 L14.5 18 Z" fill="#fbbf24" />
                <path className="qlt-star qlt-star--3" d="M75 62 L76.5 65.5 L80 67 L76.5 68.5 L75 72 L73.5 68.5 L70 67 L73.5 65.5 Z" fill="#fb7185" />
              </svg>
            </div>
            <h4 className="footer-trust__item-title">Handpicked Quality</h4>
            <p className="footer-trust__item-desc">
              Surat-crafted fabrics and trendsetting fits, multi-checked for comfort before every dispatch.
            </p>
          </article>

          {/* 6. 24/7 WhatsApp & Styling Support */}
          <article className="footer-trust__card footer-trust__card--support">
            <div className="footer-trust__bg" aria-hidden="true">
              <img src={featSupportImg} alt="" className="footer-trust__bg-img footer-trust__bg-img--support" loading="lazy" decoding="async" />
              <div className="footer-trust__scrim" />
            </div>
            <div className="footer-trust__card-top">
              <span className="footer-trust__tag">WHATSAPP &amp; CHAT</span>
              <span className="footer-trust__num">06</span>
            </div>
            <div className="trust-icon-stage" aria-hidden="true">
              <div className="trust-icon-orb" />
              <svg className="feat-svg feat-svg--support" viewBox="0 0 90 90" width="84" height="84">
                <defs>
                  <linearGradient id="ft-sup-arc" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2dd4bf" />
                    <stop offset="100%" stopColor="#0f766e" />
                  </linearGradient>
                  <linearGradient id="ft-sup-bubble" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                </defs>
                {/* Gentle swaying headset */}
                <g className="sup-headset">
                  <path d="M18 46 C18 26 30 14 45 14 C60 14 72 26 72 46" fill="none" stroke="url(#ft-sup-arc)" strokeWidth="6.5" strokeLinecap="round" />
                  <rect x="11" y="42" width="13" height="22" rx="6.5" fill="#0f766e" />
                  <rect x="14" y="46" width="7" height="14" rx="3.5" fill="#99f6e4" />
                  <rect x="66" y="42" width="13" height="22" rx="6.5" fill="#0f766e" />
                  <rect x="69" y="46" width="7" height="14" rx="3.5" fill="#99f6e4" />
                  <path d="M24 62 Q25 74 44 74" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
                  <rect x="41" y="70" width="11" height="7" rx="3.5" fill="#0f172a" />
                </g>
                {/* Live chat bubble with typing dots */}
                <g className="sup-bubble">
                  <rect x="29" y="34" width="32" height="22" rx="10" fill="url(#ft-sup-bubble)" stroke="#ffffff" strokeWidth="2" />
                  <polygon points="36,54 32,61 42,55" fill="#0d9488" />
                  <circle className="sup-dot sup-dot--1" cx="38" cy="45" r="2.2" fill="#ffffff" />
                  <circle className="sup-dot sup-dot--2" cx="45" cy="45" r="2.2" fill="#ffffff" />
                  <circle className="sup-dot sup-dot--3" cx="52" cy="45" r="2.2" fill="#ffffff" />
                </g>
                {/* Live online indicator */}
                <circle className="sup-online-ring" cx="72" cy="20" r="8" fill="#22c55e" opacity="0.35" />
                <circle cx="72" cy="20" r="5" fill="#22c55e" stroke="#ffffff" strokeWidth="2" />
              </svg>
            </div>
            <h4 className="footer-trust__item-title">24/7 Instant Support</h4>
            <p className="footer-trust__item-desc">
              Need size advice or order help? Reach our support team anytime on WhatsApp or email.
            </p>
          </article>

        </div>
      </section>

      {/* ─── 3. Main 5-Column Footer ─── */}
      <div className="footer-main-wrapper">
        <div className="container">
          <div className="footer-main">

            {/* Col 1: Brand */}
            <div className="footer-main__col footer-main__col--brand">
              <Link to="/" className="footer-logo">
                <img src={siteLogoWhite} alt="ByKAVY.bond" className="footer-logo-img" />
              </Link>
              <p className="footer-brand__tagline">
                Fashion that speaks your style. Shop the latest trends from Surat, delivered across India.
              </p>
              <div className="footer-social">
                {instaUrl && (
                  <a href={instaUrl} target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Instagram">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                )}
                {fbUrl && (
                  <a href={fbUrl} target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Facebook">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                )}
                {ytUrl && (
                  <a href={ytUrl} target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="YouTube">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#000000" />
                    </svg>
                  </a>
                )}
                {pinUrl && (
                  <a href={pinUrl} target="_blank" rel="noopener noreferrer" className="footer-social__link" aria-label="Pinterest">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.25 2.67 7.87 6.42 9.31-.09-.78-.17-1.99.04-2.84.18-.78 1.2-5.1 1.2-5.1s-.31-.61-.31-1.51c0-1.42.82-2.48 1.84-2.48.87 0 1.29.65 1.29 1.43 0 .87-.56 2.18-.84 3.39-.24 1.01.5 1.83 1.49 1.83 1.79 0 3.17-1.89 3.17-4.61 0-2.41-1.73-4.1-4.21-4.1-2.87 0-4.55 2.15-4.55 4.37 0 .87.33 1.79.75 2.3.08.1.09.19.07.29l-.28 1.13c-.04.19-.15.23-.35.14-1.31-.61-2.13-2.53-2.13-4.07 0-3.31 2.41-6.36 6.94-6.36 3.65 0 6.48 2.6 6.48 6.07 0 3.62-2.28 6.53-5.45 6.53-1.06 0-2.06-.55-2.4-1.2l-.65 2.49c-.24.91-.88 2.05-1.32 2.74.99.31 2.04.47 3.13.47 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                    </svg>
                  </a>
                )}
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
                <li><Link to="/track-order" className="footer-link">Track Order</Link></li>
                <li><Link to="/wishlist" className="footer-link">My Wishlist</Link></li>
                <li><Link to="/cart" className="footer-link">Shopping Cart</Link></li>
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
                      <a href={`tel:${contactPhone.replace(/[^+\d]/g, '')}`}>{contactPhone}</a>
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
                      <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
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
                    <span className="footer-contact__value">{storeAddress}</span>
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
              © {new Date().getFullYear()} <span>ByKAVY.bond</span>. All Rights Reserved. Made with ♥ in Surat, India.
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
