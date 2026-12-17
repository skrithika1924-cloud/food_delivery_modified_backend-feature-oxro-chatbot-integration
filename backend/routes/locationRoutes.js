import express from 'express';
import { discoveryData } from '../data/discoveryStore.js';

const router = express.Router();

// In-memory cache to respect geocoding usage policies and provide instant responses
const geocodeCache = new Map();
const reverseCache = new Map();
const placesCache = new Map();

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getFromCache(cache, key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return item.data;
}

function setInCache(cache, key, data) {
  // Cap cache size at 500 items
  if (cache.size > 500) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

// Haversine distance calculator in km
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function buildAddressFallbackQueries(rawAddress) {
  const clean = String(rawAddress || '').trim();
  if (!clean) return [];

  const seen = new Set();
  const candidates = [];
  const add = (val) => {
    const normalized = String(val || '').replace(/\s+/g, ' ').trim();
    if (normalized.length < 2) return;
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(normalized);
    }
  };

  add(clean);

  // Strip leading flat/house number prefixes (e.g. "27/5 abirami garden", "No. 12, ...")
  const withoutHousePrefix = clean.replace(/^(?:no\.?\s*)?#?\d+[a-zA-Z0-9/-]*[\s,]+/i, '').trim();
  if (withoutHousePrefix && withoutHousePrefix !== clean) {
    add(withoutHousePrefix);
  }

  // Progressive trailing comma segments (e.g. "Chinnatirupathi, Salem, 636008" -> "Salem, 636008")
  const commaParts = clean.split(',').map((p) => p.trim()).filter(Boolean);
  for (let i = 1; i < commaParts.length; i++) {
    add(commaParts.slice(i).join(', '));
  }

  // Progressive trailing word slices for space-separated street addresses
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    add(words.slice(-3).join(' '));
    add(words.slice(-2).join(' '));
  }

  // Extracted 6-digit Indian PIN code fallback
  const pinMatch = clean.match(/\b([1-9]\d{5})\b/);
  if (pinMatch) {
    const cityHint = commaParts.length >= 2 ? commaParts[commaParts.length - 1].replace(pinMatch[1], '').trim() : '';
    if (cityHint) add(`${cityHint} ${pinMatch[1]}`);
    add(`${pinMatch[1]}, India`);
    add(pinMatch[1]);
  }

  return candidates;
}

function matchLocalLocationHub(queryText) {
  const q = String(queryText || '').trim().toLowerCase();
  if (!q) return null;

  const pinMatch = q.match(/\b([1-9]\d{5})\b/);
  const matched = discoveryData.locations.find((l) => {
    const name = l.name.toLowerCase();
    const area = l.area.toLowerCase();
    const city = l.city.toLowerCase();
    return (
      name === q ||
      area === q ||
      `${area}, ${name}` === q ||
      (pinMatch && l.pincode === pinMatch[1]) ||
      q.includes(area) ||
      (q === city)
    );
  });

  if (!matched) return null;
  return {
    provider: 'local-hub',
    location: {
      formattedAddress: `${matched.area}, ${matched.name}, PIN: ${matched.pincode}`,
      lat: matched.lat,
      lng: matched.lng,
      placeId: `loc-${matched.id}`
    }
  };
}

