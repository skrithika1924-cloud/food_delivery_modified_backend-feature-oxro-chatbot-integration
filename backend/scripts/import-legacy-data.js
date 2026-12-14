import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import connectDB, { getSupabaseClient } from '../config/db.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(scriptDir, '../data');
const confirm = process.argv.includes('--confirm');
const replace = process.argv.includes('--replace');

if (!confirm) {
  console.error('Refusing to import without --confirm. Add --replace only when intentionally replacing Supabase documents.');
  process.exit(1);
}

async function loadFiles(names) {
  const results = [];
  for (const name of names) {
    try {
      const content = await fs.readFile(path.join(dataDir, name), 'utf8');
      const parsed = JSON.parse(content);
      results.push(...(Array.isArray(parsed) ? parsed : [parsed]));
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw new Error(`Could not read legacy file "${name}": ${error.message}`);
    }
  }
  return results;
}

function uniqueRows(rows, keyOf) {
  const map = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (key !== undefined && key !== null) map.set(String(key), row);
  }
  return [...map.values()];
}

const imports = {
  users: async () => uniqueRows(await loadFiles(['users.json', 'User.json', 'users.export.json']), (row) => row.id || row._id || row.email),
  orders: async () => uniqueRows(await loadFiles(['orders.json', 'Order.json', 'orders.export.json']), (row) => row.orderId || row._id),
  coupons: async () => uniqueRows(await loadFiles(['coupons.json', 'Coupon.json', 'coupons.export.json']), (row) => String(row.code || '').toUpperCase()),
  wallets: async () => {
    const rows = await loadFiles(['wallets.json', 'Wallet.json', 'Wallets.json']);
    return Object.assign({}, ...rows.map((row) => row.userId ? { [row.userId]: row } : row));
  },
  wallet_topups: async () => {
    const rows = await loadFiles(['topups.json', 'WalletTopUp.json', 'WalletTopups.json']);
    return Object.assign({}, ...rows.map((row) => {
      if (!row.topUpId) return row;
      const amountInPaise = Number(row.amountInPaise ?? row.amount) || 0;
      return {
        [row.topUpId]: {
          ...row,
          amountInPaise,
          amountInRupees: Number(row.amountInRupees) || amountInPaise / 100
        }
      };
    }));
  },
  wallet_ledger: async () => uniqueRows(await loadFiles(['smart_change_ledger.json', 'WalletTransaction.json', 'WalletTransactions.json']), (row) => row.transactionId || row._id),
  saved_addresses: async () => uniqueRows(await loadFiles(['saved_addresses.json', 'addresses.json']), (row) => row.id || row._id),
  dineout_bookings: async () => uniqueRows(await loadFiles(['dineout_bookings.json', 'bookings.json']), (row) => row.bookingId || row._id),
  categories: async () => uniqueRows(await loadFiles(['categories.json', 'Category.json', 'categories.export.json']), (row) => row.id || row._id),
  restaurants: async () => uniqueRows(await loadFiles(['restaurants.json', 'Restaurant.json', 'restaurants.export.json']), (row) => row.id || row._id),
  dineout_venues: async () => uniqueRows(await loadFiles(['dineout_venues.json', 'DineoutVenue.json', 'dineout_venues.export.json']), (row) => row.id || row._id),
  locations: async () => uniqueRows(await loadFiles(['locations.json', 'Location.json', 'locations.export.json']), (row) => row.id || row._id),
  otp_verifications: async () => {
    const rows = await loadFiles(['OtpVerification.json', 'OtpVerifications.json']);
    return Object.fromEntries(rows.filter((row) => row.email && row.purpose)
      .map((row) => [`${row.purpose}:${String(row.email).toLowerCase()}`, row]));
  }
};

await connectDB();
const supabase = getSupabaseClient();
let imported = 0;
for (const [key, load] of Object.entries(imports)) {
  const legacy = await load();
  if (!legacy || (Array.isArray(legacy) && !legacy.length) || (!Array.isArray(legacy) && !Object.keys(legacy).length)) continue;
  let value = legacy;
  if (!replace) {
    const { data: current, error } = await supabase.from('app_documents').select('data').eq('key', key).maybeSingle();
    if (error) throw new Error(`Could not read current "${key}" document: ${error.message}`);
    const currentData = current?.data;
    if (Array.isArray(legacy)) {
      const idField = key === 'users'
        ? (row) => row.id || row.email
        : key === 'orders'
          ? (row) => row.orderId
          : key === 'coupons'
            ? (row) => row.code
            : key === 'wallet_ledger'
              ? (row) => row.transactionId
              : (row) => row.id || row._id;
      value = uniqueRows([...(Array.isArray(currentData) ? currentData : []), ...legacy], idField);
    } else {
      value = { ...(currentData && typeof currentData === 'object' ? currentData : {}), ...legacy };
    }
  }
  const { error } = await supabase.from('app_documents').upsert({
    key,
    data: value,
    updated_at: new Date().toISOString()
  }, { onConflict: 'key' });
  if (error) throw new Error(`Could not import "${key}": ${error.message}`);
  imported += 1;
  console.log(`Imported legacy document "${key}".`);
}

if (!imported) console.log('No legacy JSON documents were found in backend/data; nothing was changed.');
else console.log(`Completed explicit legacy import of ${imported} document(s).`);
