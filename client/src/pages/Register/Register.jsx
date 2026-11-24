import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast/Toast';
import '../Login/Login.css';

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP Verification Step
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [simulatedCode, setSimulatedCode] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { user, loading, register, sendOtp, verifyOtp } = useAuth();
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

  // Resend OTP countdown
  useEffect(() => {
    let interval = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Step 1: Validate Form and Send OTP to Gmail
  const handleProceedToOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim()) {
      setError('Please enter your First Name');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid Gmail or email address');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    setSimulatedCode('');
    try {
      // Send 6-digit OTP code to user's Gmail
      const res = await sendOtp(email, 'register');
      if (import.meta.env.PROD && res.liveEmail === false) {
        setError('Could not send verification email right now (email service not configured on server). Please try again later.');
        return;
      }
      setStep('otp');
      setResendTimer(60);
      toast.success(res.message || 'OTP verification code sent to your Gmail!');

      if (!import.meta.env.PROD && res.simulatedOtp) {
        setSimulatedCode(res.simulatedOtp);
      }
    } catch (err) {
      setError(err.message || 'Failed to send verification code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Verify OTP and Complete Registration
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length < 6) {
      setError('Please enter the complete 6-digit OTP code');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp({
        email,
        otp,
        type: 'register',
        first_name: firstName,
        last_name: lastName,
        phone,
        password,
      });

      toast.success('Account created & verified successfully!');
      navigate(redirectUrl);
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container auth-container--wide">
        
        {/* Brand Header */}
        <div className="auth-brand-badge">
          <span className="auth-badge-dot"></span>
          <span>KavyStore Membership</span>
        </div>

        <div className="auth-card-modern">
          
          <div className="auth-header-modern">
            <h1 className="auth-title-modern">
              {step === 'otp' ? 'Verify Your Gmail' : 'Create an Account'}
            </h1>
            <p className="auth-subtitle-modern">
              {step === 'otp'
                ? `Enter the 6-digit code sent to ${email} to activate your account.`
                : 'Join KavyStore for personalized style, rapid checkout & doorstep tracking.'}
            </p>
          </div>

          {/* Error Message */}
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

          {/* Test Code Banner (local dev only) */}
          {!import.meta.env.PROD && simulatedCode && step === 'otp' && (
            <div className="auth-alert-info">
              <span>🔑 Test Code: <strong>{simulatedCode}</strong> (Or check server console)</span>
            </div>
          )}

          {step === 'form' ? (
            /* STEP 1: REGISTRATION FORM */
            <form onSubmit={handleProceedToOtp} className="auth-form-modern">
              
              {/* First & Last Name */}
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-fname">
                    First Name *
                  </label>
                  <input
                    id="reg-fname"
                    type="text"
                    className="modern-input"
                    placeholder="e.g. Rahul"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    autoComplete="given-name"
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-lname">
                    Last Name
                  </label>
                  <input
                    id="reg-lname"
                    type="text"
                    className="modern-input"
                    placeholder="e.g. Sharma"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                  />
                </div>
              </div>

              {/* Gmail / Email Address */}
              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">
                  Gmail / Email Address *
                </label>
                <div className="input-with-icon">
                  <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    id="reg-email"
                    type="email"
                    className="modern-input"
                    placeholder="you@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <span className="field-hint">A 6-digit OTP will be sent here to verify your ownership</span>
              </div>

              {/* Phone Number */}
              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">
                  Phone / WhatsApp Number
                </label>
                <div className="input-with-icon">
                  <span className="field-prefix">+91</span>
                  <input
                    id="reg-phone"
                    type="tel"
                    className="modern-input modern-input--prefixed"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-password">
                    Create Password *
                  </label>
                  <div className="input-with-icon">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      className="modern-input"
                      placeholder="Min. 6 chars"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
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

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-confirm">
                    Confirm Password *
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    className="modern-input"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="auth-btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <span className="btn-spinner-wrap">
                    <span className="btn-spinner"></span>
                    Sending Verification Code...
                  </span>
                ) : (
                  <>
                    <span>Verify Gmail &amp; Create Account</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>

              <p className="auth-terms-note">
                By creating an account, you agree to KavyStore's{' '}
                <Link to="/page/terms-and-conditions">Terms &amp; Conditions</Link> and{' '}
                <Link to="/page/privacy-policy">Privacy Policy</Link>.
              </p>
            </form>
          ) : (
            /* STEP 2: VERIFY OTP SCREEN */
            <form onSubmit={handleVerifyAndRegister} className="auth-form-modern animate-fade-in">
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
                    setStep('form');
                    setOtp('');
                    setError('');
                  }}
                >
                  Edit
                </button>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-otp-code">
                  Enter 6-Digit OTP Code
                </label>
                <div className="input-with-icon">
                  <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <circle cx="12" cy="16" r="1.5" />
                  </svg>
                  <input
                    id="reg-otp-code"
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
                <span className="field-hint">Check your Gmail inbox, updates tab or spam folder</span>
              </div>

              <button
                type="submit"
                className="auth-btn-primary"
                disabled={submitting || otp.length < 6}
              >
                {submitting ? 'Activating Account...' : 'Confirm OTP & Activate Account'}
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
                    onClick={(e) => handleProceedToOtp(e)}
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
              Already have an account?{' '}
              <Link to={`/login?redirect=${encodeURIComponent(redirectUrl)}`} className="auth-highlight-link">
                Sign In
              </Link>
            </p>
          </div>

        </div>

        {/* Benefits Row */}
        <div className="auth-perks-row">
          <div className="perk-item">
            <span className="perk-icon">⚡</span>
            <span>1-Click Fast Checkout</span>
          </div>
          <div className="perk-item">
            <span className="perk-icon">📦</span>
            <span>Live WhatsApp Tracking</span>
          </div>
          <div className="perk-item">
            <span className="perk-icon">🔄</span>
            <span>Instant 7-Day Size Exchanges</span>
          </div>
        </div>

      </div>
    </div>
  );
}
