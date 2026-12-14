import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  MapPin,
  Navigation,
  ZoomIn,
  ZoomOut,
  Check,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Compass,
  Crosshair
} from 'lucide-react';
import {
  hasValidGoogleMapsKey,
  loadGoogleMapsApi,
  reverseGeocodeWithGoogle
} from '../utils/googleMapsLoader';
import {
  reverseGeocodeCoordinates,
  detectCurrentCoordinates,
  checkDeliveryServiceabilityApi
} from '../utils/locationService';
import MapLibreOsmPicker from './MapLibreOsmPicker';

// Custom SVG Brand Pin for Google Maps
const getMarkerIconSvg = () => {
  const svg = `
    <svg width="44" height="54" viewBox="0 0 38 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1E3A8A" />
          <stop offset="100%" stop-color="#0A2540" />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000000" flood-opacity="0.35"/>
        </filter>
      </defs>
      <path d="M19 0C8.50659 0 0 8.50659 0 19C0 32.5 19 48 19 48C19 48 38 32.5 38 19C38 8.50659 29.4934 0 19 0Z" fill="url(#pinGrad)" stroke="#FFFFFF" stroke-width="2.5" filter="url(#shadow)"/>
      <circle cx="19" cy="18" r="7.5" fill="#FFFFFF"/>
      <circle cx="19" cy="18" r="4.2" fill="#1E3A8A"/>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
};

export const GoogleMapsPicker = ({
  initialLat = 11.6643, // Salem city default
  initialLng = 78.1460,
  targetCoords = null,
  onConfirmLocation,
  onAddressChange,
  onCancel
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const isDraggingRef = useRef(false);
  const reverseRequestIdRef = useRef(0);

  // Fallback state if Google Maps is not available
  const [googleLoadStatus, setGoogleLoadStatus] = useState(() =>
    hasValidGoogleMapsKey() ? 'loading' : 'fallback'
  );

  // Active coordinates
  const [coords, setCoords] = useState({
    lat: targetCoords?.lat ? Number(targetCoords.lat) : initialLat,
    lng: targetCoords?.lng ? Number(targetCoords.lng) : initialLng
  });

  const [addressDetails, setAddressDetails] = useState(null);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [serviceInfo, setServiceInfo] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Perform reverse geocoding on coordinates update
  const fetchAddressDetails = useCallback(
    async (lat, lng, preferredName = null, preferredFormatted = null) => {
      const requestId = ++reverseRequestIdRef.current;
      setIsLoadingAddress(true);
      setErrorMessage(null);

      try {
        let details = null;

        // Try Google Maps Geocoder if Google is loaded
        if (typeof window !== 'undefined' && window.google?.maps) {
          try {
            details = await reverseGeocodeWithGoogle(lat, lng);
          } catch (e) {
            console.warn('Google reverse geocode error, using backend fallback:', e);
          }
        }

        // Fallback to backend reverse-geocoding
        if (!details) {
          details = await reverseGeocodeCoordinates(lat, lng);
        }

        if (requestId !== reverseRequestIdRef.current) return;

        const resolvedMeta = {
          ...details,
          name: preferredName || details.name || details.area || 'Selected Doorstep',
          formattedAddress: preferredFormatted || details.formattedAddress,
          lat,
          lng
        };

        setAddressDetails(resolvedMeta);
        if (onAddressChange) onAddressChange(resolvedMeta);

        // Check serviceability
        try {
          const service = await checkDeliveryServiceabilityApi(
            resolvedMeta.formattedAddress,
            lat,
            lng
          );
          if (requestId === reverseRequestIdRef.current) {
            setServiceInfo(service);
          }
        } catch {
          // Keep neutral service state
        }
      } catch (err) {
        if (requestId === reverseRequestIdRef.current) {
          console.warn('Reverse geocoding warning:', err);
          setErrorMessage(err.message || 'Could not fetch address for this map point.');
        }
      } finally {
        if (requestId === reverseRequestIdRef.current) {
          setIsLoadingAddress(false);
        }
      }
    },
    [onAddressChange]
  );

  // Load Google Maps API
  useEffect(() => {
    if (!hasValidGoogleMapsKey()) {
      setGoogleLoadStatus('fallback');
      return;
    }

    let isMounted = true;
    loadGoogleMapsApi()
      .then(() => {
        if (isMounted) setGoogleLoadStatus('ready');
      })
      .catch((err) => {
        console.warn('Google Maps API failed to load, falling back to Leaflet:', err);
        if (isMounted) setGoogleLoadStatus('fallback');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Initialize Google Maps instance when ready
  useEffect(() => {
    if (googleLoadStatus !== 'ready' || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const maps = window.google.maps;
    const initialPosition = { lat: coords.lat, lng: coords.lng };

    // Create interactive Google Map
    const map = new maps.Map(mapContainerRef.current, {
      center: initialPosition,
      zoom: 16,
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      gestureHandling: 'greedy',
      styles: [
        {
          featureType: 'poi.business',
          elementType: 'labels',
          stylers: [{ visibility: 'on' }]
        },
        {
          featureType: 'transit',
          elementType: 'labels.icon',
          stylers: [{ visibility: 'on' }]
        }
      ]
    });

    mapInstanceRef.current = map;

    // Create custom draggable marker
    const marker = new maps.Marker({
      position: initialPosition,
      map,
      draggable: true,
      animation: maps.Animation.DROP,
      title: 'Delivering here (Drag pin to adjust)',
      icon: {
        url: getMarkerIconSvg(),
        scaledSize: new maps.Size(44, 54),
        anchor: new maps.Point(22, 54)
      }
    });

    markerRef.current = marker;

    // Listen for marker drag start
    marker.addListener('dragstart', () => {
      isDraggingRef.current = true;
    });

    // Listen for marker drag end
    marker.addListener('dragend', () => {
      isDraggingRef.current = false;
      const pos = marker.getPosition();
      const newLat = pos.lat();
      const newLng = pos.lng();
      setCoords({ lat: newLat, lng: newLng });
      fetchAddressDetails(newLat, newLng);
    });

    // Click map to move marker
    map.addListener('click', (e) => {
      const clickedLat = e.latLng.lat();
      const clickedLng = e.latLng.lng();
      marker.setPosition({ lat: clickedLat, lng: clickedLng });
      setCoords({ lat: clickedLat, lng: clickedLng });
      fetchAddressDetails(clickedLat, clickedLng);
    });

    // Initial address fetch
    fetchAddressDetails(
      coords.lat,
      coords.lng,
      targetCoords?.name,
      targetCoords?.formattedAddress
    );
  }, [googleLoadStatus, coords.lat, coords.lng, fetchAddressDetails, targetCoords?.name, targetCoords?.formattedAddress]);

  // Handle target coordinates change (e.g. from Autocomplete or Saved Address)
  useEffect(() => {
    if (!targetCoords || !mapInstanceRef.current || !markerRef.current) return;

    const lat = Number(targetCoords.lat);
    const lng = Number(targetCoords.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    setCoords({ lat, lng });

    const newPos = { lat, lng };
    mapInstanceRef.current.panTo(newPos);
    mapInstanceRef.current.setZoom(16);
    markerRef.current.setPosition(newPos);

    if (window.google?.maps?.Animation) {
      markerRef.current.setAnimation(window.google.maps.Animation.DROP);
    }

    fetchAddressDetails(lat, lng, targetCoords.name, targetCoords.formattedAddress);
  }, [targetCoords, fetchAddressDetails]);

  // Controls: Zoom In & Zoom Out
  const handleZoomIn = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() + 1);
  };

  const handleZoomOut = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() - 1);
  };

  // Controls: Locate user with browser GPS
  const handleLocateMe = async () => {
    setIsLocatingUser(true);
    setErrorMessage(null);
    try {
      const userCoords = await detectCurrentCoordinates();
      setCoords({ lat: userCoords.lat, lng: userCoords.lng });

      if (mapInstanceRef.current && markerRef.current) {
        const newPos = { lat: userCoords.lat, lng: userCoords.lng };
        mapInstanceRef.current.panTo(newPos);
        mapInstanceRef.current.setZoom(17);
        markerRef.current.setPosition(newPos);
      }

      await fetchAddressDetails(userCoords.lat, userCoords.lng);
    } catch (err) {
      setErrorMessage(err.message || 'Could not detect your current GPS location.');
    } finally {
      setIsLocatingUser(false);
    }
  };

  // Re-center on active coords
  const handleRecenter = () => {
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.panTo({ lat: coords.lat, lng: coords.lng });
      mapInstanceRef.current.setZoom(16);
    }
  };

  // If Google Maps API is not loaded / fallback mode
  if (googleLoadStatus === 'fallback') {
    return (
      <MapLibreOsmPicker
        initialLat={initialLat}
        initialLng={initialLng}
        targetCoords={targetCoords}
        onConfirmLocation={onConfirmLocation}
        onAddressChange={onAddressChange}
        onCancel={onCancel}
      />
    );
  }

  return (
    <div className="relative w-full h-full min-h-[380px] sm:min-h-[440px] flex flex-col rounded-3xl overflow-hidden border border-gray-200 shadow-lg bg-gray-100 select-none">
      {/* Interactive Google Map Canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0 cursor-grab active:cursor-grabbing" />

      {/* Top Floating Info Tag: Provider & Instructions */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <div className="px-3 py-1.5 rounded-2xl bg-white/95 backdrop-blur-md shadow-md border border-gray-200/80 flex items-center gap-1.5 text-[11px] font-extrabold text-gray-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Google Maps Doorstep Accuracy</span>
        </div>
      </div>

      {/* Floating Map Action Controls (Right Side) */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        {/* GPS Locate Me Button */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocatingUser}
          className="w-10 h-10 rounded-2xl bg-white/95 hover:bg-white text-brand-orange border border-gray-200/90 shadow-md flex items-center justify-center transition active:scale-90 cursor-pointer disabled:opacity-60"
          title="Locate my current position"
          aria-label="Locate me"
        >
          {isLocatingUser ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Crosshair className="w-5 h-5 stroke-[2.2]" />
          )}
        </button>

        {/* Center Pin Button */}
        <button
          type="button"
          onClick={handleRecenter}
          className="w-10 h-10 rounded-2xl bg-white/95 hover:bg-white text-gray-700 hover:text-brand-orange border border-gray-200/90 shadow-md flex items-center justify-center transition active:scale-90 cursor-pointer"
          title="Re-center map on marker"
          aria-label="Re-center map"
        >
          <Compass className="w-5 h-5" />
        </button>

        {/* Zoom Controls */}
        <div className="flex flex-col rounded-2xl bg-white/95 border border-gray-200/90 shadow-md overflow-hidden">
          <button
            type="button"
            onClick={handleZoomIn}
            className="w-10 h-10 flex items-center justify-center text-gray-700 hover:text-brand-orange hover:bg-blue-50/60 transition active:scale-95 border-b border-gray-100 cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="w-10 h-10 flex items-center justify-center text-gray-700 hover:text-brand-orange hover:bg-blue-50/60 transition active:scale-95 cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Pin Helper Tooltip (Center-Top) */}
      <div className="absolute top-14 left-1/2 transform -translate-x-1/2 z-10 pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-gray-900/90 text-white text-[11px] font-bold shadow-xl border border-white/20 flex items-center gap-1.5 backdrop-blur-md animate-fade-in">
          <MapPin className="w-3.5 h-3.5 text-brand-orange" />
          <span>Drag marker to pinpoint your exact doorstep</span>
        </div>
      </div>

      {/* Error Notice */}
      {errorMessage && (
        <div className="absolute top-24 left-3 right-3 z-10 p-2.5 rounded-2xl bg-red-50/95 border border-red-200 text-red-700 text-xs flex items-center gap-2 shadow-md">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="truncate">{errorMessage}</span>
        </div>
      )}

      {/* Spacer to push floating address banner to bottom */}
      <div className="flex-1 pointer-events-none" />

      {/* Bottom Floating Delivery Address & Confirmation Card */}
      <div className="relative z-10 m-2.5 sm:m-4 p-3.5 sm:p-4 rounded-3xl bg-white/98 backdrop-blur-md border border-gray-200/80 shadow-2xl space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-orange to-blue-800 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-900/20 mt-0.5">
            <MapPin className="w-5 h-5 stroke-[2.5]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-brand-orange">
                Delivery Location
              </span>
              {isLoadingAddress && <Loader2 className="w-3 h-3 text-brand-orange animate-spin" />}
            </div>

            <h4 className="font-extrabold text-sm sm:text-base text-gray-900 truncate leading-snug">
              {addressDetails?.name || targetCoords?.name || 'Selected Pin Location'}
            </h4>

            <p className="text-xs text-gray-600 line-clamp-2 mt-0.5 leading-relaxed">
              {addressDetails?.formattedAddress ||
                targetCoords?.formattedAddress ||
                `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`}
            </p>
          </div>
        </div>

        {/* Dynamic Delivery Metric Badges */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100 text-[11px]">
          <div className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-extrabold flex items-center gap-1 border border-emerald-200/60">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{serviceInfo?.serviceable ? 'Doorstep Delivery Available' : 'Serviceable Hub'}</span>
          </div>

          {serviceInfo?.estimatedDeliveryTime && (
            <div className="px-2.5 py-1 rounded-xl bg-blue-50 text-brand-orange font-bold border border-blue-200/60">
              ⚡ {serviceInfo.estimatedDeliveryTime}
            </div>
          )}

          {serviceInfo?.deliveryFee !== undefined && (
            <div className="px-2.5 py-1 rounded-xl bg-gray-100 text-gray-700 font-bold">
              {serviceInfo.deliveryFee === 0 ? '🎉 Free Delivery' : `Delivery Fee: ₹${serviceInfo.deliveryFee}`}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-2xl border border-gray-200 hover:bg-gray-100 text-gray-700 text-xs font-bold transition active:scale-95 cursor-pointer"
            >
              Back
            </button>
          )}

          <button
            type="button"
            onClick={() => onConfirmLocation && onConfirmLocation(addressDetails || { lat: coords.lat, lng: coords.lng })}
            className="flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-brand-orange to-blue-800 hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-900/25 transition active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Confirm Delivery Location</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GoogleMapsPicker;
