// Location and Geolocation Utility Service for Oxro Food Delivery
import { API_BASE_URL } from './apiConfig';
import { getSupabaseAccessToken } from './authService';
import {
  hasValidGoogleMapsKey,
  getGooglePlacePredictions,
  getDetailsFromPlaceId
} from './googleMapsLoader';

export const DEFAULT_LOCATION = {
  name: 'Indiranagar, Bengaluru',
  formattedAddress: '100ft Rd, Indiranagar, Bengaluru, Karnataka 560038',
  area: 'Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
  lat: 12.9784,
  lng: 77.6408,
  serviceable: true,
  estimatedDeliveryTime: '20-25 mins',
  deliveryFee: 0
};

export const POPULAR_ZONES = [
  {
    id: 'zone-1',
    name: 'Indiranagar, Bengaluru',
    tag: 'High demand',
    area: '12th Main & 100ft Rd',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    lat: 12.9784,
    lng: 77.6408,
    activeRestaurantsCount: 188,
    serviceable: true,
    estimatedDeliveryTime: '15-20 mins',
    deliveryFee: 0
  },
  {
    id: 'zone-2',
    name: 'Koramangala, Bengaluru',
    tag: 'Popular',
    area: '5th Block & Jyoti Nivas Rd',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560095',
    lat: 12.9352,
    lng: 77.6245,
    activeRestaurantsCount: 142,
    serviceable: true,
    estimatedDeliveryTime: '20-25 mins',
    deliveryFee: 0
  },
  {
    id: 'zone-3',
    name: 'HSR Layout, Bengaluru',
    tag: 'Quick 10m',
    area: 'Sector 1 to 7, 27th Main',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560102',
    lat: 12.9121,
    lng: 77.6446,
    activeRestaurantsCount: 115,
    serviceable: true,
    estimatedDeliveryTime: '20-30 mins',
    deliveryFee: 25
  },
  {
    id: 'zone-4',
    name: 'Lavelle Road, Bengaluru',
    tag: 'Fine Dining',
    area: 'Central CBD & MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    lat: 12.9719,
    lng: 77.5990,
    activeRestaurantsCount: 65,
    serviceable: true,
    estimatedDeliveryTime: '25-35 mins',
    deliveryFee: 30
  },
  {
    id: 'zone-5',
    name: 'Connaught Place, New Delhi',
    tag: 'Central',
    area: 'Inner & Outer Circle',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    lat: 28.6315,
    lng: 77.2167,
    activeRestaurantsCount: 210,
    serviceable: true,
    estimatedDeliveryTime: '25-35 mins',
    deliveryFee: 35
  },
  {
    id: 'zone-6',
    name: 'Bandra West, Mumbai',
    tag: 'Trending',
    area: 'Pali Hill & Carter Rd',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    lat: 19.0596,
    lng: 72.8295,
    activeRestaurantsCount: 195,
    serviceable: true,
    estimatedDeliveryTime: '20-30 mins',
    deliveryFee: 30
  },
  {
    id: 'zone-7',
    name: 'Banjara Hills, Hyderabad',
    tag: 'Popular',
    area: 'Road No. 1 to 12',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500034',
    lat: 17.4156,
    lng: 78.4350,
    activeRestaurantsCount: 130,
    serviceable: true,
    estimatedDeliveryTime: '25-35 mins',
    deliveryFee: 30
  },
  {
    id: 'zone-salem',
    name: 'Fairlands, Salem',
    tag: 'Popular',
    area: 'Fairlands & Meyyanur Bypass',
    city: 'Salem',
    state: 'Tamil Nadu',
    pincode: '636016',
    lat: 11.6738,
    lng: 78.1435,
    activeRestaurantsCount: 45,
    serviceable: true,
    estimatedDeliveryTime: '15-20 mins',
    deliveryFee: 0
  }
];

export const INITIAL_SAVED_ADDRESSES = [
  {
    id: 'addr-home',
    label: 'Home',
    flat: 'Flat 402, Sunshine Residency',
    street: '12th Main, 4th Cross',
    area: 'Indiranagar 2nd Stage',
    landmark: 'Near Corner House Ice Cream',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    lat: 12.9784,
    lng: 77.6408,
    isDefault: true
  },
  {
    id: 'addr-work',
    label: 'Work',
    flat: 'Tower B, 6th Floor, Embassy GolfLinks',
    street: 'Intermediate Ring Road',
    area: 'Domlur / Koramangala',
    landmark: 'Opposite Microsoft Campus',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560071',
    lat: 12.9497,
    lng: 77.6483,
    isDefault: false
  }
];

