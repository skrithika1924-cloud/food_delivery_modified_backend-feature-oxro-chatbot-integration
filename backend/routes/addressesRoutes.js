import express from 'express';
import { getAuthenticatedSupabaseClient, getSupabaseClient } from '../config/db.js';
import { requireSupabaseAuth } from '../middleware/authMiddleware.js';
import { resolveCustomerId, syncCustomerRecord } from '../data/customerSync.js';

const TABLE = 'customer_addresses';

function toApiAddress(row) {
  return {
    id: row.id,
    label: row.label,
    recipientName: row.full_name,
    phoneNumber: row.phone,
    fullAddress: row.full_address,
    flat: row.flat,
    street: row.street,
    area: row.area,
    landmark: row.landmark,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    lat: Number(row.latitude),
    lng: Number(row.longitude),
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toApiFromAddressesRow(row) {
  return {
    id: String(row.id),
    label: row.label || 'Home',
    recipientName: row.name || row.full_name || '',
    phoneNumber: row.phone || '',
    fullAddress: row.line || row.full_address || '',
    flat: row.flat || '',
    street: row.street || '',
    area: row.area || '',
    landmark: row.landmark || '',
    city: row.city || 'Salem',
    state: row.state || 'Tamil Nadu',
    pincode: row.pin || row.pincode || '',
    lat: Number(row.latitude) || 11.6643,
    lng: Number(row.longitude) || 78.1460,
    isDefault: Boolean(row.is_default),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getFallbackCustomerIds(userId, email) {
  const ids = new Set();
  const preferredId = resolveCustomerId({ customerId: userId, email });
  if (preferredId) ids.add(preferredId);
  if (userId) {
    ids.add(userId);
    ids.add(userId.startsWith('cust-') ? userId : `cust-${userId}`);
  }
  return [...ids];
}

async function loadFromPublicAddresses(userId, email) {
  try {
    const client = getSupabaseClient();
    const customerIds = getFallbackCustomerIds(userId, email);
    const { data, error } = await client
      .from('addresses')
      .select('*')
      .in('customer_id', customerIds)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('Fallback addresses table query notice:', error.message);
      return [];
    }
    return (data || []).map(toApiFromAddressesRow);
  } catch (e) {
    console.warn('Fallback addresses query error:', e.message);
    return [];
  }
}

function normalizeAddress(input = {}) {
  const flat = String(input.flat || '').trim();
  const street = String(input.street || '').trim();
  const area = String(input.area || '').trim();
  const city = String(input.city || '').trim();
  const state = String(input.state || '').trim();
  const pincode = String(input.pincode || input.postalCode || '').trim();
  const latitude = Number(input.latitude ?? input.lat);
  const longitude = Number(input.longitude ?? input.lng);
  const fullAddress = String(input.fullAddress || input.full_address || [flat, street, area, city, state, pincode].filter(Boolean).join(', ')).trim();
  const fullName = String(input.fullName || input.full_name || input.recipientName || '').trim();
  const phone = String(input.phone || input.phoneNumber || '').trim();

  if (!fullName) return { error: 'Full name is required.' };
  if (!phone || phone.length < 7 || phone.length > 20) return { error: 'Enter a valid phone number.' };
  if (!fullAddress) return { error: 'Full address is required.' };
  if (!city || !state) return { error: 'City and state are required.' };
  if (!/^\d{6}$/.test(pincode)) return { error: 'A valid 6-digit PIN code is required.' };
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return { error: 'Valid latitude is required.' };
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return { error: 'Valid longitude is required.' };

  return {
    label: ['Home', 'Work', 'Other'].includes(input.label) ? input.label : 'Home',
    full_name: fullName,
    phone,
    full_address: fullAddress,
    flat,
    street,
    area,
    landmark: String(input.landmark || '').trim(),
    city,
    state,
    pincode,
    latitude,
    longitude
  };
}

async function loadAddresses(supabase, userId, email) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) {
      if (error.code === 'PGRST205' || error.message?.includes('customer_addresses')) {
        return loadFromPublicAddresses(userId, email);
      }
      throw error;
    }
    return (data || []).map(toApiAddress);
  } catch (err) {
    if (err.code === 'PGRST205' || err.message?.includes('customer_addresses')) {
      return loadFromPublicAddresses(userId, email);
    }
    throw err;
  }
}

