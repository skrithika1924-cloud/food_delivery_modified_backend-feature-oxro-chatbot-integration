import bcrypt from 'bcryptjs';
import { initializeDocument, writeDocument } from './supabaseStore.js';
import { syncCustomerRecord } from './customerSync.js';

export function normalizePhoneNumber(phone) {
  return String(phone || '').trim();
}

export function isValidPhoneNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

const DEFAULT_DEMO_USER = {
  id: 'user-demo-001',
  name: 'Priya Sharma',
  email: 'priya.foodie@example.com',
  passwordHash: '$2b$10$NEsNv6D14kA/66UBbyBSLuaDJpNXphb2vgF4yDeVnhQkMQSLufTWy',
  emailVerified: true,
  role: 'user',
  memberSince: 'March 2026',
  createdAt: '2026-10-26T04:48:04.708Z'
};

let users = [];

export async function initializeUserStore() {
  users = await initializeDocument('users', [DEFAULT_DEMO_USER]);
  if (
    process.env.NODE_ENV !== 'production' &&
    !users.some((user) => user.email?.toLowerCase() === DEFAULT_DEMO_USER.email)
  ) {
    users.unshift({ ...DEFAULT_DEMO_USER });
    await saveUsers();
  }
}

async function saveUsers() {
  return writeDocument('users', users);
}

export const userStore = {
  async getAllUsers() {
    return users.map(({ passwordHash, ...safeUser }) => safeUser);
  },

  async findByEmail(email) {
    if (!email) return null;
    const normalized = email.trim().toLowerCase();
    return users.find((user) => user.email.toLowerCase() === normalized) || null;
  },

  async findById(id) {
    if (!id) return null;
    return users.find((user) => user.id === id) || null;
  },

  async createUser({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (await this.findByEmail(normalizedEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const newUser = {
      id: `usr-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      email: normalizedEmail,
      ...(passwordHash ? { passwordHash } : {}),
      emailVerified: true,
      role: 'user',
      memberSince: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date()),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await saveUsers();
    await syncCustomerRecord({
      email: newUser.email,
      name: newUser.name,
      emailVerifiedAt: newUser.createdAt
    });
    const { passwordHash: _hash, ...safeUser } = newUser;
    return safeUser;
  },

  async findOrCreateGoogleUser({ name, email, avatar, googleId }) {
    const normalizedEmail = email.trim().toLowerCase();
    let existing = await this.findByEmail(normalizedEmail);
    if (existing) {
      let dirty = false;
      if (avatar && !existing.avatar) {
        existing.avatar = avatar;
        dirty = true;
      }
      if (name?.trim() && (!existing.name || existing.name === existing.email?.split('@')[0])) {
        existing.name = name.trim();
        dirty = true;
      }
      if (dirty) {
        await saveUsers();
      }
      await syncCustomerRecord({
        email: existing.email,
        name: existing.name,
        phone: existing.phone,
        avatar: existing.avatar,
        emailVerifiedAt: existing.createdAt,
        phoneVerifiedAt: existing.phoneVerifiedAt
      });
      return existing;
    }

    const newUser = {
      id: `usr-g-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name?.trim() || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      avatar: avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || normalizedEmail)}&background=FF5200&color=fff`,
      googleId: googleId || '',
      authProvider: 'google',
      emailVerified: true,
      role: 'user',
      memberSince: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date()),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await saveUsers();
    await syncCustomerRecord({
      email: newUser.email,
      name: newUser.name,
      avatar: newUser.avatar,
      emailVerifiedAt: newUser.createdAt
    });
    return newUser;
  },

  async updateProfile(userId, { name, phone } = {}) {
    const user = await this.findById(userId);
    if (!user) {
      const error = new Error('User account not found.');
      error.statusCode = 404;
      throw error;
    }

    const now = new Date().toISOString();
    if (phone !== undefined) {
      const cleanPhone = normalizePhoneNumber(phone);
      if (!isValidPhoneNumber(cleanPhone)) {
        const error = new Error('Please enter a valid mobile number (at least 10 digits).');
        error.statusCode = 400;
        throw error;
      }
      user.phone = cleanPhone;
      user.phoneVerifiedAt = now;
    }

    if (typeof name === 'string' && name.trim().length >= 2) {
      user.name = name.trim();
    }

    user.updatedAt = now;
    await saveUsers();
    await syncCustomerRecord({
      email: user.email,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar,
      emailVerifiedAt: user.createdAt,
      phoneVerifiedAt: user.phoneVerifiedAt || (user.phone ? now : undefined)
    });

    const { passwordHash: _hash, ...safeUser } = user;
    return safeUser;
  },

  async verifyPassword(user, password) {
    if (!user || !user.passwordHash) return false;
    return bcrypt.compare(password, user.passwordHash);
  },

  async _resetStore() {
    users = [];
    await saveUsers();
  }
};

export default userStore;
