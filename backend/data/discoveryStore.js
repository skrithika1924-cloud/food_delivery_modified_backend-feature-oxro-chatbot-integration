import { ALL_30_CATEGORIES } from './categoriesData.js';
import { LOCATIONS } from './locationsData.js';
import { DINEOUT_RESTAURANTS, RESTAURANTS } from './restaurantsData.js';
import { initializeDocument } from './supabaseStore.js';

export const discoveryData = {
  categories: [],
  restaurants: [],
  dineoutVenues: [],
  locations: []
};

export async function initializeDiscoveryStore() {
  const [categories, restaurants, dineoutVenues, locations] = await Promise.all([
    initializeDocument('categories', ALL_30_CATEGORIES),
    initializeDocument('restaurants', RESTAURANTS),
    initializeDocument('dineout_venues', DINEOUT_RESTAURANTS),
    initializeDocument('locations', LOCATIONS)
  ]);
  discoveryData.categories = categories;
  discoveryData.restaurants = restaurants;
  discoveryData.dineoutVenues = dineoutVenues;
  discoveryData.locations = locations;
}
