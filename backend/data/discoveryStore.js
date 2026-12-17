import { ALL_30_CATEGORIES } from './categoriesData.js';
import { LOCATIONS } from './locationsData.js';
import { DINEOUT_RESTAURANTS, RESTAURANTS } from './restaurantsData.js';
import { initializeDocument, writeDocument } from './supabaseStore.js';

export const discoveryData = {
  categories: [],
  restaurants: [],
  dineoutVenues: [],
  locations: []
};

/** Recursively rewrites legacy Unsplash `auto=format` URLs to `fm=webp`. */
function upgradeUnsplashUrlsToWebp(node) {
  if (typeof node === 'string') {
    if (node.includes('images.unsplash.com') && node.includes('auto=format')) {
      return { value: node.replace(/auto=format/g, 'fm=webp'), changed: true };
    }
    return { value: node, changed: false };
  }
  if (Array.isArray(node)) {
    let changed = false;
    const value = node.map((item) => {
      const res = upgradeUnsplashUrlsToWebp(item);
      if (res.changed) changed = true;
      return res.value;
    });
    return { value, changed };
  }
  if (node && typeof node === 'object') {
    let changed = false;
    const value = {};
    for (const [k, v] of Object.entries(node)) {
      const res = upgradeUnsplashUrlsToWebp(v);
      if (res.changed) changed = true;
      value[k] = res.value;
    }
    return { value, changed };
  }
  return { value: node, changed: false };
}

async function initWebpDocument(key, seedValue) {
  const doc = await initializeDocument(key, seedValue);
  const { value, changed } = upgradeUnsplashUrlsToWebp(doc);
  if (changed) {
    await writeDocument(key, value);
  }
  return value;
}

export async function initializeDiscoveryStore() {
  const [categories, restaurants, dineoutVenues, locations] = await Promise.all([
    initWebpDocument('categories', ALL_30_CATEGORIES),
    initWebpDocument('restaurants', RESTAURANTS),
    initWebpDocument('dineout_venues', DINEOUT_RESTAURANTS),
    initializeDocument('locations', LOCATIONS)
  ]);
  discoveryData.categories = categories;
  discoveryData.restaurants = restaurants;
  discoveryData.dineoutVenues = dineoutVenues;
  discoveryData.locations = locations;
}
