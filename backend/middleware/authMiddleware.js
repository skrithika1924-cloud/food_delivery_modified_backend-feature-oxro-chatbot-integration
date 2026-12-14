import jwt from 'jsonwebtoken';
import { getSupabaseClient } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'oxro_super_secret_jwt_key_2026_change_in_production';

/**
 * Optional Authentication Middleware
 * Populates req.user if valid token provided; falls back to guest or demo context if not
 */
export function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (token && token !== 'null' && token !== 'undefined') {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        return next();
      }
    }
  } catch (err) {
    // Token expired or invalid
  }

  // Fallback demo user if header specifies demo or params provide userId
  const fallbackId = req.headers['x-user-id'] || req.query.userId || req.body?.userId;
  if (fallbackId) {
    req.user = {
      id: fallbackId,
      name: req.headers['x-user-name'] || req.query.userName || req.body?.userName || 'Priya Sharma',
      role: 'user'
    };
  } else {
    // Default demo user for development
    req.user = {
      id: 'user-demo-001',
      name: 'Priya Sharma',
      role: 'user'
    };
  }

  next();
}

/**
 * Strict Authentication Middleware
 * Returns 401 if valid token is missing
 */
export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Allow fallback if x-user-id is supplied in dev
      if (process.env.NODE_ENV !== 'production' && (req.headers['x-user-id'] || req.query.userId)) {
        req.user = {
          id: req.headers['x-user-id'] || req.query.userId,
          name: req.headers['x-user-name'] || 'Customer',
          role: 'user'
        };
        return next();
      }
      return res.status(401).json({
        success: false,
        message: 'Authentication token required. Please log in.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
}

export async function requireSupabaseAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Supabase access token required.' });
  }

  const accessToken = authHeader.slice('Bearer '.length).trim();
  if (!accessToken) {
    return res.status(401).json({ success: false, message: 'Supabase access token required.' });
  }

  try {
    const { data, error } = await getSupabaseClient().auth.getUser(accessToken);
    if (error || !data?.user?.id) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Supabase access token.' });
    }

    req.authUser = data.user;
    req.supabaseAccessToken = accessToken;
    return next();
  } catch {
    return res.status(503).json({ success: false, message: 'Authentication service is unavailable.' });
  }
}

export default { authenticateToken, requireAuth };
