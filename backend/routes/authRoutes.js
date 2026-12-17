import express from 'express';
import jwt from 'jsonwebtoken';
import { userStore, isValidPhoneNumber, normalizePhoneNumber } from '../data/userStore.js';
import { syncCustomerRecord } from '../data/customerSync.js';
import {
  isValidEmail,
  createOtpSession,
  verifyOtp,
  validateAndConsumeVerificationToken,
  discardOtpSession,
  maskEmail
} from '../services/otpService.js';
import { sendOtpEmail } from '../services/emailService.js';
import { otpRateLimiter } from '../middleware/authRateLimiter.js';
import { createSupabaseSessionForAppUser } from '../services/supabaseAuthSession.js';
import { createSupabaseAuthClient } from '../config/db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'oxro_super_secret_jwt_key_2026_change_in_production';

router.post('/supabase-session', async (req, res) => {
  if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
    return res.status(503).json({ success: false, message: 'Secure authentication is not configured.' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Oxro sign-in is required.' });
  }

  let appUser;
  try {
    appUser = jwt.verify(authHeader.slice('Bearer '.length).trim(), JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Oxro sign-in is invalid or expired.' });
  }

  if (!appUser?.id || !appUser?.email) {
    return res.status(401).json({ success: false, message: 'Oxro sign-in is invalid or expired.' });
  }

  try {
    const session = await createSupabaseSessionForAppUser(appUser);
    return res.json({
      success: true,
      session: {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at,
        expires_in: session.expires_in,
        token_type: session.token_type
      }
    });
  } catch (error) {
    console.error('Could not create Supabase address session:', error.message);
    return res.status(503).json({ success: false, message: 'Could not connect your account to address storage.' });
  }
});

router.post('/supabase-refresh', async (req, res) => {
  const refreshToken = req.body?.refreshToken;
  if (typeof refreshToken !== 'string' || !refreshToken.trim()) {
    return res.status(400).json({ success: false, message: 'Supabase refresh token is required.' });
  }

  try {
    const { data, error } = await createSupabaseAuthClient().auth.refreshSession({
      refresh_token: refreshToken
    });
    if (error || !data.session) {
      return res.status(401).json({ success: false, message: 'Supabase session has expired. Please sign in again.' });
    }

    return res.json({ success: true, session: data.session });
  } catch (error) {
    console.error('Could not refresh Supabase address session:', error.message);
    return res.status(503).json({ success: false, message: 'Authentication service is unavailable.' });
  }
});

async function sendVerificationCode(email, purpose) {
  const session = await createOtpSession(email, purpose);
  try {
    await sendOtpEmail({
      toEmail: email,
      otp: session.otp,
      maskedEmail: session.maskedEmail,
      expiryMinutes: session.expiryMinutes,
      purpose
    });
    return session;
  } catch (error) {
    await discardOtpSession(session.id);
    throw error;
  }
}

/**
 * Generate standard JWT Auth Token
 */
function generateAuthToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'user'
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * 1. POST /api/auth/send-otp
 * Validates email, generates a signup-purpose OTP, and emails it
 */
router.post('/send-otp', otpRateLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email address is required.'
      });
    }

    const recipientEmail = email.trim();
    const cleanEmail = recipientEmail.toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address (e.g., name@example.com).'
      });
    }

    const session = await sendVerificationCode(recipientEmail, 'signup');

    res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent to ${session.maskedEmail}.`,
      maskedEmail: session.maskedEmail,
      resendCooldown: session.resendCooldownSeconds,
      expiryMinutes: session.expiryMinutes
    });
  } catch (error) {
    console.error('Error in /api/auth/send-otp:', error.message);
    const status = error.statusCode || 500;
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to send verification code. Please try again later.',
      cooldownRemaining: error.cooldownRemaining
    });
  }
});

/**
 * 2. POST /api/auth/verify-otp
 * Verifies submitted OTP against active session with attempt limiting
 */
router.post('/verify-otp', otpRateLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP are required.'
      });
    }

    if (typeof email !== 'string' || typeof otp !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP are required.'
      });
    }

    const recipientEmail = email.trim();
    const cleanEmail = recipientEmail.toLowerCase();
    const cleanOtp = otp.toString().trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code must be exactly 6 numeric digits.'
      });
    }

    const purpose = req.body.purpose || 'signup';
    const result = await verifyOtp(cleanEmail, cleanOtp, purpose);

    res.status(200).json({
      success: true,
      message: purpose === 'signup'
        ? 'Email verified successfully! You can now finish creating your account.'
        : 'Email verified successfully.',
      ...(result.verificationToken && { verificationToken: result.verificationToken }),
      email: cleanEmail
    });
  } catch (error) {
    console.error('Error in /api/auth/verify-otp:', error.statusCode ? error.message : 'Unexpected verification error.');
    const status = error.statusCode || 400;
    res.status(status).json({
      success: false,
      message: error.message || 'Verification failed.',
      isExpired: error.isExpired,
      isLocked: error.isLocked,
      attemptsRemaining: error.attemptsRemaining
    });
  }
});

/**
 * 3. POST /api/auth/resend-otp
 * Resends a fresh OTP with 60-second rate-limiting cooldown
 */
router.post('/resend-otp', otpRateLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    const purpose = req.body.purpose || 'signup';

    if (typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email is required to resend verification code.'
      });
    }

    if (purpose !== 'signup' && purpose !== 'login') {
      return res.status(400).json({ success: false, message: 'Invalid OTP purpose.' });
    }

    const recipientEmail = email.trim();
    const cleanEmail = recipientEmail.toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const session = await sendVerificationCode(recipientEmail, purpose);

    res.status(200).json({
      success: true,
      message: 'If this address can be used for this request, a verification code has been sent.',
      ...(session && {
        maskedEmail: session.maskedEmail,
        resendCooldown: session.resendCooldownSeconds,
        expiryMinutes: session.expiryMinutes
      })
    });
  } catch (error) {
    console.error('Error in /api/auth/resend-otp:', error.statusCode ? error.message : 'Unexpected email delivery error.');
    const status = error.statusCode || 500;
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to resend code.',
      cooldownRemaining: error.cooldownRemaining
    });
  }
});

/**
 * 4. POST /api/auth/signup
 * Creates user account with name and email (optional password/verificationToken if provided)
 */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, verificationToken } = req.body;

    // Field Validations
    if (typeof name !== 'string' || !name.trim() || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid full name (at least 2 characters).'
      });
    }

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    if (password !== undefined && password !== '' && (typeof password !== 'string' || password.length < 6)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const recipientEmail = email.trim();
    const cleanEmail = recipientEmail.toLowerCase();

    // Check duplicate account
    if (await userStore.findByEmail(cleanEmail)) {
      return res.status(409).json({
        success: false,
        alreadyRegistered: true,
        message: 'An account with this email address already exists.'
      });
    }

    if (typeof verificationToken === 'string' && verificationToken) {
      await validateAndConsumeVerificationToken(cleanEmail, verificationToken);
    }

    // Create user in database
    const newUser = await userStore.createUser({
      name: name.trim(),
      email: cleanEmail,
      password: password || undefined
    });

    // Issue JWT token
    const token = generateAuthToken(newUser);

    res.status(201).json({
      success: true,
      message: `Account created successfully! Welcome to Oxro, ${newUser.name}.`,
      user: newUser,
      token
    });
  } catch (error) {
    console.error('Error in /api/auth/signup:', error.message);
    const status = error.statusCode || 400;
    res.status(status).json({
      success: false,
      message: error.message || 'Account creation failed.'
    });
  }
});

/**
 * 5. POST /api/auth/send-login-otp
 * Sends OTP for login without requiring user to not be registered
 */
router.post('/send-login-otp', otpRateLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email address is required.'
      });
    }

    const recipientEmail = email.trim();
    const cleanEmail = recipientEmail.toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const session = await sendVerificationCode(recipientEmail, 'login');

    res.status(200).json({
      success: true,
      message: 'If this address can be used, a verification code has been sent.',
      ...(session && {
        maskedEmail: session.maskedEmail,
        resendCooldown: session.resendCooldownSeconds,
        expiryMinutes: session.expiryMinutes
      })
    });
  } catch (error) {
    console.error('Error in /api/auth/send-login-otp:', error.statusCode ? error.message : 'Unexpected email delivery error.');
    const status = error.statusCode || 500;
    res.status(status).json({
      success: false,
      message: error.message || 'Failed to send OTP code. Please try again.',
      cooldownRemaining: error.cooldownRemaining
    });
  }
});

/**
 * 6. POST /api/auth/login
 * User login with name & email (no OTP or password required)
 */
router.post('/login', async (req, res) => {
  try {
    const { name, email } = req.body;

    if (typeof email !== 'string' || !email.trim() || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = typeof name === 'string' ? name.trim() : '';
    let user = await userStore.findByEmail(cleanEmail);

    if (!user) {
      if (cleanName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your full name (at least 2 characters).'
        });
      }

      user = await userStore.createUser({
        name: cleanName,
        email: cleanEmail
      });
    } else {
      await syncCustomerRecord({
        email: user.email,
        name: cleanName.length >= 2 ? cleanName : user.name,
        phone: user.phone,
        avatar: user.avatar,
        emailVerifiedAt: user.createdAt,
        phoneVerifiedAt: user.phoneVerifiedAt
      });
    }

    const { passwordHash: _hash, ...safeUser } = user;
    const token = generateAuthToken(safeUser);

    res.status(200).json({
      success: true,
      message: `Welcome back, ${safeUser.name}!`,
      user: safeUser,
      token
    });
  } catch (error) {
    console.error('Error in /api/auth/login:', error.message);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Login failed. Please try again.'
    });
  }
});

/**
 * 6. GET /api/auth/me
 * Retrieve current user session from JWT
 */
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token required.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await userStore.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    const { passwordHash: _hash, ...safeUser } = user;
    res.json({
      success: true,
      user: safeUser
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired session token.'
    });
  }
});

/**
 * 6b. PUT / PATCH /api/auth/profile
 * Save or update user's profile mobile number (required for placing orders)
 */
async function handleProfileUpdate(req, res) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please sign in to update your profile.'
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session token.'
      });
    }

    const { name, phone } = req.body || {};
    const cleanPhone = normalizePhoneNumber(phone);
    if (!isValidPhoneNumber(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid mobile number (at least 10 digits).'
      });
    }

    const updatedUser = await userStore.updateProfile(decoded.id, {
      ...(name !== undefined ? { name } : {}),
      phone: cleanPhone
    });

    return res.status(200).json({
      success: true,
      message: 'Mobile number saved to your profile.',
      user: updatedUser
    });
  } catch (error) {
    console.error('Error in /api/auth/profile:', error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Failed to update profile.'
    });
  }
}

router.put('/profile', handleProfileUpdate);
router.patch('/profile', handleProfileUpdate);

/**
 * 7. POST /api/auth/google
 * Authenticate or create user via Google OAuth
 */
router.post('/google', async (req, res) => {
  try {
    let { email, name, avatar, googleId, accessToken, credential, code, redirectUri } = req.body;
    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    const configuredClientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (code && typeof code === 'string' && configuredClientId && configuredClientSecret) {
      const exchangeRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: configuredClientId,
          client_secret: configuredClientSecret,
          redirect_uri: redirectUri || process.env.CLIENT_URL || 'http://localhost:5173',
          grant_type: 'authorization_code'
        })
      });
      if (!exchangeRes.ok) {
        return res.status(401).json({
          success: false,
          message: 'Google authorization code exchange failed.'
        });
      }
      const exchanged = await exchangeRes.json();
      accessToken = exchanged.access_token || accessToken;
      credential = exchanged.id_token || credential;
    }

    // Verify Google token against Google Cloud OAuth endpoints when provided
    if (credential && typeof credential === 'string') {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({
          success: false,
          message: 'Google sign-in token could not be verified.'
        });
      }
      const tokenInfo = await verifyRes.json();
      if (configuredClientId && tokenInfo.aud && tokenInfo.aud !== configuredClientId) {
        return res.status(401).json({
          success: false,
          message: 'Google Client ID mismatch.'
        });
      }
      email = tokenInfo.email || email;
      name = tokenInfo.name || name;
      avatar = tokenInfo.picture || avatar;
      googleId = tokenInfo.sub || googleId;
    } else if (accessToken && typeof accessToken === 'string') {
      const tokenInfoRes = await fetch(
        `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
      );
      if (!tokenInfoRes.ok) {
        return res.status(401).json({
          success: false,
          message: 'Google access token could not be verified.'
        });
      }
      const tokenInfo = await tokenInfoRes.json();
      const audience = tokenInfo.aud || tokenInfo.azp;
      if (configuredClientId && audience && audience !== configuredClientId) {
        return res.status(401).json({
          success: false,
          message: 'Google Client ID mismatch.'
        });
      }
      if (!email && tokenInfo.email) {
        email = tokenInfo.email;
      }
      googleId = tokenInfo.sub || googleId;
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Google account email is required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await userStore.findOrCreateGoogleUser({
      name: name?.trim(),
      email: cleanEmail,
      avatar: avatar?.trim(),
      googleId: googleId?.trim()
    });

    const { passwordHash: _hash, ...safeUser } = user;
    const token = generateAuthToken(safeUser);

    let supabaseSession = null;
    try {
      supabaseSession = await createSupabaseSessionForAppUser(safeUser);
    } catch (sbErr) {
      console.warn('Could not establish Supabase address session on Google login:', sbErr.message);
    }

    res.status(200).json({
      success: true,
      message: `Welcome back, ${safeUser.name}!`,
      user: safeUser,
      token,
      supabaseSession
    });
  } catch (error) {
    console.error('Error in /api/auth/google:', error);
    res.status(500).json({
      success: false,
      message: 'Google authentication failed. Please try again.'
    });
  }
});

export default router;
