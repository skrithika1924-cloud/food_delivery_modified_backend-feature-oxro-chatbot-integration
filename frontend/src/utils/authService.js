/**
 * Frontend Authentication & OTP Service
 * Handles all communication with Oxro Food Delivery Auth REST APIs
 */

import { API_BASE_URL } from './apiConfig';

const TOKEN_KEY = 'oxro_auth_token';
const USER_KEY = 'oxro_auth_user';
const SUPABASE_SESSION_KEY = 'oxro_supabase_session';

export async function sendOtp(email) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), purpose: 'signup' })
    });
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Unable to connect to authentication server. Please check your network or try again.'
    };
  }
}

export async function verifyOtp(email, otp, purpose = 'signup') {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otp: otp.trim(), purpose })
    });
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Failed to verify code. Please check your connection.'
    };
  }
}

export async function resendOtp(email, purpose = 'signup') {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), purpose })
    });
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Unable to resend verification code. Please try again.'
    };
  }
}

export async function signup({ name, email }) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim()
      })
    });
    const data = await res.json();
    if (res.ok && data.success && data.token && data.user) {
      setAuthSession(data.user, data.token);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Account creation failed. Please check your connection and try again.'
    };
  }
}

export async function sendLoginOtp(email) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/send-login-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() })
    });
    const data = await res.json();
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Unable to send a verification code. Please check your connection and try again.'
    };
  }
}

export async function loginWithOtp({ email, otp }) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otp: otp.trim() })
    });
    const data = await res.json();
    if (res.ok && data.success && data.token && data.user) {
      setAuthSession(data.user, data.token);
      return { status: res.status, ok: true, ...data };
    }
    if (data && data.message) {
      return { status: res.status, ok: false, success: false, message: data.message };
    }
    return {
      ok: false,
      success: false,
      message: 'Unable to sign in. Please check your connection and try again.'
    };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Unable to sign in. Please check your connection and try again.'
    };
  }
}

export async function login({ name, email }) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name?.trim() || '',
        email: email.trim()
      })
    });
    const data = await res.json();
    if (res.ok && data.success && data.token && data.user) {
      setAuthSession(data.user, data.token);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Login request failed. Please check your connection.'
    };
  }
}

export async function loginWithGoogle({ email, name, avatar, googleId, accessToken, credential } = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, avatar, googleId, accessToken, credential })
    });
    const data = await res.json();
    if (res.ok && data.success && data.token && data.user) {
      setAuthSession(data.user, data.token, data.supabaseSession);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Google Sign-In failed. Please check your connection and try again.'
    };
  }
}

export async function updateProfile({ name, phone }) {
  const token = getStoredToken();
  if (!token) {
    return {
      ok: false,
      success: false,
      message: 'Please sign in to update your profile.'
    };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        ...(name !== undefined ? { name: name.trim() } : {}),
        phone: String(phone || '').trim()
      })
    });
    const data = await res.json();
    if (res.ok && data.success && data.user) {
      setAuthSession(data.user, token);
    }
    return { status: res.status, ok: res.ok, ...data };
  } catch (error) {
    return {
      ok: false,
      success: false,
      message: 'Could not save your mobile number. Please check your connection.'
    };
  }
}

export function setAuthSession(user, token, supabaseSession = null) {
  try {
    const previousUser = getStoredUser();
    if (previousUser?.id && previousUser.id !== user?.id) {
      localStorage.removeItem(SUPABASE_SESSION_KEY);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(TOKEN_KEY, token);
    if (supabaseSession) {
      localStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify({ ...supabaseSession, app_user_id: user.id }));
    }
  } catch (e) {
    console.warn('Could not persist auth session to localStorage', e);
  }
}

export function getStoredUser() {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function getSupabaseAccessToken() {
  let session = null;
  const currentUser = getStoredUser();
  try {
    const storedSession = localStorage.getItem(SUPABASE_SESSION_KEY);
    session = storedSession ? JSON.parse(storedSession) : null;
  } catch {
    session = null;
  }

  if (session?.app_user_id !== currentUser?.id) {
    session = null;
    localStorage.removeItem(SUPABASE_SESSION_KEY);
  }

  const expiresAt = Number(session?.expires_at || 0);
  if (session?.access_token && expiresAt > Math.floor(Date.now() / 1000) + 60) {
    return session.access_token;
  }

  const requestSession = async (path, options) => {
    const response = await fetch(`${API_BASE_URL.replace(/\/+$/, '')}${path}`, options);
    const data = await response.json();
    if (!response.ok || !data.success || !data.session?.access_token) {
      throw new Error(data.message || 'Could not establish a Supabase session. Please sign in again.');
    }
    localStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify({ ...data.session, app_user_id: currentUser?.id }));
    return data.session.access_token;
  };

  if (session?.refresh_token) {
    try {
      return await requestSession('/auth/supabase-refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: session.refresh_token })
      });
    } catch {
      localStorage.removeItem(SUPABASE_SESSION_KEY);
    }
  }

  const appToken = getStoredToken();
  if (!appToken) throw new Error('Please sign in to save or manage delivery addresses.');

  return requestSession('/auth/supabase-session', {
    method: 'POST',
    headers: { Authorization: `Bearer ${appToken}` }
  });
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SUPABASE_SESSION_KEY);
  } catch (e) {
    console.warn('Could not clear auth session', e);
  }
}

export async function fetchCurrentUser() {
  const token = getStoredToken();
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.user) {
        setAuthSession(data.user, token);
        return data.user;
      }
    }
    // Token is invalid/expired
    clearAuthSession();
    return null;
  } catch {
    return getStoredUser();
  }
}
