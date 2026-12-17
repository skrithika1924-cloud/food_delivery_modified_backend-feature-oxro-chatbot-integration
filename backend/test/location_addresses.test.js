/**
 * Unit & Integration Tests for Location and Saved Addresses API
 * Run via: node backend/test/location_addresses.test.js
 */

import http from 'http';
import app from '../server.js';
import { initializeDiscoveryStore } from '../data/discoveryStore.js';

const TEST_PORT = 5077;
const BASE_URL = `http://localhost:${TEST_PORT}`;

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  process.env.NODE_ENV = 'test';
  await initializeDiscoveryStore();
  console.log('--- Starting Location, Addresses & Restaurant Discovery API Test Suite ---');
  let server;
  let passed = 0;
  let failed = 0;
  const nativeFetch = globalThis.fetch;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    globalThis.fetch = (input, options) => {
      const url = typeof input === 'string' ? input : input.url;
      if (url.startsWith(BASE_URL)) return nativeFetch(input, options);

      if (url.includes('maps.googleapis.com/maps/api/geocode/json?latlng=')) {
        return Promise.resolve(new Response(JSON.stringify({
          status: 'OK',
          results: [{
            formatted_address: '12 Test Road, Fairlands, Salem, Tamil Nadu 636016, India',
            geometry: { location: { lat: 11.6738, lng: 78.1435 } },
            address_components: [
              { long_name: 'Test Road', types: ['route'] },
              { long_name: 'Fairlands', types: ['sublocality'] },
              { long_name: 'Salem', types: ['locality'] },
              { long_name: 'Tamil Nadu', types: ['administrative_area_level_1'] },
              { long_name: '636016', types: ['postal_code'] }
            ]
          }]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      if (url.includes('nominatim.openstreetmap.org/reverse')) {
        return Promise.resolve(new Response(JSON.stringify({
          display_name: '12 Test Road, Fairlands, Salem, Tamil Nadu 636016, India',
          address: { road: 'Test Road', suburb: 'Fairlands', city: 'Salem', state: 'Tamil Nadu', postcode: '636016' }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      return nativeFetch(input, options);
    };

    server = app.listen(TEST_PORT);
    // Wait for server to be responsive
    await new Promise((r) => setTimeout(r, 600));

    // 1. Test GET /api/health
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'healthy', 'Health check returns 200 OK');

    const categories = await request('/api/categories');
    assert(categories.status === 200 && categories.data.total > 0, 'Categories API reads seeded discovery data');
    const dineout = await request('/api/dineout');
    assert(dineout.status === 200 && dineout.data.count > 0, 'Dineout API reads seeded venue data');
    const locations = await request('/api/locations');
    assert(locations.status === 200 && locations.data.count > 0, 'Locations API reads seeded discovery data');

    // Address endpoints require a verified Supabase token, even if a caller supplies a user ID.
    const listRes = await request('/api/addresses');
    assert(listRes.status === 401, 'GET /api/addresses rejects requests without Supabase Auth');
    const spoofedAddressRes = await request('/api/addresses', {
      method: 'POST',
      body: JSON.stringify({ user_id: 'another-customer-id', full_name: 'Test', full_address: 'Test', pincode: '636016' })
    });
    assert(spoofedAddressRes.status === 401, 'POST /api/addresses ignores caller-supplied user IDs without verified auth');
    const legacySavedRes = await request('/api/locations/saved');
    assert(legacySavedRes.status === 404, 'Legacy global saved-address route is no longer available');

    // Reverse-geocoding providers are mocked to keep this test deterministic.
    const reverseRes = await request('/api/location/reverse-geocode?lat=11.6738&lng=78.1435');
    assert(
      reverseRes.status === 200 && reverseRes.data.success && reverseRes.data.address.city === 'Salem' && reverseRes.data.address.pincode === '636016',
      'GET /api/location/reverse-geocode returns full locality fields'
    );

    // Reject invalid and out-of-range coordinates.
    const invalidCoordsRes = await request('/api/location/reverse-geocode?lat=invalid&lng=xyz');
    assert(invalidCoordsRes.status === 400 && !invalidCoordsRes.data.success, 'GET /api/location/reverse-geocode rejects invalid coordinates');
    const outOfRangeCoordsRes = await request('/api/location/reverse-geocode?lat=91&lng=181');
    assert(outOfRangeCoordsRes.status === 400 && !outOfRangeCoordsRes.data.success, 'GET /api/location/reverse-geocode rejects out-of-range coordinates');

    // 10. Test GET /api/location/places (autocomplete search)
    const placesRes = await request('/api/location/places?input=Indiranagar');
    assert(placesRes.status === 200 && Array.isArray(placesRes.data.predictions), 'GET /api/location/places returns autocomplete predictions');

    // 10b. Test GET /api/location/geocode progressive fallback for custom street addresses
    const customGeocodeRes = await request('/api/location/geocode?address=27%2F5%20abirami%20garden%2C%20Fairlands%2C%20Salem%20636016');
    assert(
      customGeocodeRes.status === 200 &&
      customGeocodeRes.data.success &&
      Number.isFinite(Number(customGeocodeRes.data.location?.lat)) &&
      Number.isFinite(Number(customGeocodeRes.data.location?.lng)),
      'GET /api/location/geocode locates custom typed street + PIN address'
    );

    // 11. Test POST /api/location/check-service (serviceable area)
    const serviceRes = await request('/api/location/check-service', {
      method: 'POST',
      body: JSON.stringify({ address: 'Indiranagar, Bengaluru' })
    });
    assert(serviceRes.status === 200 && serviceRes.data.serviceable, 'POST /api/location/check-service confirms serviceable location');

    // 12. Test POST /api/location/check-service (unserviceable area)
    const unserviceableRes = await request('/api/location/check-service', {
      method: 'POST',
      body: JSON.stringify({ address: 'Antarctica Glacier Base, South Pole' })
    });
    assert(unserviceableRes.status === 200 && !unserviceableRes.data.serviceable, 'POST /api/location/check-service flags unserviceable locations');

    // 13. Test GET /api/restaurants with Indiranagar coordinates (serviceable area)
    const resIndiranagar = await request('/api/restaurants?lat=12.9784&lng=77.6408&location=Indiranagar');
    assert(
      resIndiranagar.status === 200 &&
      resIndiranagar.data.success &&
      resIndiranagar.data.count > 0 &&
      resIndiranagar.data.restaurants[0].distance,
      'GET /api/restaurants calculates distance and delivery for Indiranagar'
    );

    // 14. Test GET /api/restaurants with Salem coordinates (Salem, Tamil Nadu)
    const resSalem = await request('/api/restaurants?lat=11.6643&lng=78.1460&location=Salem');
    assert(
      resSalem.status === 200 &&
      resSalem.data.success &&
      resSalem.data.restaurants.some((r) => r.name.toLowerCase().includes('salem') || r.city === 'Salem'),
      'GET /api/restaurants returns authentic Salem restaurants for Salem coordinates'
    );

    // 15. Test GET /api/restaurants with unserviceable coordinates (remote ocean)
    const resUnserviceable = await request('/api/restaurants?lat=-75.2&lng=0.0');
    assert(
      resUnserviceable.status === 200 &&
      resUnserviceable.data.count === 0 &&
      !resUnserviceable.data.isServiceable,
      'GET /api/restaurants correctly returns empty list and isServiceable=false for unserved area'
    );

  } catch (error) {
    console.error('Test Suite encountered an error:', error);
    failed++;
  } finally {
    globalThis.fetch = nativeFetch;
    if (server) {
      server.close();
    }
    console.log(`\n--- Test Results: ${passed} passed, ${failed} failed ---`);
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