async function geocodeSingleCandidate(cleanAddress, apiKey) {
  // Try Google Maps if a real API key is configured
  if (apiKey && apiKey !== 'your_server_restricted_google_maps_key') {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        cleanAddress
      )}&key=${apiKey}`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'OK' && data.results.length > 0) {
          const first = data.results[0];
          return {
            provider: 'google',
            location: {
              formattedAddress: first.formatted_address,
              lat: first.geometry.location.lat,
              lng: first.geometry.location.lng,
              placeId: first.place_id
            }
          };
        }
      }
    } catch (e) {
      console.warn('Google Geocode API error, trying OSM fallback:', e.message);
    }
  }

  // Match local hubs
  const localMatch = matchLocalLocationHub(cleanAddress);
  if (localMatch) {
    return localMatch;
  }

  // Live OpenStreetMap Nominatim Geocoding
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      cleanAddress
    )}&limit=1&addressdetails=1&countrycodes=in`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const nomRes = await fetch(nomUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'OxroFoodDelivery/2.0 (food delivery location service; contact: dev@oxrofood.local)',
        'Accept': 'application/json'
      }
    });
    clearTimeout(timeout);

    if (nomRes.ok) {
      const data = await nomRes.json();
      if (Array.isArray(data) && data.length > 0) {
        const first = data[0];
        return {
          provider: 'osm',
          location: {
            formattedAddress: first.display_name,
            lat: parseFloat(first.lat),
            lng: parseFloat(first.lon),
            placeId: `osm-${first.place_id}`
          }
        };
      }
    }
  } catch (err) {
    console.warn('OSM Geocode fallback error:', err.message);
  }

  // Try Photon Geocoder fallback
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(cleanAddress)}&limit=1&lang=en`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const photonRes = await fetch(photonUrl, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeout);

    if (photonRes.ok) {
      const data = await photonRes.json();
      if (data && data.features && data.features.length > 0) {
        const feat = data.features[0];
        const props = feat.properties || {};
        const coords = feat.geometry?.coordinates || [];
        const fullDesc = [props.name, props.street, props.district, props.city, props.state, props.country]
          .filter(Boolean)
          .join(', ');

        return {
          provider: 'photon',
          location: {
            formattedAddress: fullDesc || cleanAddress,
            lat: coords[1],
            lng: coords[0],
            placeId: `photon-${props.osm_id || Date.now()}`
          }
        };
      }
    }
  } catch (err) {
    console.warn('Photon Geocode fallback error:', err.message);
  }

  return null;
}

/**
 * 1. GET /api/location/geocode - Convert address string to coordinates
 * Query: ?address=...
 */
router.get('/geocode', async (req, res) => {
  const { address } = req.query;
  if (!address || address.trim().length === 0) {
    return res.status(400).json({ success: false, message: 'Address query parameter is required' });
  }

  const cleanAddress = address.trim();
  const cacheKey = cleanAddress.toLowerCase();
  const cached = getFromCache(geocodeCache, cacheKey);
  if (cached) {
    return res.json({ success: true, provider: 'cache', location: cached });
  }

  const apiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY;
  const candidates = buildAddressFallbackQueries(cleanAddress).slice(0, 4);

  for (let i = 0; i < candidates.length; i++) {
    const resolved = await geocodeSingleCandidate(candidates[i], apiKey);
    if (resolved?.location && Number.isFinite(Number(resolved.location.lat)) && Number.isFinite(Number(resolved.location.lng))) {
      const result = {
        ...resolved.location,
        approximate: i > 0
      };
      setInCache(geocodeCache, cacheKey, result);
      return res.json({
        success: true,
        provider: resolved.provider,
        location: result
      });
    }
  }

  return res.status(404).json({
    success: false,
    message: `Location '${cleanAddress}' not found. Please provide a more specific street, area, or landmark.`
  });
});

/**
 * 2. GET /api/location/reverse-geocode - Convert coordinates to human-readable address
 * Query: ?lat=...&lng=...
 */
router.get('/reverse-geocode', async (req, res) => {
  const { lat, lng } = req.query;
  const latitude = Number(lat);
  const longitude = Number(lng);

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ success: false, message: 'Latitude and longitude must be valid coordinates.' });
  }

  // Key rounded to ~5 decimal places (approx ~1 meter accuracy)
  const cacheKey = `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  const cached = getFromCache(reverseCache, cacheKey);
  if (cached) {
    return res.json({ success: true, provider: 'cache', address: cached });
  }

  const apiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY;

  // Try Google Maps reverse geocoding if valid key
  if (apiKey && apiKey !== 'your_server_restricted_google_maps_key') {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'OK' && data.results.length > 0) {
          const first = data.results[0];
          let street = '';
          let area = '';
          let city = '';
          let state = '';
          let pincode = '';

          for (const comp of first.address_components) {
            if (comp.types.includes('route')) street = comp.long_name;
            if (comp.types.includes('sublocality') || comp.types.includes('sublocality_level_1') || comp.types.includes('neighborhood')) area = comp.long_name;
            if (comp.types.includes('locality') || comp.types.includes('postal_town')) city = comp.long_name;
            if (!city && comp.types.includes('administrative_area_level_2')) city = comp.long_name;
            if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
            if (comp.types.includes('postal_code')) pincode = comp.long_name;
          }

          const resolved = {
            name: [area, city].filter(Boolean).join(', ') || first.formatted_address.split(',')[0],
            formattedAddress: first.formatted_address,
            street,
            area: area || street,
            city,
            state,
            pincode,
            lat: latitude,
            lng: longitude
          };
          setInCache(reverseCache, cacheKey, resolved);
          return res.json({ success: true, provider: 'google', address: resolved });
        }
      }
    } catch (e) {
      console.warn('Google Reverse Geocode API error, trying OSM:', e.message);
    }
  }

  // 1. Primary OpenStreetMap Nominatim Reverse Geocoding
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const nomRes = await fetch(nomUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'OxroFoodDelivery/2.0 (food delivery location service; contact: dev@oxrofood.local)',
        'Accept': 'application/json'
      }
    });
    clearTimeout(timeout);

    if (nomRes.ok) {
      const data = await nomRes.json();
      if (data && data.address) {
        const addr = data.address;
        const street = addr.road || addr.pedestrian || addr.suburb || addr.street || '';
        const area = addr.suburb || addr.neighbourhood || addr.residential || addr.subdistrict || addr.district || street || '';
        const city = addr.city || addr.town || addr.municipality || addr.village || addr.state_district || '';
        const state = addr.state || '';
        const pincode = addr.postcode || '';

        const titleName = area && city && !area.toLowerCase().includes(city.toLowerCase())
          ? `${area}, ${city}`
          : data.display_name.split(',')[0];

        const resolved = {
          name: titleName,
          formattedAddress: data.display_name,
          street,
          area: area || street,
          city,
          state,
          pincode,
          lat: latitude,
          lng: longitude
        };
        setInCache(reverseCache, cacheKey, resolved);
        return res.json({ success: true, provider: 'osm', address: resolved });
      }
    }
  } catch (err) {
    console.warn('OSM Reverse Geocode error, trying Photon fallback:', err.message);
  }

  // 2. Photon Reverse Geocoding Fallback
  try {
    const photonUrl = `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const photonRes = await fetch(photonUrl, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeout);

    if (photonRes.ok) {
      const data = await photonRes.json();
      if (data && data.features && data.features.length > 0) {
        const feat = data.features[0];
        const props = feat.properties || {};
        const street = props.street || props.name || '';
        const area = props.district || props.suburb || props.locality || street || '';
        const city = props.city || props.town || props.village || '';
        const state = props.state || '';
        const pincode = props.postcode || '';
        const fullDesc = [props.name, props.street, props.district, props.city, props.state, props.postcode]
          .filter(Boolean)
          .join(', ');

        const resolved = {
          name: area ? `${area}, ${city}` : fullDesc.split(',')[0],
          formattedAddress: fullDesc || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          street,
          area: area || street,
          city,
          state,
          pincode,
          lat: latitude,
          lng: longitude
        };
        setInCache(reverseCache, cacheKey, resolved);
        return res.json({ success: true, provider: 'photon', address: resolved });
      }
    }
  } catch (err) {
    console.warn('Photon Reverse Geocode error:', err.message);
  }

  // 3. Nearest local hub fallback (within 25 km) when external OSM providers are unreachable
  let nearestHub = null;
  let minDistanceKm = Infinity;
  for (const loc of discoveryData.locations) {
    const d = calculateDistanceKm(latitude, longitude, Number(loc.lat), Number(loc.lng));
    if (d < minDistanceKm) {
      minDistanceKm = d;
      nearestHub = loc;
    }
  }

  if (nearestHub && minDistanceKm <= 25) {
    const resolved = {
      name: nearestHub.name,
      formattedAddress: `${nearestHub.area}, ${nearestHub.name}, ${nearestHub.state || ''} ${nearestHub.pincode || ''}`.trim(),
      street: nearestHub.area,
      area: nearestHub.area,
      city: nearestHub.city,
      state: nearestHub.state || '',
      pincode: nearestHub.pincode || '',
      lat: latitude,
      lng: longitude
    };
    setInCache(reverseCache, cacheKey, resolved);
    return res.json({ success: true, provider: 'local-hub', address: resolved });
  }

  return res.status(404).json({
    success: false,
    message: 'No readable address could be found for these coordinates. Try moving the pin or searching for an address.'
  });
});

/**
 * 3. GET /api/location/places - Address autocomplete suggestions
 * Query: ?input=...
 */
router.get('/places', async (req, res) => {
  const { input } = req.query;
  if (!input || input.trim().length < 2) {
    return res.json({ success: true, predictions: [] });
  }

  const query = input.trim();
  const cacheKey = query.toLowerCase();
  const cached = getFromCache(placesCache, cacheKey);
  if (cached) {
    return res.json({ success: true, provider: 'cache', predictions: cached });
  }

  const apiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY;

  // Try Google Places (New) and legacy Autocomplete if valid key
  if (apiKey && apiKey !== 'your_server_restricted_google_maps_key') {
    // 1. Google Places API (New) - POST https://places.googleapis.com/v1/places:autocomplete
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const newPlacesRes = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey
        },
        body: JSON.stringify({
          input: query,
          includedRegionCodes: ['in'],
          languageCode: 'en'
        }),
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (newPlacesRes.ok) {
        const newData = await newPlacesRes.json();
        if (Array.isArray(newData.suggestions) && newData.suggestions.length > 0) {
          const preds = newData.suggestions
            .filter((s) => s.placePrediction)
            .map((s) => {
              const p = s.placePrediction;
              return {
                placeId: p.placeId,
                description: p.text?.text || '',
                mainText: p.structuredFormat?.mainText?.text || p.text?.text?.split(',')[0] || '',
                secondaryText: p.structuredFormat?.secondaryText?.text || ''
              };
            });
          if (preds.length > 0) {
            setInCache(placesCache, cacheKey, preds);
            return res.json({ success: true, provider: 'google-places-new', predictions: preds });
          }
        }
      }
    } catch (e) {
      console.warn('Google Places (New) autocomplete error, trying legacy/OSM:', e.message);
    }

    // 2. Google Places API (Legacy) fallback
    try {
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        query
      )}&components=country:in&key=${apiKey}`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'OK' && Array.isArray(data.predictions) && data.predictions.length > 0) {
          const preds = data.predictions.map((p) => ({
            placeId: p.place_id,
            description: p.description,
            mainText: p.structured_formatting?.main_text || p.description.split(',')[0],
            secondaryText: p.structured_formatting?.secondary_text || ''
          }));
          setInCache(placesCache, cacheKey, preds);
          return res.json({ success: true, provider: 'google', predictions: preds });
        }
      }
    } catch (e) {
      console.warn('Google Places API error, using OSM/Photon:', e.message);
    }
  }

  // 1. Match local delivery hubs from LOCATIONS for instant relevance
  const q = query.toLowerCase();
  const localMatches = discoveryData.locations.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.area.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      (l.pincode && l.pincode.includes(q))
  ).map((l) => ({
    placeId: `hub-${l.id}`,
    description: `${l.area}, ${l.name}, PIN: ${l.pincode}`,
    mainText: l.name,
    secondaryText: `${l.area}, ${l.city} - ${l.pincode}`,
    lat: l.lat,
    lng: l.lng
  }));

  let externalPredictions = [];

  // 2. Query Photon API (fast, open-source OSM typeahead)
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=en`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const photonRes = await fetch(photonUrl, {
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    clearTimeout(timeout);

    if (photonRes.ok) {
      const data = await photonRes.json();
      if (data && data.features && Array.isArray(data.features)) {
        externalPredictions = data.features.map((item, idx) => {
          const props = item.properties || {};
          const coords = item.geometry?.coordinates || [0, 0];
          const mainText = props.name || props.street || props.district || 'Location';
          const secondaryParts = [props.street !== mainText ? props.street : null, props.district, props.city, props.state, props.postcode].filter(Boolean);
          const secondaryText = secondaryParts.join(', ');
          const description = [mainText, secondaryText].filter(Boolean).join(', ');

          return {
            placeId: `photon-${props.osm_id || idx}`,
            description,
            mainText,
            secondaryText,
            lat: coords[1],
            lng: coords[0]
          };
        });
      }
    }
  } catch (err) {
    console.warn('Photon Places query error, trying Nominatim:', err.message);
  }

  // 3. Fallback to Nominatim Autocomplete if Photon returned nothing
  if (externalPredictions.length === 0) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&limit=5&countrycodes=in&addressdetails=1`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const nomRes = await fetch(nomUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'OxroFoodDelivery/2.0 (food delivery location service; contact: dev@oxrofood.local)',
          'Accept': 'application/json'
        }
      });
      clearTimeout(timeout);

      if (nomRes.ok) {
        const data = await nomRes.json();
        if (Array.isArray(data)) {
          externalPredictions = data.map((item) => {
            const addr = item.address || {};
            const main = addr.suburb || addr.neighbourhood || addr.road || item.display_name.split(',')[0];
            const secondary = item.display_name.split(',').slice(1, 4).join(', ').trim();
            return {
              placeId: `osm-${item.place_id}`,
              description: item.display_name,
              mainText: main,
              secondaryText: secondary,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon)
            };
          });
        }
      }
    } catch (err) {
      console.warn('Nominatim Places error:', err.message);
    }
  }

  // Merge local matches and external predictions without duplicates
  const combined = [...localMatches];
  for (const pred of externalPredictions) {
    const isDuplicate = combined.some(
      (c) =>
        c.description.toLowerCase() === pred.description.toLowerCase() ||
        (Math.abs(c.lat - pred.lat) < 0.001 && Math.abs(c.lng - pred.lng) < 0.001)
    );
    if (!isDuplicate) {
      combined.push(pred);
    }
  }

  // Fallback for full custom Indian street addresses when exact query yields 0 results
  if (combined.length === 0) {
    const broaderQueries = buildAddressFallbackQueries(query).slice(1, 3);
    for (const candidate of broaderQueries) {
      const resolved = await geocodeSingleCandidate(candidate, apiKey);
      if (resolved?.location && Number.isFinite(Number(resolved.location.lat))) {
        combined.push({
          placeId: resolved.location.placeId || `custom-${Date.now()}`,
          description: `${query} (${resolved.location.formattedAddress})`,
          mainText: query.split(',')[0].trim() || query,
          secondaryText: resolved.location.formattedAddress,
          lat: Number(resolved.location.lat),
          lng: Number(resolved.location.lng)
        });
        break;
      }
    }
  }

  const finalResults = combined.slice(0, 8);
  if (finalResults.length > 0) {
    setInCache(placesCache, cacheKey, finalResults);
  }

  return res.json({
    success: true,
    provider: 'osm-photon',
    predictions: finalResults
  });
});

