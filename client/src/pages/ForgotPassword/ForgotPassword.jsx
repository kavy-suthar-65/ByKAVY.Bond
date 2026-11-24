import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import '../Login/Login.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [simulatedResetUrl, setSimulatedResetUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (!import.meta.env.PROD && res.simulatedResetUrl) setSimulatedResetUrl(res.simulatedResetUrl);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        
        <div className="auth-brand-badge">
          <span className="auth-badge-dot"></span>
          <span>KavyStore Account Recovery</span>
        </div>

        <div className="auth-card-modern">
          <div className="auth-header-modern">
            <h1 className="auth-title-modern">Reset Password</h1>
            <p className="auth-subtitle-modern">
              Enter your registered Gmail or email address and we'll send you instructions to reset your password.
            </p>
          </div>

          {error && (
            <div className="auth-alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {submitted ? (
            <div className="animate-fade-up" style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ fontSize: '42px', marginBottom: '12px' }}>📬</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#0f172a', margin: '0 0 8px' }}>
                Instructions Sent!
              </h3>
              <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: 1.6, margin: '0 0 24px' }}>
                If an account exists for <strong>{email}</strong>, you will receive password reset instructions shortly.
              </p>
              {!import.meta.env.PROD && simulatedResetUrl && (
                <div className="auth-alert-info" style={{ marginBottom: '16px', wordBreak: 'break-all' }}>
                  <span>🔗 Dev Reset Link: <a href={simulatedResetUrl} style={{ textDecoration: 'underline', fontWeight: 600 }}>Open Reset Page</a></span>
                </div>
              )}
              <Link to="/login" className="auth-btn-primary" style={{ textDecoration: 'none' }}>
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form-modern">
              <div className="form-field">
                <label className="form-label" htmlFor="forgot-email">
                  Gmail / Email Address
                </label>
                <div className="input-with-icon">
                  <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    id="forgot-email"
                    type="email"
                    className="modern-input"
                    placeholder="you@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    autoComplete="email"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-btn-primary"
                disabled={loading}
              >
                {loading ? 'Sending Request...' : 'Send Reset Instructions'}
              </button>

              <div className="auth-card-footer" style={{ marginTop: '16px', paddingTop: '16px' }}>
                <Link to="/login" className="auth-highlight-link">
                  &larr; Return to Sign In
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
