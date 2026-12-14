import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const dbState = {
  isConnected: false,
  provider: 'supabase',
  isUsingMemoryFallback: false
};

let supabaseClient;

export function getSupabaseClient() {
  if (!supabaseClient) {
    throw new Error('Supabase is not connected. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.');
  }
  return supabaseClient;
}

export function getAuthenticatedSupabaseClient(accessToken) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !publicKey || !accessToken) {
    throw new Error('Supabase user-scoped client configuration is missing.');
  }

  return createClient(supabaseUrl, publicKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } }
  });
}

/**
 * Create an isolated, ephemeral Supabase client for user session operations
 * (e.g. verifyOtp, refreshSession) so the shared service-role singleton is never
 * overwritten with a user's authenticated JWT.
 */
export function createSupabaseAuthClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const authKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (isPlaceholderValue(supabaseUrl) || isPlaceholderValue(authKey)) {
    throw new Error('Supabase auth client configuration is missing.');
  }

  return createClient(supabaseUrl, authKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
  });
}

function isPlaceholderValue(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  return (
    !trimmed ||
    trimmed.includes('YOUR_PROJECT_REF') ||
    trimmed === 'your_server_only_secret_key' ||
    trimmed === 'your_project_anon_or_publishable_key'
  );
}

async function enableMemoryFallback(reason) {
  dbState.isConnected = false;
  dbState.provider = 'memory';
  dbState.isUsingMemoryFallback = true;
  if (reason && process.env.NODE_ENV !== 'test') {
    console.warn(`⚠️ [DB Fallback] ${reason} Starting with temporary in-memory storage (data is lost on restart).`);
  }
  const { initializeStores } = await import('../data/initializeStores.js');
  await initializeStores();
  return false;
}

export async function connectDB() {
  if (process.env.NODE_ENV === 'test' && !process.env.SUPABASE_URL) {
    return enableMemoryFallback();
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serverKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (isPlaceholderValue(supabaseUrl) || isPlaceholderValue(serverKey)) {
    if (process.env.NODE_ENV !== 'production') {
      return enableMemoryFallback('Supabase credentials are not configured in backend/.env.');
    }
    throw new Error('Supabase configuration is missing. Set SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in backend/.env.');
  }

  supabaseClient = createClient(supabaseUrl, serverKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    const { error } = await supabaseClient.from('app_documents').select('key').limit(1);
    if (error) {
      const isMissingTable =
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        /app_documents/i.test(error.message || '');
      if (isMissingTable && process.env.NODE_ENV !== 'production') {
        console.warn(`⚠️ [Supabase] public.app_documents unavailable: ${error.message} (${error.code})`);
        return enableMemoryFallback('Supabase table public.app_documents is missing.');
      }

      dbState.isConnected = false;
      dbState.provider = 'supabase';
      dbState.isUsingMemoryFallback = false;
      console.error(`❌ [Supabase] Could not query public.app_documents: ${error.message} (${error.code})`);
      throw new Error(`Supabase table public.app_documents is unavailable: ${error.message}`);
    }

    dbState.isConnected = true;
    dbState.provider = 'supabase';
    dbState.isUsingMemoryFallback = false;
    console.log('✅ [Supabase] Connected successfully. Document store verified.');
    const { initializeStores } = await import('../data/initializeStores.js');
    await initializeStores();
    return true;
  } catch (err) {
    dbState.isConnected = false;
    dbState.provider = 'supabase';
    dbState.isUsingMemoryFallback = false;
    console.error(`❌ [Supabase] Database connection failed: ${err.message}`);
    throw err;
  }
}

export default connectDB;
