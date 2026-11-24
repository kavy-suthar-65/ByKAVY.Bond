import { Link } from 'react-router-dom';
import { usePageMeta } from '../../utils/seo';

export default function NotFound() {
  usePageMeta({ title: '404 Page Not Found — ByKAVY.bond' });

  return (
    <div
      className="container"
      style={{
        minHeight: '65vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '64px 20px',
      }}
    >
      <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.15em', color: '#ef4444', marginBottom: '8px' }}>
        ERROR 404
      </span>
      <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', marginBottom: '12px' }}>Page Not Found</h1>
      <p style={{ color: '#64748b', maxWidth: '460px', marginBottom: '28px', lineHeight: 1.6 }}>
        The page you are looking for might have been moved, renamed, or doesn&apos;t exist.
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn--primary">
          Back to Home
        </Link>
        <Link to="/shop" className="btn btn--outline">
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
