import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { authenticateToken } from '../middleware/auth.js';
import { supabase } from '../config/supabase.js';
import { generateAndStoreOtp, verifyOtp, sendOtpEmail, sendPasswordResetEmail, isDeployedEnvironment } from '../services/email.js';

const router = Router();
const resetTokenFallbackStore = new Map();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

function generateToken(user, expiresIn = '365d') {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
    },
    JWT_SECRET,
    { expiresIn }
  );
}

// POST /api/auth/send-otp — Send 6-digit verification code to user's email/Gmail
router.post('/send-otp', async (req, res) => {
  try {
    const { email, type = 'login' } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid Gmail or email address' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // If login, check if user exists
    if (type === 'login') {
      const { data: user } = await supabase
        .from('users')
        .select('id, is_blocked')
        .eq('email', normalizedEmail)
        .single();

      if (!user) {
        return res.status(404).json({
          error: 'No account found with this email. Please register first or switch to Create Account.',
        });
      }

      if (user.is_blocked) {
        return res.status(403).json({ error: 'This account has been suspended' });
      }
    } else if (type === 'register') {
      // Check if already registered
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('email', normalizedEmail)
        .single();

      if (existing) {
        return res.status(400).json({
          error: 'An account with this email already exists. Please Sign In instead.',
        });
      }
    }

    // Generate 6-digit OTP
    const otp = generateAndStoreOtp(normalizedEmail);

    // Send email
    const emailResult = await sendOtpEmail({
      to: normalizedEmail,
      otp,
      type,
    });

    if (!emailResult.success) {
      return res.status(503).json({
        error: 'Could not send OTP email right now (server email delivery blocked or not configured). Please use Password login or try again later.',
      });
    }

    res.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}`,
      liveEmail: emailResult.live,
      // Provide simulated OTP only in local development (never on deployed servers)
      simulatedOtp: !isDeployedEnvironment() ? emailResult.simulatedOtp || undefined : undefined,
    });
  } catch (err) {
    console.error('[Auth] Send OTP error:', err.message);
    res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
});

// POST /api/auth/verify-otp — Verify OTP and log in / register customer
router.post('/verify-otp', async (req, res) => {
  try {
    const {
      email,
      otp,
      type = 'login',
      first_name = '',
      last_name = '',
      phone = '',
      password = '',
    } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and 6-digit OTP are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Verify OTP
    const verification = verifyOtp(normalizedEmail, otp);
    if (!verification.valid) {
      return res.status(400).json({ error: verification.message });
    }

    // Check if user already exists
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', normalizedEmail)
      .single();

    let authenticatedUser;

    if (user) {
      if (user.is_blocked) {
        return res.status(403).json({ error: 'This account has been suspended' });
      }
      authenticatedUser = {
        id: user.id,
        email: user.email,
        role: user.role,
        first_name: user.first_name,
        last_name: user.last_name,
      };
    } else {
      // Register new user with verified email
      let hash = null;
      if (password && password.length >= 6) {
        hash = await bcrypt.hash(password, 12);
      } else {
        // Generate random secure hash for OTP-only registered user
        hash = await bcrypt.hash(Math.random().toString(36), 12);
      }

      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          email: normalizedEmail,
          password_hash: hash,
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          phone: phone.trim(),
          role: 'customer',
        })
        .select('id, email, role, first_name, last_name')
        .single();

      if (createError) {
        console.error('[Auth] Create user on OTP error:', createError);
        throw createError;
      }

      authenticatedUser = newUser;
    }

    const token = generateToken(authenticatedUser);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    });

    const redirectTo = authenticatedUser.role === 'admin' ? '/kavy-admin-x7' : '/account';

    res.json({
      message: 'Email verified successfully',
      user: authenticatedUser,
      token,
      redirectTo,
    });
  } catch (err) {
    console.error('[Auth] Verify OTP error:', err.message);
    res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, confirmPassword, first_name = '', last_name = '', phone = '' } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const hash = await bcrypt.hash(password, 12);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email: email.toLowerCase().trim(),
        password_hash: hash,
        first_name,
        last_name,
        phone,
        role: 'customer',
      })
      .select('id, email, role, first_name, last_name')
      .single();

    if (error) throw error;

    const token = generateToken(newUser);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: 'Registration successful',
      user: newUser,
      token,
      redirectTo: '/account',
    });
  } catch (err) {
    console.error('[Auth] Register error:', err.message);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login — Unified Login (Customer + Admin)
router.post('/login', async (req, res) => {
  try {
    const { email, password, rememberMe = true } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.is_blocked) {
      return res.status(403).json({ error: 'This account has been suspended' });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const userPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
    };

    const expiresIn = rememberMe ? '365d' : '1d';
    const maxAge = rememberMe ? 365 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const token = generateToken(userPayload, expiresIn);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge,
    });

    const redirectTo = user.role === 'admin' ? '/kavy-admin-x7' : '/account';

    res.json({
      message: 'Login successful',
      user: userPayload,
      token,
      redirectTo,
    });
  } catch (err) {
    console.error('[Auth] Login error:', err.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, first_name, last_name, phone, role, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (err) {
    console.error('[Auth] Me error:', err.message);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const { data: user } = await supabase
      .from('users')
      .select('id, email')
      .eq('email', normalizedEmail)
      .single();

    let simulatedResetUrl;

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      // Store in DB, or fallback store if table doesn't exist yet
      const { error: dbErr } = await supabase.from('password_resets').insert({
        user_id: user.id,
        email: normalizedEmail,
        token_hash: tokenHash,
        expires_at: expiresAt,
      });

      if (dbErr) {
        resetTokenFallbackStore.set(tokenHash, {
          userId: user.id,
          email: normalizedEmail,
          expiresAt: Date.now() + 30 * 60 * 1000,
        });
      }

      const origin = process.env.FRONTEND_URL || req.headers.origin || 'http://localhost:5173';
      const resetUrl = `${origin.replace(/\/+$/, '')}/reset-password?token=${rawToken}&email=${encodeURIComponent(normalizedEmail)}`;

      const emailRes = await sendPasswordResetEmail({ to: normalizedEmail, resetUrl });
      if (!emailRes.live && !isDeployedEnvironment()) {
        simulatedResetUrl = resetUrl;
      }
    }

    res.json({
      message: 'If an account exists for that email, a password reset link has been sent.',
      simulatedResetUrl,
    });
  } catch (err) {
    console.error('[Auth] Forgot password error:', err.message);
    res.status(500).json({ error: 'Failed to process password reset request' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, token, password } = req.body;
    if (!email || !token || !password) {
      return res.status(400).json({ error: 'Email, token, and new password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');

    let userId = null;
    let resetRecordId = null;

    const { data: dbRecord, error: dbErr } = await supabase
      .from('password_resets')
      .select('*')
      .eq('email', normalizedEmail)
      .eq('token_hash', tokenHash)
      .eq('used', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!dbErr && dbRecord) {
      if (new Date(dbRecord.expires_at) < new Date()) {
        return res.status(400).json({ error: 'Reset link has expired. Please request a new one.' });
      }
      userId = dbRecord.user_id;
      resetRecordId = dbRecord.id;
    } else {
      const mem = resetTokenFallbackStore.get(tokenHash);
      if (!mem || mem.email !== normalizedEmail || Date.now() > mem.expiresAt) {
        return res.status(400).json({ error: 'Invalid or expired reset token' });
      }
      userId = mem.userId;
      resetTokenFallbackStore.delete(tokenHash);
    }

    const newHash = await bcrypt.hash(password, 12);
    const { error: updateErr } = await supabase
      .from('users')
      .update({ password_hash: newHash, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (updateErr) throw updateErr;

    if (resetRecordId) {
      await supabase.from('password_resets').update({ used: true }).eq('id', resetRecordId);
    }

    res.json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    console.error('[Auth] Reset password error:', err.message);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// PUT /api/auth/update-profile
router.put('/update-profile', authenticateToken, async (req, res) => {
  try {
    const { first_name, last_name, phone } = req.body;

    const { error } = await supabase
      .from('users')
      .update({
        first_name: first_name || '',
        last_name: last_name || '',
        phone: phone || '',
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.user.id);

    if (error) throw error;

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error('[Auth] Update profile error:', err.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// PUT /api/auth/change-password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', req.user.id)
      .single();

    if (fetchError || !user) throw fetchError;

    const isValid = await bcrypt.compare(current_password, user.password_hash);
    if (!isValid) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    const newHash = await bcrypt.hash(new_password, 12);

    const { error } = await supabase
      .from('users')
      .update({ password_hash: newHash, updated_at: new Date().toISOString() })
      .eq('id', req.user.id);

    if (error) throw error;

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('[Auth] Change password error:', err.message);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

export default router;
