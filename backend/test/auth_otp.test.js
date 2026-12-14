import assert from 'node:assert/strict';
import {
  createOtpSession,
  generateSecureOtp,
  hashOtp,
  initializeOtpStore,
  isValidEmail,
  maskEmail,
  validateAndConsumeVerificationToken,
  verifyOtp
} from '../services/otpService.js';
import { initializeUserStore, userStore } from '../data/userStore.js';

process.env.NODE_ENV = 'test';
await Promise.all([initializeOtpStore(), initializeUserStore()]);

assert.equal(isValidEmail('customer@gmail.com'), true);
assert.equal(isValidEmail('customer@'), false);
assert.equal(maskEmail('ravi@gmail.com'), 'r***@gmail.com');
assert.equal(generateSecureOtp().length, 6);
assert.equal(hashOtp('123456', 'salt-a').length, 64);
assert.notEqual(hashOtp('123456', 'salt-a'), hashOtp('123456', 'salt-b'));

const email = `otp-${Date.now()}@example.com`;
const signupOtp = await createOtpSession(email, 'signup');
const signupResult = await verifyOtp(email, signupOtp.otp, 'signup');
assert.ok(signupResult.verificationToken);
await validateAndConsumeVerificationToken(email, signupResult.verificationToken);
await assert.rejects(
  validateAndConsumeVerificationToken(email, signupResult.verificationToken),
  /invalid or has expired/i
);

const loginEmail = `login-${Date.now()}@example.com`;
const loginOtp = await createOtpSession(loginEmail, 'login');
const loginResult = await verifyOtp(loginEmail, loginOtp.otp, 'login');
assert.equal(loginResult.verificationToken, undefined);
await assert.rejects(createOtpSession(loginEmail, 'login'), /wait/i);

const attemptsEmail = `attempts-${Date.now()}@example.com`;
await createOtpSession(attemptsEmail, 'signup');
for (let attempt = 0; attempt < 5; attempt += 1) {
  await assert.rejects(verifyOtp(attemptsEmail, '000000', 'signup'));
}
await assert.rejects(verifyOtp(attemptsEmail, '111111', 'signup'), /expired/i);

const userEmail = `user-${Date.now()}@example.com`;
const user = await userStore.createUser({ name: 'Test User', email: userEmail, password: 'test-password' });
assert.equal((await userStore.findByEmail(userEmail)).id, user.id);
assert.equal(await userStore.verifyPassword(await userStore.findById(user.id), 'test-password'), true);

console.log('Supabase-backed user and OTP storage behavior tests passed.');