/**
 * 4. GET /api/location/place-details - Resolve place details (lat, lng, address components)
 * Query: ?placeId=...
 */
router.get('/place-details', async (req, res) => {
  const { placeId } = req.query;
  if (!placeId) {
    return res.status(400).json({ success: false, message: 'placeId parameter is required' });
  }

  const apiKey = process.env.GOOGLE_MAPS_SERVER_API_KEY;

  if (apiKey && apiKey !== 'your_server_restricted_google_maps_key') {
    // 1. Try Google Places API (New) details
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
        placeId
      )}?fields=id,displayName,formattedAddress,location,addressComponents`;
      const response = await fetch(url, {
        headers: { 'X-Goog-Api-Key': apiKey },
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.location) {
          const comps = data.addressComponents || [];
          let street = '';
          let area = '';
          let city = '';
          let state = '';
          let pincode = '';
          let landmark = '';

          for (const c of comps) {
            const types = c.types || [];
            if (types.includes('route')) street = c.longText || c.shortText;
            if (types.includes('sublocality_level_1') || types.includes('sublocality') || types.includes('neighborhood')) {
              area = c.longText || c.shortText;
            }
            if (types.includes('point_of_interest') || types.includes('premise')) {
              landmark = c.longText || c.shortText;
            }
            if (types.includes('locality') || types.includes('postal_town')) city = c.longText || c.shortText;
            if (!city && types.includes('administrative_area_level_2')) city = c.longText || c.shortText;
            if (types.includes('administrative_area_level_1')) state = c.longText || c.shortText;
            if (types.includes('postal_code')) pincode = c.longText || c.shortText;
          }

          return res.json({
            success: true,
            provider: 'google-places-new',
            details: {
              placeId: data.id,
              name: data.displayName?.text || area || city || 'Selected Place',
              formattedAddress: data.formattedAddress,
              street,
              area: area || street,
              city,
              state,
              pincode,
              landmark,
              lat: data.location.latitude,
              lng: data.location.longitude
            }
          });
        }
      }
    } catch (e) {
      console.warn('Google Places (New) details error:', e.message);
    }

    // 2. Try Google Places Legacy Details
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
        placeId
      )}&fields=name,formatted_address,geometry,address_components&key=${apiKey}`;
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'OK' && data.result?.geometry?.location) {
          const r = data.result;
          let street = '';
          let area = '';
          let city = '';
          let state = '';
          let pincode = '';
          let landmark = '';

          for (const c of r.address_components || []) {
            const types = c.types || [];
            if (types.includes('route')) street = c.long_name;
            if (types.includes('sublocality_level_1') || types.includes('sublocality') || types.includes('neighborhood')) {
              area = c.long_name;
            }
            if (types.includes('point_of_interest') || types.includes('premise')) landmark = c.long_name;
            if (types.includes('locality') || types.includes('postal_town')) city = c.long_name;
            if (!city && types.includes('administrative_area_level_2')) city = c.long_name;
            if (types.includes('administrative_area_level_1')) state = c.long_name;
            if (types.includes('postal_code')) pincode = c.long_name;
          }

          return res.json({
            success: true,
            provider: 'google',
            details: {
              placeId,
              name: r.name || area || city,
              formattedAddress: r.formatted_address,
              street,
              area: area || street,
              city,
              state,
              pincode,
              landmark,
              lat: r.geometry.location.lat,
              lng: r.geometry.location.lng
            }
          });
        }
      }
    } catch (e) {
      console.warn('Legacy Place Details error:', e.message);
    }
  }

  // Fallback: check if it's a local hub
  if (placeId.startsWith('hub-')) {
    const hubId = placeId.replace('hub-', '');
    const hub = discoveryData.locations.find((l) => String(l.id) === hubId);
    if (hub) {
      return res.json({
        success: true,
        provider: 'local-hub',
        details: {
          placeId,
          name: hub.name,
          formattedAddress: `${hub.area}, ${hub.name}, PIN: ${hub.pincode}`,
          area: hub.area,
          city: hub.city,
          state: 'Karnataka',
          pincode: hub.pincode,
          lat: hub.lat,
          lng: hub.lng
        }
      });
    }
  }

  return res.status(404).json({ success: false, message: 'Place details could not be resolved' });
});

