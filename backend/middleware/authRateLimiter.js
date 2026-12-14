/**
 * Rate Limiter for Authentication and OTP Endpoints
 * Prevents IP flooding, OTP enumeration, and email spamming
 */

const ipRequestMap = new Map();
const emailRequestMap = new Map();

const WINDOW_MS = 15 * 60 * 1000; // 15-minute rolling window
const MAX_IP_REQUESTS = 20; // Maximum OTP requests per IP in 15 mins
const MAX_EMAIL_SENDS = 6; // Maximum OTP sends per email in 15 mins
const MAX_EMAIL_VERIFICATIONS = 20; // Across sends/resends, bounded by the per-code attempt limit

// Prune expired records every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of ipRequestMap.entries()) {
    if (now - record.startTime > WINDOW_MS) {
      ipRequestMap.delete(key);
    }
  }
  for (const [key, record] of emailRequestMap.entries()) {
    if (now - record.startTime > WINDOW_MS) {
      emailRequestMap.delete(key);
    }
  }
}, 10 * 60 * 1000).unref();

export function otpRateLimiter(req, res, next) {
  const isLoginRequest = req.path === '/login';
  const isVerification = req.path === '/verify-otp' || (isLoginRequest && Boolean(req.body?.otp));
  const isSend = ['/send-otp', '/send-login-otp', '/resend-otp'].includes(req.path);

  if (!isVerification && !isSend) return next();

  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const purpose = req.path === '/send-login-otp' || isLoginRequest
    ? 'login'
    : req.path === '/send-otp'
      ? 'signup'
      : (req.body?.purpose || 'signup');
  const now = Date.now();

  // 1. Check IP Limit
  let ipRecord = ipRequestMap.get(ip);
  if (!ipRecord || now - ipRecord.startTime > WINDOW_MS) {
    ipRecord = { count: 1, startTime: now };
    ipRequestMap.set(ip, ipRecord);
  } else {
    ipRecord.count += 1;
    if (ipRecord.count > MAX_IP_REQUESTS) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests from this IP address. Please try again after 15 minutes.'
      });
    }
  }

  // Keep send/resend and verification budgets separate so a resend remains usable.
  if (email) {
    const action = isSend ? 'send' : 'verify';
    const emailKey = `${email}:${purpose}:${action}`;
    const limit = isSend ? MAX_EMAIL_SENDS : MAX_EMAIL_VERIFICATIONS;
    let emailRecord = emailRequestMap.get(emailKey);
    if (!emailRecord || now - emailRecord.startTime > WINDOW_MS) {
      emailRecord = { count: 1, startTime: now };
      emailRequestMap.set(emailKey, emailRecord);
    } else {
      emailRecord.count += 1;
      if (emailRecord.count > limit) {
        return res.status(429).json({
          success: false,
          message: isSend
            ? 'Too many verification requests for this email address. Please try again in 15 minutes.'
            : 'Too many verification attempts for this email address. Please try again in 15 minutes.'
        });
      }
    }
  }

  next();
}

export function resetRateLimitsForTest() {
  ipRequestMap.clear();
  emailRequestMap.clear();
}
