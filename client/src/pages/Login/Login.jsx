import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/Toast';
import './Login.css';

export default function Login() {
  const [authMethod, setAuthMethod] = useState('otp'); // 'otp' | 'password'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [simulatedCode, setSimulatedCode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { user, loading, login, sendOtp, verifyOtp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectUrl = new URLSearchParams(location.search).get('redirect') || '/account';

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (!loading && user) {
      navigate(user.role === 'admin' ? '/kavy-admin-x7' : redirectUrl, { replace: true });
    }
  }, [user, loading, navigate, redirectUrl]);

  // Timer countdown for resending OTP
  useEffect(() => {
    let interval = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Handle Send OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid Gmail or email address');
      return;
    }

    setSubmitting(true);
    setSimulatedCode('');
    try {
      const res = await sendOtp(email, 'login');
      if (import.meta.env.PROD && res.liveEmail === false) {
        setError('Could not send OTP email right now (email service not configured on server). Please use Password login or try again later.');
        return;
      }
      setOtpSent(true);
      setResendTimer(60);
      toast.success(res.message || 'OTP sent successfully to your email');

      if (!import.meta.env.PROD && res.simulatedOtp) {
        setSimulatedCode(res.simulatedOtp);
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please check your email.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length < 6) {
      setError('Please enter the complete 6-digit OTP code');
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp({
        email,
        otp,
        type: 'login',
      });
      toast.success('Signed in successfully!');
      navigate(res.user?.role === 'admin' ? '/kavy-admin-x7' : (res.redirectTo || redirectUrl));
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Standard Password Login
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in both email and password');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(email, password, rememberMe);
      toast.success('Signed in successfully!');
      navigate(res.redirectTo || redirectUrl);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        
        {/* Brand Header */}
        <div className="auth-brand-badge">
          <span className="auth-badge-dot"></span>
          <span>KavyStore Official Security</span>
        </div>

        <div className="auth-card-modern">
          
          {/* Card Top Title */}
          <div className="auth-header-modern">
            <h1 className="auth-title-modern">Welcome Back</h1>
            <p className="auth-subtitle-modern">
              {otpSent
                ? `Enter the 6-digit code sent to ${email}`
                : 'Sign in to access your orders, wishlist, and fast checkout.'}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="auth-alert-error" role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Test / Dev OTP notice if simulated (local dev only) */}
          {!import.meta.env.PROD && simulatedCode && otpSent && (
            <div className="auth-alert-info">
              <span>🔑 Test Code: <strong>{simulatedCode}</strong> (Or check server console)</span>
            </div>
          )}

          {/* Step 1: Normal Login Form */}
          {!otpSent ? (
            <>
              {/* Tab Selector: OTP vs Password */}
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  className={`auth-tab ${authMethod === 'otp' ? 'auth-tab--active' : ''}`}
                  onClick={() => {
                    setAuthMethod('otp');
                    setError('');
                  }}
                >
                  <div className="auth-tab-content">
                    <div className="auth-tab-title">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <polyline points="3 7 12 13 21 7" />
                      </svg>
                      <span>Email OTP Login</span>
                    </div>
                    <span className="auth-tab-pill">Recommended</span>
                  </div>
                </button>

                <button
                  type="button"
                  className={`auth-tab ${authMethod === 'password' ? 'auth-tab--active' : ''}`}
                  onClick={() => {
                    setAuthMethod('password');
                    setError('');
                  }}
                >
                  <div className="auth-tab-content">
                    <div className="auth-tab-title">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      <span>Password</span>
                    </div>
                  </div>
                </button>
              </div>

              {/* METHOD 1: EMAIL OTP */}
              {authMethod === 'otp' ? (
                <form onSubmit={handleSendOtp} className="auth-form-modern">
                  <div className="form-field">
                    <label className="form-label" htmlFor="login-email-otp">
                      Gmail / Email Address
                    </label>
                    <div className="input-with-icon">
                      <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                      <input
                        id="login-email-otp"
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
                    <span className="field-hint">We will email you a secure 6-digit one-time code</span>
                  </div>

                  <button
                    type="submit"
                    className="auth-btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <span className="btn-spinner-wrap">
                        <span className="btn-spinner"></span>
                        Sending Code to Gmail...
                      </span>
                    ) : (
                      <>
                        <span>Send Login OTP</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* METHOD 2: PASSWORD LOGIN */
                <form onSubmit={handlePasswordLogin} className="auth-form-modern">
                  <div className="form-field">
                    <label className="form-label" htmlFor="login-email-pass">
                      Gmail / Email Address
                    </label>
                    <div className="input-with-icon">
                      <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                      <input
                        id="login-email-pass"
                        type="email"
                        className="modern-input"
                        placeholder="you@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <div className="form-label-row">
                      <label className="form-label" htmlFor="login-password">
                        Password
                      </label>
                      <Link to="/forgot-password" className="auth-text-link">
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="input-with-icon">
                      <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        className="modern-input"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="toggle-password-btn"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="auth-remember-row">
                    <label className="remember-checkbox-label">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Keep me signed in</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="auth-btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>
                </form>
              )}
            </>
          ) : (
            /* Step 2: OTP Verification Screen */
            <form onSubmit={handleVerifyOtp} className="auth-form-modern animate-fade-in">
              <div className="otp-sent-pill">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Code sent to: <strong>{email}</strong></span>
                <button
                  type="button"
                  className="otp-change-email-btn"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setError('');
                  }}
                >
                  Change
                </button>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="login-otp-code">
                  Enter 6-Digit Verification Code
                </label>
                <div className="input-with-icon">
                  <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <circle cx="12" cy="16" r="1.5" />
                  </svg>
                  <input
                    id="login-otp-code"
                    type="text"
                    maxLength={6}
                    className="modern-input otp-large-input"
                    placeholder="1 2 3 4 5 6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                  />
                </div>
                <span className="field-hint">Check your Gmail inbox or spam/updates tab</span>
              </div>

              <button
                type="submit"
                className="auth-btn-primary"
                disabled={submitting || otp.length < 6}
              >
                {submitting ? 'Verifying Code...' : 'Verify & Sign In'}
              </button>

              <div className="otp-resend-row">
                {resendTimer > 0 ? (
                  <span className="resend-timer-text">
                    Resend code in <strong>{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="resend-otp-btn"
                    onClick={() => handleSendOtp()}
                    disabled={submitting}
                  >
                    Resend 6-Digit Code
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Bottom Switcher */}
          <div className="auth-card-footer">
            <p>
              New to KavyStore?{' '}
              <Link to={`/register?redirect=${encodeURIComponent(redirectUrl)}`} className="auth-highlight-link">
                Create an Account
              </Link>
            </p>
          </div>
        </div>

        {/* Security Trust Badges */}
        <div className="auth-trust-strip">
          <div className="trust-strip-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>256-Bit SSL Encryption</span>
          </div>
          <div className="trust-strip-item">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>Verified Customer Protection</span>
          </div>
        </div>

      </div>
    </div>
  );
}