async function clearOtherDefaults(supabase, userId, exceptId = null, email = null) {
  try {
    let query = supabase
      .from(TABLE)
      .update({ is_default: false, updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('is_default', true);
    if (exceptId) query = query.neq('id', exceptId);
    const { error } = await query;
    if (error) throw error;
  } catch (e) {
    // If table doesn't exist, try public.addresses
    try {
      const client = getSupabaseClient();
      const customerIds = getFallbackCustomerIds(userId, email);
      let q = client
        .from('addresses')
        .update({ is_default: false, updated_at: new Date().toISOString() })
        .in('customer_id', customerIds)
        .eq('is_default', true);
      if (exceptId) q = q.neq('id', exceptId);
      await q;
    } catch {
      // Ignore
    }
  }
}

export function createAddressesRouter({
  authenticate = requireSupabaseAuth,
  getClient = (req) => getAuthenticatedSupabaseClient(req.supabaseAccessToken)
} = {}) {
  const router = express.Router();
  const getCustomerDb = (req) => getClient(req);
  router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const addresses = await loadAddresses(getCustomerDb(req), req.authUser.id, req.authUser.email);
    return res.json({ success: true, count: addresses.length, addresses });
  } catch (error) {
    console.error('Could not load customer addresses:', error.message);
    return res.status(500).json({ success: false, message: 'Could not load saved addresses.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const address = normalizeAddress(req.body);
    if (address.error) return res.status(400).json({ success: false, message: address.error });

    const isDefault = Boolean(req.body.isDefault ?? req.body.is_default);
    const userId = req.authUser.id;
    const supabase = getCustomerDb(req);
    if (isDefault) await clearOtherDefaults(supabase, userId, null, req.authUser.email);

    let savedRow = null;
    try {
      const { data, error } = await supabase
        .from(TABLE)
        .insert({ ...address, user_id: userId, is_default: isDefault })
        .select('*')
        .single();
      if (error) {
        if (error.code === 'PGRST205' || error.message?.includes('customer_addresses')) {
          throw error;
        }
        return res.status(500).json({ success: false, message: 'Could not save the address.' });
      }
      savedRow = toApiAddress(data);
    } catch (insertErr) {
      if (insertErr.code === 'PGRST205' || insertErr.message?.includes('customer_addresses')) {
        // Fallback to public.addresses table
        const client = getSupabaseClient();
        const custId = resolveCustomerId({ customerId: userId, email: req.authUser?.email });

        // Ensure customer record exists to satisfy foreign key constraint without overwriting profile details
        const { data: existingCust } = await client
          .from('customers')
          .select('customer_id, name, phone')
          .eq('customer_id', custId)
          .maybeSingle();
        await syncCustomerRecord({
          customerId: custId,
          email: req.authUser?.email,
          name: existingCust?.name || address.full_name,
          phone: existingCust?.phone || address.phone
        });

        const rowId = String(Date.now() * 1000 + Math.floor(Math.random() * 1000));
        const { data: fallbackData, error: fallbackErr } = await client
          .from('addresses')
          .insert({
            id: rowId,
            customer_id: custId,
            label: address.label,
            name: address.full_name,
            phone: address.phone,
            line: address.full_address,
            city: address.city,
            state: address.state,
            pin: address.pincode,
            landmark: address.landmark,
            latitude: address.latitude,
            longitude: address.longitude,
            address_type: (address.label || 'home').toLowerCase(),
            is_default: isDefault
          })
          .select('*')
          .single();
        if (fallbackErr) throw fallbackErr;
        savedRow = toApiFromAddressesRow(fallbackData);
        if (isDefault) {
          await syncCustomerRecord({
            customerId: custId,
            email: req.authUser?.email,
            defaultAddressId: savedRow.id
          });
        }
      } else {
        throw insertErr;
      }
    }

    const addresses = await loadAddresses(supabase, userId, req.authUser.email);
    return res.status(201).json({ success: true, address: savedRow, addresses });
  } catch (error) {
    console.error('Could not save customer address:', error.message);
    return res.status(500).json({ success: false, message: 'Could not save the address.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const userId = req.authUser.id;
    const supabase = getCustomerDb(req);
    let existing = null;

    try {
      const { data, error: findError } = await supabase
        .from(TABLE)
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', userId)
        .maybeSingle();
      if (findError) throw findError;
      existing = data;
    } catch (e) {
      if (e.code === 'PGRST205' || e.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        const customerIds = getFallbackCustomerIds(userId, req.authUser.email);
        const { data: fbData } = await client
          .from('addresses')
          .select('*')
          .eq('id', req.params.id)
          .in('customer_id', customerIds)
          .maybeSingle();
        if (fbData) existing = fbData;
      } else {
        throw e;
      }
    }

    if (!existing) return res.status(404).json({ success: false, message: 'Address not found.' });

    const previous = existing.full_name ? toApiAddress(existing) : toApiFromAddressesRow(existing);
    const address = normalizeAddress({ ...previous, ...req.body });
    if (address.error) return res.status(400).json({ success: false, message: address.error });

    const isDefault = Boolean(req.body.isDefault ?? existing.is_default);
    if (isDefault) await clearOtherDefaults(supabase, userId, req.params.id, req.authUser.email);

    let updated = null;
    try {
      const { data, error } = await supabase
        .from(TABLE)
        .update({ ...address, is_default: isDefault, updated_at: new Date().toISOString() })
        .eq('id', req.params.id)
        .eq('user_id', userId)
        .select('*')
        .single();
      if (error) throw error;
      updated = toApiAddress(data);
    } catch (updateErr) {
      if (updateErr.code === 'PGRST205' || updateErr.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        const { data: fbUpdated, error: fbErr } = await client
          .from('addresses')
          .update({
            label: address.label,
            name: address.full_name,
            phone: address.phone,
            line: address.full_address,
            city: address.city,
            state: address.state,
            pin: address.pincode,
            landmark: address.landmark,
            latitude: address.latitude,
            longitude: address.longitude,
            is_default: isDefault,
            updated_at: new Date().toISOString()
          })
          .eq('id', req.params.id)
          .select('*')
          .single();
        if (fbErr) throw fbErr;
        updated = toApiFromAddressesRow(fbUpdated);
        if (isDefault) {
          await syncCustomerRecord({
            customerId: resolveCustomerId({ customerId: userId, email: req.authUser?.email }),
            email: req.authUser?.email,
            defaultAddressId: updated.id
          });
        }
      } else {
        throw updateErr;
      }
    }

    return res.json({ success: true, address: updated, addresses: await loadAddresses(supabase, userId, req.authUser.email) });
  } catch (error) {
    console.error('Could not update customer address:', error.message);
    return res.status(500).json({ success: false, message: 'Could not update the address.' });
  }
});

router.put('/:id/default', async (req, res) => {
  try {
    const userId = req.authUser.id;
    const supabase = getCustomerDb(req);

    let existing = null;
    try {
      const { data, error: findError } = await supabase
        .from(TABLE)
        .select('id')
        .eq('id', req.params.id)
        .eq('user_id', userId)
        .maybeSingle();
      if (findError) throw findError;
      existing = data;
    } catch (e) {
      if (e.code === 'PGRST205' || e.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        const customerIds = getFallbackCustomerIds(userId, req.authUser.email);
        const { data: fbData } = await client
          .from('addresses')
          .select('id')
          .eq('id', req.params.id)
          .in('customer_id', customerIds)
          .maybeSingle();
        existing = fbData;
      } else {
        throw e;
      }
    }

    if (!existing) return res.status(404).json({ success: false, message: 'Address not found.' });

    await clearOtherDefaults(supabase, userId, req.params.id, req.authUser.email);

    try {
      const { error } = await supabase
        .from(TABLE)
        .update({ is_default: true, updated_at: new Date().toISOString() })
        .eq('id', req.params.id)
        .eq('user_id', userId);
      if (error) throw error;
    } catch (err) {
      if (err.code === 'PGRST205' || err.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        await client
          .from('addresses')
          .update({ is_default: true, updated_at: new Date().toISOString() })
          .eq('id', req.params.id);
        await syncCustomerRecord({
          customerId: resolveCustomerId({ customerId: userId, email: req.authUser?.email }),
          email: req.authUser?.email,
          defaultAddressId: req.params.id
        });
      } else {
        throw err;
      }
    }

    const addresses = await loadAddresses(supabase, userId, req.authUser.email);
    return res.json({ success: true, addresses, defaultAddress: addresses.find((address) => address.id === req.params.id) });
  } catch (error) {
    console.error('Could not set default customer address:', error.message);
    return res.status(500).json({ success: false, message: 'Could not set the default address.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const userId = req.authUser.id;
    const supabase = getCustomerDb(req);

    let existing = null;
    try {
      const { data, error: findError } = await supabase
        .from(TABLE)
        .select('id,is_default')
        .eq('id', req.params.id)
        .eq('user_id', userId)
        .maybeSingle();
      if (findError) throw findError;
      existing = data;
    } catch (e) {
      if (e.code === 'PGRST205' || e.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        const customerIds = getFallbackCustomerIds(userId, req.authUser.email);
        const { data: fbData } = await client
          .from('addresses')
          .select('id,is_default')
          .eq('id', req.params.id)
          .in('customer_id', customerIds)
          .maybeSingle();
        existing = fbData;
      } else {
        throw e;
      }
    }

    if (!existing) return res.status(404).json({ success: false, message: 'Address not found.' });

    try {
      const { error } = await supabase
        .from(TABLE)
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', userId);
      if (error) throw error;
    } catch (err) {
      if (err.code === 'PGRST205' || err.message?.includes('customer_addresses')) {
        const client = getSupabaseClient();
        await client
          .from('addresses')
          .delete()
          .eq('id', req.params.id);
      } else {
        throw err;
      }
    }

    let addresses = await loadAddresses(supabase, userId, req.authUser.email);
    if (existing.is_default && addresses.length > 0) {
      try {
        const { error: defaultErr } = await supabase
          .from(TABLE)
          .update({ is_default: true, updated_at: new Date().toISOString() })
          .eq('id', addresses[0].id)
          .eq('user_id', userId);
        if (defaultErr) throw defaultErr;
      } catch (e) {
        if (e.code === 'PGRST205' || e.message?.includes('customer_addresses')) {
          const client = getSupabaseClient();
          await client
            .from('addresses')
            .update({ is_default: true, updated_at: new Date().toISOString() })
            .eq('id', addresses[0].id);
        }
      }
      addresses = await loadAddresses(supabase, userId, req.authUser.email);
    }

    if (existing.is_default) {
      await syncCustomerRecord({
        customerId: resolveCustomerId({ customerId: userId, email: req.authUser?.email }),
        email: req.authUser?.email,
        defaultAddressId: addresses.length > 0 ? addresses[0].id : null
      });
    }

    return res.json({ success: true, addresses });
  } catch (error) {
    console.error('Could not delete customer address:', error.message);
    return res.status(500).json({ success: false, message: 'Could not delete the address.' });
  }
});

  return router;
}

export default createAddressesRouter();
