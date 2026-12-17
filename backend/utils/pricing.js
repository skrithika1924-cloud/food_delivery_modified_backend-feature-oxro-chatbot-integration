export const PLATFORM_FEE = 14.39;
export const RESTAURANT_GST_RATE = 0.05;
export const PLATFORM_GST_RATE = 0.18;
export const DELIVERY_GST_RATE = 0.05;

export function calculateHaversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function calculateSmallCartFee(subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (safeSubtotal === 0 || safeSubtotal >= 99) return 0;
  if (safeSubtotal < 50) return 20;
  if (safeSubtotal <= 69) return 15;
  return 10;
}

/**
 * Distance-based delivery partner fee:
 * ₹0 within 2 km, then ₹25–₹73 per km slabs.
 */
export function calculateDeliveryFeeFromDistance(distanceKm) {
  if (distanceKm === null || distanceKm === undefined || distanceKm === '') return 0;
  const km = Number(distanceKm);
  if (!Number.isFinite(km) || km < 0) return 0;
  if (km <= 2) return 0;
  if (km <= 3) return 25;
  if (km <= 4) return 33;
  if (km <= 5) return 41;
  if (km <= 6) return 49;
  if (km <= 7) return 57;
  if (km <= 8) return 65;
  return 73;
}

export function findMatchingRestaurant({ items = [], restaurantId, restaurantName, restaurants = [] }) {
  const list = Array.isArray(restaurants) ? restaurants : [];
  const targetId = restaurantId ?? items[0]?.restaurantId;
  const targetName = (restaurantName || items[0]?.restaurantName || '').trim().toLowerCase();

  if (targetId !== undefined && targetId !== null && targetId !== '') {
    const byId = list.find((r) => String(r.id) === String(targetId));
    if (byId) return byId;
  }

  if (targetName) {
    const byName = list.find((r) => String(r.name || '').trim().toLowerCase() === targetName);
    if (byName) return byName;
  }

  return null;
}

export function resolveDistanceKm({ items = [], restaurantId, restaurantName, deliveryLat, deliveryLng, distanceKm, restaurants = [] }) {
  if (distanceKm !== undefined && distanceKm !== null && Number.isFinite(Number(distanceKm))) {
    return Math.round(Number(distanceKm) * 10) / 10;
  }

  const restaurant = findMatchingRestaurant({ items, restaurantId, restaurantName, restaurants });
  if (!restaurant) return null;

  const lat = Number(deliveryLat);
  const lng = Number(deliveryLng);
  if (
    deliveryLat !== undefined &&
    deliveryLat !== null &&
    deliveryLng !== undefined &&
    deliveryLng !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Number.isFinite(Number(restaurant.lat)) &&
    Number.isFinite(Number(restaurant.lng))
  ) {
    return Math.round(calculateHaversineKm(lat, lng, Number(restaurant.lat), Number(restaurant.lng)) * 10) / 10;
  }

  if (restaurant.distanceKm !== undefined && restaurant.distanceKm !== null && Number.isFinite(Number(restaurant.distanceKm))) {
    return Number(restaurant.distanceKm);
  }

  return null;
}

/**
 * Calculate order fees and GST:
 * - Restaurant GST: 5% on item subtotal
 * - Platform fee: ₹14.39 + 18% GST (₹2.59)
 * - Delivery fee: distance-based + 5% GST
 */
export function calculateOrderFees({ subtotal, deliveryFee = 0 }) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeDeliveryFee = safeSubtotal > 0 ? Math.max(0, Number(deliveryFee) || 0) : 0;
  const smallCartFee = calculateSmallCartFee(safeSubtotal);
  const platformFee = safeSubtotal > 0 ? PLATFORM_FEE : 0;
  const restaurantGst = Number((safeSubtotal * RESTAURANT_GST_RATE).toFixed(2));
  const platformGst = Number((platformFee * PLATFORM_GST_RATE).toFixed(2));
  const deliveryGst = Number((safeDeliveryFee * DELIVERY_GST_RATE).toFixed(2));
  const taxesAndCharges = Number((restaurantGst + platformGst + deliveryGst).toFixed(2));

  return {
    deliveryFee: safeDeliveryFee,
    smallCartFee,
    platformFee,
    restaurantGst,
    platformGst,
    deliveryGst,
    taxesAndCharges
  };
}
