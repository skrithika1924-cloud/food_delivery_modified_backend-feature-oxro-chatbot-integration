import { dbState, getSupabaseClient } from '../config/db.js';

const PLACEHOLDER_EMAILS = new Set(['customer@example.com']);

export function normalizeCustomerEmail(email) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanEmail || !cleanEmail.includes('@') || PLACEHOLDER_EMAILS.has(cleanEmail)) {
    return '';
  }
  return cleanEmail;
}

export function resolveCustomerId({ customerId, email, fallbackId = 'cust-guest' } = {}) {
  const cleanEmail = normalizeCustomerEmail(email);
  if (cleanEmail) {
    return `cust-${cleanEmail}`;
  }

  const cleanId = typeof customerId === 'string' ? customerId.trim() : '';
  if (cleanId) {
    return cleanId.startsWith('cust-') ? cleanId : `cust-${cleanId}`;
  }

  return fallbackId;
}

/**
 * Upsert a customer profile into Supabase `public.customers` so signups,
 * logins, profile updates, orders, wallets, addresses, and bookings stay synchronized.
 */
export async function syncCustomerRecord({
  customerId,
  email,
  name,
  phone,
  avatar,
  emailVerifiedAt,
  phoneVerifiedAt,
  defaultAddressId
} = {}) {
  if (!dbState.isConnected || process.env.NODE_ENV === 'test') {
    return null;
  }

  const cleanEmail = normalizeCustomerEmail(email);
  const resolvedId = resolveCustomerId({ customerId, email: cleanEmail, fallbackId: '' });
  if (!resolvedId) {
    return null;
  }

  const payload = {
    customer_id: resolvedId,
    account_status: 'active',
    updated_at: new Date().toISOString()
  };

  if (cleanEmail) {
    payload.email = cleanEmail;
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (cleanName && cleanName !== 'Valued Customer' && cleanName !== 'null') {
    payload.name = cleanName;
  }

  const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
  if (cleanPhone && cleanPhone !== 'null') {
    payload.phone = cleanPhone;
  }

  const cleanAvatar = typeof avatar === 'string' ? avatar.trim() : '';
  if (cleanAvatar) {
    payload.profile_image_url = cleanAvatar;
  }

  if (emailVerifiedAt) {
    payload.email_verified_at = emailVerifiedAt;
  }

  if (phoneVerifiedAt) {
    payload.phone_verified_at = phoneVerifiedAt;
  }

  if (defaultAddressId !== undefined) {
    payload.default_address_id = defaultAddressId || null;
  }

  const { data, error } = await getSupabaseClient()
    .from('customers')
    .upsert(payload, { onConflict: 'customer_id' })
    .select('*')
    .maybeSingle();

  if (error) {
    console.warn(`[Customers Sync] Could not save customer "${resolvedId}" to Supabase:`, error.message);
    return null;
  }

  return data;
}

export default syncCustomerRecord;
