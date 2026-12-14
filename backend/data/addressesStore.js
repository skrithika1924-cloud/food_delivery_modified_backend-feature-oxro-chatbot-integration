import { SAVED_ADDRESSES } from './locationsData.js';
import { initializeDocument, writeDocument } from './supabaseStore.js';

export const addressesStore = { data: [] };

export async function initializeAddressesStore() {
  addressesStore.data = await initializeDocument('saved_addresses', [...SAVED_ADDRESSES]);
}

export async function saveAddresses() {
  await writeDocument('saved_addresses', addressesStore.data);
}
