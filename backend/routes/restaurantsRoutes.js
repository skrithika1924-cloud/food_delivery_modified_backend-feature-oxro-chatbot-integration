import express from 'express';
import { discoveryData } from '../data/discoveryStore.js';

const router = express.Router();

// Calculate distance in kilometers between two lat/lng points using Haversine formula
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// GET /api/restaurants - Get restaurants with location serviceability & filters
router.get('/', (req, res) => {
  try {
    const { search, cuisine, pureVeg, location, lat, lng } = req.query;
    let list = discoveryData.restaurants.map((r) => ({ ...r }));

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const hasCoords = !isNaN(userLat) && !isNaN(userLng);
    const locationQuery = (location || '').toLowerCase().trim();

    // 1. Location serviceability & distance calculation
    if (hasCoords) {
      list = list.map((r) => {
        const distKm = calculateHaversineKm(userLat, userLng, r.lat, r.lng);
        const radius = r.deliveryRadiusKm || 10;
        const isWithinRadius = distKm <= radius;

        // Check zone match as secondary validation
        const matchesZone = locationQuery && (
          (r.serviceableZones || []).some((z) => locationQuery.includes(z) || z.includes(locationQuery)) ||
          r.city.toLowerCase().includes(locationQuery)
        );

        const isServiceable = isWithinRadius || (matchesZone && distKm <= radius * 1.5);
        const roundedDist = Math.round(distKm * 10) / 10;
        const estMin = Math.round((r.baseDeliveryTime || 20) + distKm * 2.5);
        const estMax = estMin + 5;
        const fee = roundedDist <= 2 ? 0 : Math.round((r.baseDeliveryFee || 20) + (roundedDist - 2) * 5);

        return {
          ...r,
          distance: `${roundedDist} km`,
          distanceKm: roundedDist,
          deliveryTime: `${estMin}-${estMax} mins`,
          deliveryFee: fee,
          deliveryFeeText: fee === 0 ? 'FREE' : `₹${fee}`,
          isServiceable
        };
      }).filter((r) => r.isServiceable);
    } else if (locationQuery) {
      // If coordinates not provided but text location given
      list = list.map((r) => {
        const matchesCity = r.city.toLowerCase().includes(locationQuery) || locationQuery.includes(r.city.toLowerCase());
        const matchesZone = (r.serviceableZones || []).some((z) => locationQuery.includes(z) || z.includes(locationQuery));
        const matchesLoc = r.location.toLowerCase().includes(locationQuery);
        const isServiceable = matchesCity || matchesZone || matchesLoc;

        return {
          ...r,
          distance: r.distance || '2.5 km',
          deliveryFee: r.baseDeliveryFee || 0,
          deliveryFeeText: (r.baseDeliveryFee || 0) === 0 ? 'FREE' : `₹${r.baseDeliveryFee}`,
          isServiceable
        };
      }).filter((r) => r.isServiceable);
    }

    // 2. Search query filter
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.some((c) => c.toLowerCase().includes(q)) ||
          r.location.toLowerCase().includes(q)
      );
    }

    // 3. Cuisine filter
    if (cuisine) {
      list = list.filter((r) =>
        r.cuisine.some((c) => c.toLowerCase() === cuisine.toLowerCase())
      );
    }

    // 4. Pure veg filter
    if (pureVeg === 'true') {
      list = list.filter((r) => r.pureVeg === true);
    }

    res.json({
      success: true,
      count: list.length,
      isServiceable: list.length > 0,
      userLocation: hasCoords ? { lat: userLat, lng: userLng, address: locationQuery } : null,
      message: list.length === 0 ? 'No restaurants available in this area' : undefined,
      restaurants: list
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/restaurants/:id/info - Get verified restaurant details (FSSAI, Address, Contact)
router.get('/:id/info', (req, res) => {
  try {
    const rawId = req.params.id;
    const decoded = decodeURIComponent(rawId).trim().toLowerCase();

    // 1. Match by exact ID
    let restaurant = discoveryData.restaurants.find((r) => String(r.id) === String(rawId));

    // 2. If not matched, try matching by name
    if (!restaurant) {
      restaurant = discoveryData.restaurants.find((r) => r.name.toLowerCase() === decoded);
    }

    // 3. If not matched, try matching partial name
    if (!restaurant) {
      restaurant = discoveryData.restaurants.find((r) => 
        r.name.toLowerCase().includes(decoded) || decoded.includes(r.name.toLowerCase())
      );
    }

    // 4. If rawId is a number e.g. "2", check if mock-2 or similar exists
    if (!restaurant) {
      restaurant = discoveryData.restaurants.find((r) => String(r.id) === `mock-${rawId}`);
    }

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: `Restaurant details for '${req.params.id}' not found`
      });
    }

    const hasFssai = Boolean(restaurant.fssaiLicenseNumber);
    const isVerified = Boolean(hasFssai && restaurant.isVerified !== false);

    res.json({
      success: true,
      restaurantInfo: {
        id: restaurant.id,
        name: restaurant.name,
        sellerName: restaurant.sellerName || `${restaurant.name} Foods & Hospitality Pvt. Ltd.`,
        contactNumber: restaurant.contactNumber || null,
        address: restaurant.address || (restaurant.location ? `${restaurant.location}, ${restaurant.city || ''}, ${restaurant.state || ''}`.trim() : null),
        fssaiLicenseNumber: restaurant.fssaiLicenseNumber || null,
        fssaiStatus: isVerified ? 'Verified' : 'Pending Verification',
        isVerified: isVerified,
        operatingHours: restaurant.operatingHours || '10:00 AM - 11:30 PM',
        fssaiValidUntil: restaurant.fssaiValidUntil || '2028-12-31',
        city: restaurant.city || null,
        state: restaurant.state || null,
        rating: restaurant.rating,
        reviews: restaurant.reviews,
        cuisine: restaurant.cuisine
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/restaurants/:id - Get single restaurant
router.get('/:id', (req, res) => {
  try {
    const restaurant = discoveryData.restaurants.find((r) => String(r.id) === String(req.params.id));

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: `Restaurant with ID ${req.params.id} not found`
      });
    }

    res.json({
      success: true,
      restaurant
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
