import { getSupabaseClient, dbState } from '../config/db.js';

const pendingWrites = new Set();
const memoryDocuments = new Map();

export async function readDocument(key, fallbackValue) {
  if (!dbState.isConnected) {
    if (process.env.NODE_ENV !== 'test' && !dbState.isUsingMemoryFallback) {
      throw new Error('Supabase is required for application persistence.');
    }
    return memoryDocuments.has(key) ? memoryDocuments.get(key) : fallbackValue;
  }

  const { data, error } = await getSupabaseClient()
    .from('app_documents')
    .select('data')
    .eq('key', key)
    .maybeSingle();

  if (error) {
    console.error(`[Supabase Store] Error reading "${key}": ${error.message}`);
    throw new Error(`Could not load "${key}" from Supabase: ${error.message}`);
  }

  if (data) {
    memoryDocuments.set(key, data.data);
    return data.data;
  }
  return fallbackValue;
}

export function writeDocument(key, value) {
  memoryDocuments.set(key, value);

  if (!dbState.isConnected) {
    if (process.env.NODE_ENV !== 'test' && !dbState.isUsingMemoryFallback) {
      return Promise.reject(new Error('Supabase is required for application persistence.'));
    }
    return Promise.resolve();
  }

  const write = getSupabaseClient()
    .from('app_documents')
    .upsert({ key, data: value, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    .then(({ error }) => {
      if (error) {
        console.error(`[Supabase Store] Error saving "${key}" to Supabase: ${error.message}`);
        throw new Error(`Could not save "${key}" to Supabase: ${error.message}`);
      }
    });

  pendingWrites.add(write);
  write.finally(() => pendingWrites.delete(write)).catch(() => {});
  return write;
}

export async function initializeDocument(key, seedValue) {
  const stored = await readDocument(key, null);
  if (stored !== null && stored !== undefined) return stored;
  await writeDocument(key, seedValue);
  return seedValue;
}

export async function flushDocumentWrites() {
  while (pendingWrites.size > 0) {
    await Promise.all([...pendingWrites]);
  }
}

export function setMemoryDocumentForTests(key, value) {
  memoryDocuments.set(key, value);
}
