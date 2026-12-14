import express from 'express';
import { discoveryData } from '../data/discoveryStore.js';

const router = express.Router();

// 1. GET /api/locations - Get all locations or search
router.get('/', (req, res) => {
  try {
    const { search, city } = req.query;
    let list = discoveryData.locations;

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (loc) =>
          loc.name.toLowerCase().includes(q) ||
          loc.area.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.pincode.includes(q) ||
          (loc.tag && loc.tag.toLowerCase().includes(q))
      );
    }

    if (city) {
      list = list.filter((loc) => loc.city.toLowerCase() === city.toLowerCase());
    }

    res.json({
      success: true,
      count: list.length,
      locations: list
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. POST /api/locations/check-service - Check if address is serviceable & get delivery metrics
router.post('/check-service', (req, res) => {
  try {
    const { address, lat, lng } = req.body;
    const queryStr = (address || '').toLowerCase();

    // Check against popular active delivery locations
    const matched = discoveryData.locations.find(
      (loc) =>
        queryStr.includes(loc.city.toLowerCase()) ||
        queryStr.includes(loc.area.toLowerCase()) ||
        (loc.pincode && queryStr.includes(loc.pincode)) ||
        queryStr.includes(loc.name.toLowerCase().split(',')[0].trim())
    );

    if (matched) {
      return res.json({
        success: true,
        serviceable: true,
        zone: matched.name,
        estimatedDeliveryTime: matched.estimatedDeliveryTime || '20-30 mins',
        deliveryFee: matched.deliveryFee ?? 25,
        activeRestaurants: matched.activeRestaurantsCount || 100,
        message: `Fast delivery available in ${matched.name}!`
      });
    }

    // Default coverage rule: If in major cities (Bengaluru, Delhi, Mumbai, Hyderabad)
    const isMajorCity = ['bengaluru', 'bangalore', 'delhi', 'mumbai', 'hyderabad'].some((c) =>
      queryStr.includes(c)
    );

    if (isMajorCity) {
      return res.json({
        success: true,
        serviceable: true,
        zone: 'Standard Express Zone',
        estimatedDeliveryTime: '30-40 mins',
        deliveryFee: 35,
        activeRestaurants: 45,
        message: 'Delivery available via standard dispatch partner.'
      });
    }

    // Unserviceable zone
    return res.json({
      success: true,
      serviceable: false,
      zone: address,
      estimatedDeliveryTime: null,
      deliveryFee: null,
      activeRestaurants: 0,
      message: 'We currently do not deliver to this exact location. We are expanding quickly! Please select an address in Bengaluru, Delhi, Mumbai, or Hyderabad.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 7. GET /api/locations/search - Address search / autocomplete proxy
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) {
    return res.json({ success: true, results: [] });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      q
    )}&addressdetails=1&limit=6&countrycodes=in`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'OxroFoodDelivery/1.0 (delivery@oxro.com)'
      }
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      return res.json({
        success: true,
        results: data.map((item) => ({
          placeId: item.place_id,
          name: item.display_name.split(',')[0],
          address: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          city: item.address?.city || item.address?.state_district || item.address?.county || '',
          state: item.address?.state || '',
          pincode: item.address?.postcode || ''
        }))
      });
    }
  } catch (err) {
    // Fallback to local matching
  }

  // Fallback matching from local LOCATIONS
  const matched = discoveryData.locations.filter((l) =>
    l.name.toLowerCase().includes(q.toLowerCase()) ||
    l.area.toLowerCase().includes(q.toLowerCase())
  ).map((l) => ({
    placeId: l.id,
    name: l.name,
    address: `${l.area}, ${l.name}, PIN: ${l.pincode}`,
    lat: l.lat,
    lng: l.lng,
    city: l.city,
    state: l.state,
    pincode: l.pincode
  }));

  res.json({ success: true, results: matched });
});

// 8. GET /api/locations/reverse-geocode - Reverse geocode coords to address
router.get('/reverse-geocode', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ success: false, message: 'lat and lng required' });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'OxroFoodDelivery/1.0 (delivery@oxro.com)'
      }
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      const addr = data.address || {};
      const area = addr.suburb || addr.neighbourhood || addr.road || 'Current Location';
      const city = addr.city || addr.town || addr.state_district || 'Bengaluru';
      const state = addr.state || 'Karnataka';
      const pincode = addr.postcode || '';

      return res.json({
        success: true,
        address: data.display_name,
        name: `${area}, ${city}`,
        area,
        city,
        state,
        pincode,
        lat: parseFloat(lat),
        lng: parseFloat(lng)
      });
    }
  } catch (err) {
    // Fallback
  }

  // Fallback default
  res.json({
    success: true,
    address: 'Indiranagar 100ft Rd, Indiranagar, Bengaluru, Karnataka 560038',
    name: 'Indiranagar, Bengaluru',
    area: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    lat: parseFloat(lat),
    lng: parseFloat(lng)
  });
});

// 9. GET /api/locations/:id - Single location
router.get('/:id', (req, res) => {
  try {
    const location = discoveryData.locations.find((loc) => loc.id === Number(req.params.id));
    if (!location) {
      return res.status(404).json({ success: false, message: `Location with ID ${req.params.id} not found` });
    }
    res.json({ success: true, location });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