const SAVED_ADDRESSES_KEY = 'oxro_saved_addresses';
const SELECTED_LOCATION_KEY = 'oxro_selected_location';
const RECENT_LOCATIONS_KEY = 'oxro_recent_locations';

/**
 * Get recent locations from LocalStorage
 */
export const getRecentLocations = () => {
  try {
    const raw = localStorage.getItem(RECENT_LOCATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Could not read recent locations from localStorage:', e);
  }
  return [
    {
      id: 'rec-1',
      name: 'Indiranagar 100ft Road',
      formattedAddress: '100ft Rd, Indiranagar, Bengaluru, Karnataka 560038',
      area: 'Indiranagar',
      city: 'Bengaluru',
      lat: 12.9784,
      lng: 77.6408
    },
    {
      id: 'rec-2',
      name: 'Koramangala 5th Block',
      formattedAddress: 'Jyoti Nivas College Rd, Koramangala 5th Block, Bengaluru 560095',
      area: 'Koramangala',
      city: 'Bengaluru',
      lat: 12.9352,
      lng: 77.6245
    }
  ];
};

/**
 * Save a new recent location (keeps up to 6 unique locations)
 */
export const saveRecentLocation = (locObj) => {
  if (!locObj || !locObj.name) return;
  try {
    const existing = getRecentLocations();
    const cleanItem = {
      id: `rec-${Date.now()}`,
      name: locObj.name,
      formattedAddress: locObj.formattedAddress || locObj.name,
      area: locObj.area || locObj.name.split(',')[0],
      city: locObj.city || 'Bengaluru',
      state: locObj.state || '',
      pincode: locObj.pincode || '',
      lat: locObj.lat || 12.9784,
      lng: locObj.lng || 77.6408
    };

    const filtered = existing.filter(
      (item) => item.name.toLowerCase() !== cleanItem.name.toLowerCase()
    );
    const updated = [cleanItem, ...filtered].slice(0, 6);
    localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Could not save recent location:', e);
  }
};

/**
 * Get saved addresses from LocalStorage with fallback defaults
 */
export const getSavedAddresses = () => {
  try {
    const raw = localStorage.getItem(SAVED_ADDRESSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Could not read saved addresses from localStorage:', e);
  }
  return INITIAL_SAVED_ADDRESSES;
};

/**
 * Persist saved addresses to LocalStorage
 */
export const persistSavedAddresses = (addresses) => {
  try {
    localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(addresses));
  } catch (e) {
    console.warn('Could not write saved addresses to localStorage:', e);
  }
};

/**
 * Backend API: Fetch saved addresses with fallback
 */
export const fetchSavedAddressesApi = async () => {
  const data = await requestSavedAddresses('/addresses');
  return Array.isArray(data.addresses) ? data.addresses : [];
};

export const saveAddressApi = async (newAddress) => {
  const data = await requestSavedAddresses('/addresses', {
    method: 'POST',
    body: JSON.stringify(newAddress)
  });
  return data.addresses || [];
};

export const updateAddressApi = async (id, address) => {
  const data = await requestSavedAddresses(`/addresses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(address)
  });
  return data.addresses || [];
};

export const deleteAddressApi = async (id) => {
  const data = await requestSavedAddresses(`/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return data.addresses || [];
};

export const setDefaultAddressApi = async (id) => {
  const data = await requestSavedAddresses(`/addresses/${encodeURIComponent(id)}/default`, { method: 'PUT' });
  return data.addresses || [];
};

async function requestSavedAddresses(path, options = {}) {
  const accessToken = await getSupabaseAccessToken();
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${accessToken}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {})
  };
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Could not update saved addresses.');
  }
  return data;
}

/**
 * Get active selected location from LocalStorage with fallback
 */
export const getStoredLocation = () => {
  try {
    const raw = localStorage.getItem(SELECTED_LOCATION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name) return parsed;
    }
  } catch (e) {
    console.warn('Could not read selected location from localStorage:', e);
  }
  return DEFAULT_LOCATION;
};

/**
 * Persist active selected location to LocalStorage
 */
export const persistSelectedLocation = (locObj) => {
  try {
    localStorage.setItem(SELECTED_LOCATION_KEY, JSON.stringify(locObj));
  } catch (e) {
    console.warn('Could not write selected location to localStorage:', e);
  }
};

