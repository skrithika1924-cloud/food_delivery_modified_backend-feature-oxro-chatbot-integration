/**
 * Google Maps Platform API Loader & Service Wrapper for React
 * Supports:
 * - Maps JavaScript API (v=weekly)
 * - Places API (New) & Places Autocomplete
 * - Geocoding & Reverse Geocoding APIs
 * - Draggable Marker & Location Pinpoint
 */

let googleMapsPromise = null;

export const getGoogleMapsApiKey = () => {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!key || key === 'your_browser_restricted_google_maps_key') {
    return null;
  }
  return key;
};

export const hasValidGoogleMapsKey = () => {
  return Boolean(getGoogleMapsApiKey());
};

/**
 * Dynamically load Leaflet fallback if not present
 */
export const loadLeafletFallback = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.L) {
      return resolve(window.L);
    }
    // Add CSS
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    // Add Script
    if (document.getElementById('leaflet-script')) {
      const s = document.getElementById('leaflet-script');
      if (window.L) return resolve(window.L);
      s.addEventListener('load', () => resolve(window.L));
      return;
    }
    const script = document.createElement('script');
    script.id = 'leaflet-script';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => resolve(window.L);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
};

/**
 * Dynamically load Google Maps JavaScript API with Places and Marker libraries
 */
export const loadGoogleMapsApi = () => {
  if (typeof window !== 'undefined' && window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return Promise.reject(new Error('NO_API_KEY'));
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google.maps));
      existingScript.addEventListener('error', (err) => reject(err));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.type = 'text/javascript';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry,marker&loading=async&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps script loaded but window.google.maps is undefined'));
      }
    };

    script.onerror = (error) => {
      googleMapsPromise = null;
      reject(error);
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
};

/**
 * Reverse Geocode coordinates into human-readable address via Google Maps Geocoder
 */
export const reverseGeocodeWithGoogle = (lat, lng) => {
  return new Promise((resolve, reject) => {
    if (!window.google?.maps) {
      return reject(new Error('Google Maps API is not loaded'));
    }

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const result = results[0];
        const components = result.address_components || [];

        let streetNumber = '';
        let route = '';
        let sublocality = '';
        let locality = '';
        let state = '';
        let postalCode = '';
        let landmark = '';

        for (const comp of components) {
          const types = comp.types;
          if (types.includes('street_number')) streetNumber = comp.long_name;
          if (types.includes('route')) route = comp.long_name;
          if (types.includes('sublocality_level_1') || types.includes('sublocality') || types.includes('neighborhood')) {
            sublocality = comp.long_name;
          }
          if (types.includes('point_of_interest') || types.includes('premise')) {
            landmark = comp.long_name;
          }
          if (types.includes('locality') || types.includes('postal_town')) locality = comp.long_name;
          if (!locality && types.includes('administrative_area_level_2')) locality = comp.long_name;
          if (types.includes('administrative_area_level_1')) state = comp.long_name;
          if (types.includes('postal_code')) postalCode = comp.long_name;
        }

        const street = [streetNumber, route].filter(Boolean).join(' ') || sublocality;
        const area = sublocality || route || locality || 'Local Area';
        const city = locality || 'Salem';
        const name = `${area}, ${city}`;

        resolve({
          name,
          formattedAddress: result.formatted_address,
          street,
          area,
          city,
          state: state || 'Tamil Nadu',
          pincode: postalCode || '',
          landmark,
          lat,
          lng,
          placeId: result.place_id,
          provider: 'google'
        });
      } else {
        reject(new Error(`Geocoder failed with status: ${status}`));
      }
    });
  });
};

/**
 * Address autocomplete suggestions via Google Places API (New) / AutocompleteService
 */
export const getGooglePlacePredictions = (input) => {
  return new Promise((resolve, reject) => {
    if (!window.google?.maps?.places) {
      return reject(new Error('Google Maps Places API is not loaded'));
    }

    if (!input || input.trim().length < 2) {
      return resolve([]);
    }

    const trimmedInput = input.trim();

    // Check for Places API (New) AutocompleteSuggestion interface if available
    try {
      const service = new window.google.maps.places.AutocompleteService();
      service.getPlacePredictions(
        {
          input: trimmedInput,
          componentRestrictions: { country: 'in' },
          types: ['geocode', 'establishment']
        },
        (predictions, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK && Array.isArray(predictions)) {
            resolve(
              predictions.map((p) => {
                const mainText = p.structured_formatting?.main_text || p.description.split(',')[0];
                const secondaryText = p.structured_formatting?.secondary_text || p.description.split(',').slice(1).join(',').trim();
                return {
                  id: p.place_id,
                  placeId: p.place_id,
                  name: mainText,
                  mainText,
                  secondaryText,
                  formattedAddress: p.description,
                  area: mainText,
                  city: secondaryText.split(',')[0]?.trim() || '',
                  provider: 'google'
                };
              })
            );
          } else if (status === window.google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            resolve([]);
          } else {
            console.warn(`Places autocomplete notice: ${status}`);
            resolve([]);
          }
        }
      );
    } catch (err) {
      console.warn('AutocompleteService error:', err);
      reject(err);
    }
  });
};

/**
 * Resolve Place ID to lat/lng and address components using Google Places Service or Geocoder
 */
export const getDetailsFromPlaceId = (placeId) => {
  return new Promise((resolve, reject) => {
    if (!window.google?.maps) {
      return reject(new Error('Google Maps API is not loaded'));
    }

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ placeId }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const item = results[0];
        const lat = item.geometry.location.lat();
        const lng = item.geometry.location.lng();

        const components = item.address_components || [];
        let streetNumber = '';
        let route = '';
        let area = '';
        let city = '';
        let state = '';
        let pincode = '';
        let landmark = '';

        for (const comp of components) {
          const types = comp.types;
          if (types.includes('street_number')) streetNumber = comp.long_name;
          if (types.includes('route')) route = comp.long_name;
          if (types.includes('sublocality_level_1') || types.includes('sublocality') || types.includes('neighborhood')) {
            area = comp.long_name;
          }
          if (types.includes('point_of_interest') || types.includes('premise')) {
            landmark = comp.long_name;
          }
          if (types.includes('locality') || types.includes('postal_town')) city = comp.long_name;
          if (!city && types.includes('administrative_area_level_2')) city = comp.long_name;
          if (types.includes('administrative_area_level_1')) state = comp.long_name;
          if (types.includes('postal_code')) pincode = comp.long_name;
        }

        const street = [streetNumber, route].filter(Boolean).join(' ') || area;
        const mainName = area || item.formatted_address.split(',')[0];

        resolve({
          name: mainName,
          formattedAddress: item.formatted_address,
          street,
          area: area || street,
          city: city || 'Salem',
          state: state || 'Tamil Nadu',
          pincode: pincode || '',
          landmark,
          lat,
          lng,
          placeId,
          provider: 'google'
        });
      } else {
        reject(new Error(`Failed to resolve place ID: ${status}`));
      }
    });
  });
};
