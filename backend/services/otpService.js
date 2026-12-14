import crypto from 'crypto';
import { dbState } from '../config/db.js';
import { initializeDocument, writeDocument } from '../data/supabaseStore.js';

const OTP_EXPIRY_MINUTES = (() => {
  const configuredMinutes = Number.parseInt(process.env.OTP_EXPIRES_MINUTES || '5', 10);
  return Number.isInteger(configuredMinutes) && configuredMinutes > 0 && configuredMinutes <= 15
    ? configuredMinutes
    : 5;
})();
const OTP_EXPIRY_MS = OTP_EXPIRY_MINUTES * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;
const VERIFICATION_TOKEN_EXPIRY_MS = 15 * 60 * 1000;
let sessions = {};

export async function initializeOtpStore() {
  sessions = await initializeDocument('otp_verifications', {});
}

function serviceError(message, statusCode, extra = {}) {
  return Object.assign(new Error(message), { statusCode, ...extra });
}

async function ensureDatabaseConnected() {
  if (
    !dbState.isConnected &&
    !dbState.isUsingMemoryFallback &&
    process.env.NODE_ENV !== 'test'
  ) {
    throw serviceError('Email verification is temporarily unavailable. Please try again later.', 503);
  }
}

async function saveSessions() {
  await writeDocument('otp_verifications', sessions);
}

function sessionKey(email, purpose) {
  return `${purpose}:${email}`;
}

export function generateSecureOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtp(otp, salt) {
  return crypto.createHash('sha256').update(`${otp}:${salt}`).digest('hex');
}

function hashVerificationToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function maskEmail(email) {
  if (!email || typeof email !== 'string') return '';
  const parts = email.trim().split('@');
  if (parts.length !== 2 || !parts[0]) return email;
  return `${parts[0].charAt(0)}***@${parts[1]}`;
}

export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const regex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return regex.test(email.trim());
}

function validatePurpose(purpose) {
  if (purpose !== 'signup' && purpose !== 'login') {
    throw serviceError('A valid verification purpose is required.', 400);
  }
}

export async function createOtpSession(email, purpose = 'signup') {
  await ensureDatabaseConnected();
  validatePurpose(purpose);
  const normalizedEmail = email.trim().toLowerCase();
  const key = sessionKey(normalizedEmail, purpose);
  const now = new Date();
  const existing = sessions[key];
  if (existing?.verifiedAt && purpose === 'signup') {
    throw serviceError('This verification is already complete. Please continue signing in or registering.', 409);
  }
  if (existing) {
    const elapsed = now.getTime() - new Date(existing.lastSentAt).getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const cooldownRemaining = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw serviceError(`Please wait ${cooldownRemaining} seconds before requesting a new OTP.`, 429, { cooldownRemaining });
    }
  }

  const otp = generateSecureOtp();
  const salt = crypto.randomBytes(16).toString('hex');
  sessions[key] = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    purpose,
    createdAt: now.toISOString(),
    lastSentAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS).toISOString(),
    hashedOtp: hashOtp(otp, salt),
    salt,
    attempts: 0,
    verifiedAt: null,
    verificationTokenHash: null,
    verificationTokenExpiresAt: null
  };
  await saveSessions();
  return {
    id: sessions[key].id,
    otp,
    maskedEmail: maskEmail(normalizedEmail),
    expiryMinutes: OTP_EXPIRY_MINUTES,
    resendCooldownSeconds: 60
  };
}

export async function verifyOtp(email, inputOtp, purpose = 'signup') {
  await ensureDatabaseConnected();
  validatePurpose(purpose);
  const normalizedEmail = email.trim().toLowerCase();
  const key = sessionKey(normalizedEmail, purpose);
  const now = new Date();
  const session = sessions[key];
  if (!session || session.verifiedAt || new Date(session.expiresAt) <= now || !session.hashedOtp) {
    if (session?.verifiedAt) throw serviceError('This verification code has already been used.', 400);
    if (session && new Date(session.expiresAt) <= now) {
      throw serviceError('Verification code has expired. Please request a new OTP.', 400, { isExpired: true });
    }
    throw serviceError('Invalid or expired verification code. Please request a new OTP if needed.', 400);
  }
  if (session.attempts >= MAX_VERIFY_ATTEMPTS) {
    session.hashedOtp = null;
    session.salt = null;
    session.expiresAt = now.toISOString();
    await saveSessions();
    throw serviceError('Maximum verification attempts exceeded. Please request a new OTP.', 429, { isLocked: true });
  }

  const inputHash = hashOtp(inputOtp.trim(), session.salt);
  const hashesMatch = crypto.timingSafeEqual(Buffer.from(inputHash, 'hex'), Buffer.from(session.hashedOtp, 'hex'));
  if (!hashesMatch) {
    session.attempts += 1;
    const attemptsRemaining = Math.max(0, MAX_VERIFY_ATTEMPTS - session.attempts);
    if (!attemptsRemaining) {
      session.hashedOtp = null;
      session.salt = null;
      session.expiresAt = now.toISOString();
    }
    await saveSessions();
    throw serviceError(
      attemptsRemaining
        ? `Invalid verification code. ${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} remaining.`
        : 'Incorrect code. Maximum attempts reached. Please request a new OTP.',
      attemptsRemaining ? 400 : 429,
      { attemptsRemaining }
    );
  }

  session.hashedOtp = null;
  session.salt = null;
  session.verifiedAt = now.toISOString();
  if (purpose === 'login') {
    session.verificationTokenHash = null;
    session.verificationTokenExpiresAt = null;
    session.expiresAt = new Date(now.getTime() + RESEND_COOLDOWN_MS).toISOString();
    await saveSessions();
    return { success: true, email: normalizedEmail };
  }
  const verificationToken = crypto.randomBytes(32).toString('hex');
  const verificationTokenExpiresAt = new Date(now.getTime() + VERIFICATION_TOKEN_EXPIRY_MS);
  session.verificationTokenHash = hashVerificationToken(verificationToken);
  session.verificationTokenExpiresAt = verificationTokenExpiresAt.toISOString();
  session.expiresAt = verificationTokenExpiresAt.toISOString();
  await saveSessions();
  return { success: true, verificationToken, email: normalizedEmail };
}

export async function validateAndConsumeVerificationToken(email, verificationToken) {
  await ensureDatabaseConnected();
  const key = sessionKey(email.trim().toLowerCase(), 'signup');
  const session = sessions[key];
  const now = new Date();
  if (
    !session ||
    !session.verifiedAt ||
    session.verificationTokenHash !== hashVerificationToken(verificationToken) ||
    new Date(session.verificationTokenExpiresAt) <= now ||
    new Date(session.expiresAt) <= now
  ) {
    throw serviceError('Email verification is invalid or has expired. Please verify your email again.', 403);
  }
  delete sessions[key];
  await saveSessions();
  return true;
}

export async function discardOtpSession(sessionId) {
  if (!sessionId) return;
  const entry = Object.entries(sessions).find(([, session]) => session.id === sessionId && !session.verifiedAt);
  if (entry) {
    delete sessions[entry[0]];
    await saveSessions();
  }
}

export const resendOtpSession = createOtpSession;
export default {
  generateSecureOtp, hashOtp, maskEmail, isValidEmail, createOtpSession,
  verifyOtp, validateAndConsumeVerificationToken, resendOtpSession, discardOtpSession
};