/**
 * Use Browser Geolocation API to detect coordinates
 * Returns Promise with coords or categorized error
 */
export const detectCurrentCoordinates = () => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined') {
      const { hostname } = window.location;
      const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
      if (!window.isSecureContext && !isLocalhost) {
        return reject({
          type: 'INSECURE_CONTEXT',
          message: 'Current location requires HTTPS. Open OXRO over HTTPS or use localhost during development.'
        });
      }
    }

    if (!navigator.geolocation) {
      return reject({
        type: 'UNSUPPORTED',
        message: 'Geolocation is not supported by your browser.'
      });
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        let errorType = 'UNKNOWN';
        let userMessage = 'Could not retrieve your location.';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorType = 'PERMISSION_DENIED';
            userMessage = 'Location permission was denied. Please allow location access in your browser settings or search for your address manually.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorType = 'POSITION_UNAVAILABLE';
            userMessage = 'Location information is currently unavailable. Please check your GPS or device settings.';
            break;
          case error.TIMEOUT:
            errorType = 'TIMEOUT';
            userMessage = 'Location request timed out. Please try again or search for your address.';
            break;
          default:
            errorType = 'UNKNOWN';
            userMessage = error.message || 'An unexpected error occurred while detecting location.';
        }

        reject({ type: errorType, message: userMessage });
      },
      options
    );
  });
};

/**
 * Reverse geocode latitude and longitude to readable address via Express backend endpoint:
 * GET /api/location/reverse-geocode?lat=...&lng=...
 */
export const reverseGeocodeCoordinates = async (lat, lng) => {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('The selected map coordinates are invalid.');
  }

  const res = await fetch(`${API_BASE_URL}/location/reverse-geocode?lat=${latitude}&lng=${longitude}`, {
    headers: { Accept: 'application/json' }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success || !data.address?.formattedAddress) {
    throw new Error(data.message || 'No readable address was found for this map point. Try moving the pin or search for an address.');
  }

  return {
    ...data.address,
    serviceable: checkZoneServiceable(data.address.city, data.address.area),
    ...calculateDeliveryMetrics(data.address.city, data.address.area)
  };
};

/**
 * Search addresses with autocomplete suggestions via Google Places (New)
 * with graceful fallback to backend endpoint: GET /api/location/places?input=...
 */