/**
 * 5. POST /api/location/check-service - Validate delivery serviceability & delivery charges
 * Body: { address, lat, lng }
 */
router.post('/check-service', (req, res) => {
  const { address, lat, lng } = req.body;
  const queryStr = (address || '').toLowerCase();
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  // 1. Direct match with defined LOCATIONS zones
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
      estimatedDeliveryTime: matched.estimatedDeliveryTime || '20-25 mins',
      deliveryFee: matched.deliveryFee ?? 0,
      activeRestaurants: matched.activeRestaurantsCount || 100,
      message: `Fast doorstep delivery available in ${matched.name}!`
    });
  }

  // 2. Distance-based serviceability check to any known hub
  if (!isNaN(latitude) && !isNaN(longitude)) {
    let closestHub = null;
    let minDistance = Infinity;

    for (const hub of discoveryData.locations) {
      const dist = calculateDistanceKm(latitude, longitude, hub.lat, hub.lng);
      if (dist < minDistance) {
        minDistance = dist;
        closestHub = hub;
      }
    }

    if (closestHub && minDistance <= 30) {
      const isVeryClose = minDistance <= 5;
      const fee = isVeryClose ? 0 : Math.min(60, Math.round(20 + minDistance * 1.5));
      const estMin = Math.round(15 + minDistance * 1.8);

      return res.json({
        success: true,
        serviceable: true,
        zone: `${closestHub.name} (Within ${minDistance.toFixed(1)} km)`,
        estimatedDeliveryTime: `${estMin}-${estMin + 10} mins`,
        deliveryFee: fee,
        activeRestaurants: closestHub.activeRestaurantsCount || 60,
        message: `Delivery available from dispatch partners near ${closestHub.name}!`
      });
    }
  }

  // 3. Major metro & tier-1 city coverage (including Salem, Bengaluru, Mumbai, Delhi, Hyderabad)
  const serviceableMetros = [
    { name: 'bengaluru', label: 'Bengaluru Metro Hub', fee: 25, time: '25-35 mins', count: 180 },
    { name: 'bangalore', label: 'Bengaluru Metro Hub', fee: 25, time: '25-35 mins', count: 180 },
    { name: 'salem', label: 'Salem City Express', fee: 0, time: '20-25 mins', count: 45 },
    { name: 'delhi', label: 'Delhi NCR Hub', fee: 35, time: '30-40 mins', count: 210 },
    { name: 'new delhi', label: 'Delhi NCR Hub', fee: 35, time: '30-40 mins', count: 210 },
    { name: 'mumbai', label: 'Mumbai Metro Hub', fee: 30, time: '25-35 mins', count: 195 },
    { name: 'hyderabad', label: 'Hyderabad Metro Hub', fee: 30, time: '25-35 mins', count: 130 }
  ];

  const matchedMetro = serviceableMetros.find((m) => queryStr.includes(m.name));
  if (matchedMetro) {
    return res.json({
      success: true,
      serviceable: true,
      zone: matchedMetro.label,
      estimatedDeliveryTime: matchedMetro.time,
      deliveryFee: matchedMetro.fee,
      activeRestaurants: matchedMetro.count,
      message: `Delivery available via standard dispatch partner in ${matchedMetro.label}.`
    });
  }

  // Unserviceable location response
  res.json({
    success: true,
    serviceable: false,
    zone: address || 'Current Location',
    estimatedDeliveryTime: null,
    deliveryFee: null,
    activeRestaurants: 0,
    message:
      'We currently do not deliver to this exact location. We are expanding quickly! Serviceable regions include Bengaluru, Delhi NCR, Mumbai, Hyderabad, and Salem.'
  });
});

export default router;
