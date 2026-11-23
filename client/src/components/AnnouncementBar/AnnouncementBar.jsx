import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import './AnnouncementBar.css';

export default function AnnouncementBar() {
  const { getSetting } = useTheme();
  const [dismissed, setDismissed] = useState(false);

  const enabled = getSetting('announcement', 'announcement_enabled', '1');
  const isEnabled = enabled === '1' || enabled === 'true' || enabled === true;

  if (!isEnabled || dismissed) {
    return null;
  }

  const threshold = Number(getSetting('shipping', 'free_shipping_threshold', '1999')).toLocaleString('en-IN');
  const customText = getSetting('announcement', 'announcement_text', '');
  const customLink = getSetting('announcement', 'announcement_link', '/shop');
  const bgColor = getSetting('announcement', 'announcement_bg_color', '');
  const textColor = getSetting('announcement', 'announcement_text_color', '');

  const barStyle = {};
  if (bgColor) barStyle.backgroundColor = bgColor;
  if (textColor) {
    barStyle.color = textColor;
    barStyle.borderBottomColor = 'rgba(255,255,255,0.12)';
  }

  if (customText) {
    const isExternal = customLink && (customLink.startsWith('http://') || customLink.startsWith('https://'));
    return (
      <div className="announcement-bar" style={barStyle} role="region" aria-label="Announcement">
        <div className="announcement-bar__inner" style={{ gridTemplateColumns: '1fr auto', justifyItems: 'center' }}>
          <div style={{ textAlign: 'center', width: '100%' }}>
            {customLink ? (
              isExternal ? (
                <a href={customLink} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                  {customText}
                </a>
              ) : (
                <Link to={customLink} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {customText}
                </Link>
              )
            ) : (
              <span>{customText}</span>
            )}
          </div>
          <button
            className="announcement-bar__close"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            title="Dismiss"
            style={textColor ? { color: textColor } : undefined}
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="announcement-bar" style={barStyle} role="region" aria-label="Announcement">
      <div className="announcement-bar__inner">
        <div className="announcement-bar__left">
          <div className="announcement-bar__item announcement-bar__item--left">
            <svg className="announcement-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
            <span>Free Shipping on Orders Above ₹{threshold}</span>
          </div>
        </div>

        <div className="announcement-bar__center">
          <div className="announcement-bar__item announcement-bar__item--center">
            <svg className="announcement-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <polyline points="23 20 23 14 17 14" />
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
            </svg>
            <span>7-Day Easy Returns</span>
          </div>
        </div>

        <div className="announcement-bar__right">
          <div className="announcement-bar__item announcement-bar__item--right">
            <svg className="announcement-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
            <span>100% Secure Payments</span>
          </div>

          <button
            className="announcement-bar__close"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            title="Dismiss"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