export const searchDeliveryAddress = async (query) => {
  if (!query || query.trim().length < 2) return [];

  const cleanQuery = query.trim();

  // 1. Try Google Places in browser if Maps API is loaded
  if (typeof window !== 'undefined' && window.google?.maps?.places) {
    try {
      const googlePredictions = await getGooglePlacePredictions(cleanQuery);
      if (Array.isArray(googlePredictions) && googlePredictions.length > 0) {
        return googlePredictions.map((p, idx) => ({
          id: p.placeId || `google-pred-${idx}`,
          placeId: p.placeId,
          name: p.mainText || p.name,
          mainText: p.mainText || p.name,
          secondaryText: p.secondaryText || '',
          formattedAddress: p.formattedAddress || p.description,
          area: p.mainText || p.area,
          city: p.city || '',
          state: '',
          pincode: '',
          provider: 'google'
        }));
      }
    } catch (googleErr) {
      console.warn('Browser Google Places autocomplete error, falling back to backend:', googleErr);
    }
  }

  // 2. Fetch from backend /api/location/places
  let backendUnavailable = false;
  try {
    const res = await fetch(`${API_BASE_URL}/location/places?input=${encodeURIComponent(cleanQuery)}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.predictions)) {
        if (data.predictions.length > 0) {
          return data.predictions.map((p, idx) => ({
            id: p.placeId || `pred-${idx}`,
            placeId: p.placeId,
            name: p.mainText || p.description.split(',')[0],
            mainText: p.mainText || p.description.split(',')[0],
            secondaryText: p.secondaryText || '',
            formattedAddress: p.description,
            area: p.mainText,
            city: p.secondaryText?.split(',')[0] || '',
            state: '',
            pincode: '',
            lat: p.lat,
            lng: p.lng,
            isPopular: p.placeId?.startsWith('hub-'),
            provider: data.provider || 'backend'
          }));
        }
        // Backend responded 200 OK cleanly with zero remote matches; fall back to local zones without flagging backend down.
      } else {
        backendUnavailable = true;
      }
    } else {
      backendUnavailable = true;
    }
  } catch (e) {
    backendUnavailable = true;
    console.warn('Backend /api/location/places error, using local zones:', e);
  }

  // 3. Instant local matching from popular zones as offline fallback
  const q = cleanQuery.toLowerCase();
  const localResults = POPULAR_ZONES.filter(
    (z) =>
      z.name.toLowerCase().includes(q) ||
      z.area.toLowerCase().includes(q) ||
      z.city.toLowerCase().includes(q) ||
      (z.pincode && z.pincode.includes(q))
  ).map((z) => ({
    id: z.id,
    name: z.name,
    mainText: z.name.split(',')[0],
    secondaryText: `${z.area}, ${z.city} - ${z.pincode}`,
    formattedAddress: `${z.area}, ${z.city}, ${z.state} - ${z.pincode}`,
    area: z.area,
    city: z.city,
    state: z.state,
    pincode: z.pincode,
    lat: z.lat,
    lng: z.lng,
    isPopular: true
  }));

  if (backendUnavailable && localResults.length === 0) {
    throw new Error(
      'Address search is unavailable. Start the backend or check VITE_API_BASE_URL in frontend/.env.'
    );
  }

  return localResults;
};

/**
 * Resolve details (lat, lng, address components) for a place prediction
 */
export const getDetailsFromPlace = async (placeObj) => {
  if (!placeObj) return null;

  // If coordinates are already present, return
  if (Number.isFinite(Number(placeObj.lat)) && Number.isFinite(Number(placeObj.lng))) {
    return placeObj;
  }

  // 1. Try Google Places in browser
  if (placeObj.placeId && typeof window !== 'undefined' && window.google?.maps) {
    try {
      const details = await getDetailsFromPlaceId(placeObj.placeId);
      if (details && Number.isFinite(Number(details.lat))) {
        return { ...placeObj, ...details };
      }
    } catch (e) {
      console.warn('Browser getDetailsFromPlaceId failed, trying backend:', e);
    }
  }

  // 2. Try backend place details endpoint
  if (placeObj.placeId) {
    try {
      const res = await fetch(`${API_BASE_URL}/location/place-details?placeId=${encodeURIComponent(placeObj.placeId)}`, {
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.details && Number.isFinite(Number(data.details.lat))) {
          return { ...placeObj, ...data.details };
        }
      }
    } catch (e) {
      console.warn('Backend place-details failed:', e);
    }
  }

  // 3. Fallback to geocoding formatted address
  const geocoded = await geocodeAddressApi(placeObj.formattedAddress || placeObj.name);
  if (geocoded && Number.isFinite(Number(geocoded.lat))) {
    return { ...placeObj, ...geocoded };
  }

  return null;
};

/**
 * Geocode address string to coordinates via Express backend endpoint:
 * GET /api/location/geocode?address=...
 */
export const geocodeAddressApi = async (address) => {
  if (!address || !address.trim()) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/location/geocode?address=${encodeURIComponent(address.trim())}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.location) {
        return data.location;
      }
    }
  } catch (err) {
    console.warn('Backend geocode API error:', err.message);
  }
  return null;
};

/**
 * Locate any custom typed address string on the map, enriching missing city/state/PIN components.
 */
export const locateCustomTypedAddress = async (rawAddress, { enrichMissing = true } = {}) => {
  const clean = String(rawAddress || '').trim();
  if (clean.length < 2) return null;

  const pinMatch = clean.match(/\b([1-9]\d{5})\b/);
  const extractedPin = pinMatch ? pinMatch[1] : '';
  const commaParts = clean
    .split(',')
    .map((p) => p.replace(/\b[1-9]\d{5}\b/g, '').trim())
    .filter(Boolean);

  let geocoded = await geocodeAddressApi(clean);

  // Offline / local hub fallback if backend geocoding did not resolve
  if (!geocoded) {
    const lower = clean.toLowerCase();
    const matchedZone = POPULAR_ZONES.find(
      (z) =>
        (extractedPin && z.pincode === extractedPin) ||
        lower.includes(z.area.toLowerCase().split('&')[0].trim()) ||
        lower.includes(z.city.toLowerCase()) ||
        lower.includes(z.name.toLowerCase().split(',')[0].trim())
    );
    if (matchedZone) {
      geocoded = {
        formattedAddress: clean,
        lat: matchedZone.lat,
        lng: matchedZone.lng,
        city: matchedZone.city,
        state: matchedZone.state,
        pincode: matchedZone.pincode,
        area: matchedZone.area,
        approximate: true
      };
    }
  }

  if (!geocoded || !Number.isFinite(Number(geocoded.lat)) || !Number.isFinite(Number(geocoded.lng))) {
    return null;
  }

  const lat = Number(geocoded.lat);
  const lng = Number(geocoded.lng);
  let reverseMeta = null;

  if (enrichMissing && (!geocoded.city || !geocoded.state || !extractedPin)) {
    try {
      reverseMeta = await reverseGeocodeCoordinates(lat, lng);
    } catch {
      // Optional enrichment only
    }
  }

  const guessedArea = commaParts[0] || reverseMeta?.area || geocoded.area || clean;
  const guessedCity =
    geocoded.city ||
    (commaParts.length >= 2 ? commaParts[commaParts.length - 1] : '') ||
    reverseMeta?.city ||
    '';
  const guessedState = geocoded.state || reverseMeta?.state || '';
  const finalPin = extractedPin || geocoded.pincode || reverseMeta?.pincode || '';

  return {
    name: guessedArea,
    typedAddress: clean,
    formattedAddress: clean,
    resolvedMapAddress: geocoded.formattedAddress || reverseMeta?.formattedAddress || clean,
    street: commaParts.length >= 2 ? commaParts[0] : '',
    area: commaParts.length >= 3 ? commaParts[1] : guessedArea,
    city: guessedCity,
    state: guessedState,
    pincode: finalPin,
    lat,
    lng,
    approximate: Boolean(geocoded.approximate)
  };
};

/**
 * Validate delivery serviceability via Express backend endpoint:
 * POST /api/location/check-service
 */
export const checkDeliveryServiceabilityApi = async (address, lat, lng) => {
  try {
    const res = await fetch(`${API_BASE_URL}/location/check-service`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, lat, lng })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend check-service API error, calculating locally:', err.message);
  }

  // Local fallback calculation
  const serviceable = checkZoneServiceable(address || '');
  const metrics = calculateDeliveryMetrics(address || '');
  return {
    success: true,
    serviceable,
    zone: address,
    estimatedDeliveryTime: serviceable ? metrics.estimatedDeliveryTime : null,
    deliveryFee: serviceable ? metrics.deliveryFee : null,
    message: serviceable
      ? 'Doorstep delivery available for this location!'
      : 'We currently do not deliver to this exact location.'
  };
};

/**
 * Check if an address or zone is within serviceable delivery range
 */
export const checkZoneServiceable = (city = '', area = '') => {
  const c = city.toLowerCase();
  const a = area.toLowerCase();
  const allowedCities = ['bengaluru', 'bangalore', 'salem', 'new delhi', 'delhi', 'mumbai', 'hyderabad'];
  
  return allowedCities.some((allowed) => c.includes(allowed) || a.includes(allowed));
};

/**
 * Calculate estimated delivery time and fees based on address/zone
 */
export const calculateDeliveryMetrics = (city = '', area = '') => {
  const c = city.toLowerCase();
  const a = area.toLowerCase();

  if (c.includes('salem') || a.includes('fairlands') || a.includes('meyyanur') || a.includes('junction')) {
    return {
      estimatedDeliveryTime: '15-20 mins',
      deliveryFee: 0,
      deliveryBadge: 'Salem Express'
    };
  }

  if (a.includes('indiranagar') || a.includes('koramangala')) {
    return {
      estimatedDeliveryTime: '15-20 mins',
      deliveryFee: 0,
      deliveryBadge: 'Express Free'
    };
  }

  if (a.includes('hsr') || a.includes('lavelle') || a.includes('bandra')) {
    return {
      estimatedDeliveryTime: '20-30 mins',
      deliveryFee: 25,
      deliveryBadge: 'Fast 25m'
    };
  }

  if (c.includes('delhi') || c.includes('mumbai') || c.includes('hyderabad')) {
    return {
      estimatedDeliveryTime: '30-40 mins',
      deliveryFee: 35,
      deliveryBadge: 'Standard 35m'
    };
  }

  return {
    estimatedDeliveryTime: '25-35 mins',
    deliveryFee: 30,
    deliveryBadge: 'Express 30m'
  };
};

/**
 * Find nearest popular zone given lat and lng
 */
export const findNearestZone = (lat, lng) => {
  let nearest = POPULAR_ZONES[0];
  let minDistance = Infinity;

  for (const zone of POPULAR_ZONES) {
    const d = Math.hypot(zone.lat - lat, zone.lng - lng);
    if (d < minDistance) {
      minDistance = d;
      nearest = zone;
    }
  }

  return nearest;
};
