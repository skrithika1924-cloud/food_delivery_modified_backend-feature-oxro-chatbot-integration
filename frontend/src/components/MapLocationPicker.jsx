import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, ZoomIn, ZoomOut, Check, Loader2 } from 'lucide-react';
import { reverseGeocodeCoordinates } from '../utils/locationService';

export const MapLocationPicker = ({
  initialLat = 12.9784,
  initialLng = 77.6408,
  onConfirmLocation,
  onCancel
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [coords, setCoords] = useState({ lat: initialLat, lng: initialLng });
  const [addressDetails, setAddressDetails] = useState(null);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);

  // Fetch reverse-geocoded address whenever coords update
  const updateAddress = async (lat, lng) => {
    setIsLoadingAddress(true);
    try {
      const details = await reverseGeocodeCoordinates(lat, lng);
      setAddressDetails(details);
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Check if Leaflet window.L is available
    const L = window.L;
    if (!L) {
      console.error('Leaflet is not available on window.L');
      return;
    }

    // Initialize map
    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 16,
      zoomControl: false // custom zoom controls
    });

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Custom pulsing pin icon
    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-10 h-10 rounded-full bg-brand-orange text-white shadow-2xl flex items-center justify-center border-2 border-white transform -translate-y-4 hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <div class="absolute -bottom-1 w-3 h-1.5 bg-black/30 rounded-full blur-[1px]"></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 36]
    });

    // Add draggable marker
    const marker = L.marker([coords.lat, coords.lng], {
      draggable: true,
      icon: customIcon
    }).addTo(map);

    markerRef.current = marker;
    mapInstanceRef.current = map;

    // Initial address fetch
    updateAddress(coords.lat, coords.lng);

    // Listen to marker drag events
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      setCoords({ lat: position.lat, lng: position.lng });
      updateAddress(position.lat, position.lng);
    });

    // Click on map to reposition marker
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      setCoords({ lat, lng });
      updateAddress(lat, lng);
    });

    // Cleanup
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Zoom handlers
  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  // Center to user GPS
  const handleCenterToGPS = () => {
    if (!navigator.geolocation) return;
    setIsLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 17);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        updateAddress(latitude, longitude);
        setIsLocatingUser(false);
      },
      () => {
        setIsLocatingUser(false);
      },
      { timeout: 7000 }
    );
  };

  const handleConfirm = () => {
    if (onConfirmLocation && addressDetails) {
      onConfirmLocation(addressDetails);
    }
  };

  return (
    <div className="flex flex-col h-full w-full relative select-none">
      {/* Top Banner Guide */}
      <div className="absolute top-3 left-3 right-3 z-[1000] bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-xl border border-gray-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-brand-orange flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-black tracking-wider text-brand-orange block">
              Drag Pin to Delivery Spot
            </span>
            <p className="text-xs font-bold text-gray-800 truncate">
              {isLoadingAddress ? (
                <span className="flex items-center gap-1.5 text-gray-500">
                  <Loader2 className="w-3 h-3 animate-spin text-brand-orange" />
                  Pinpointing exact address...
                </span>
              ) : (
                addressDetails?.name || 'Selected Pin Location'
              )}
            </p>
          </div>
        </div>

        {/* Locate Me GPS Button */}
        <button
          onClick={handleCenterToGPS}
          disabled={isLocatingUser}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-orange text-xs font-bold transition active:scale-95 border border-blue-200 shrink-0"
          title="Center on my location"
        >
          {isLocatingUser ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">My Location</span>
        </button>
      </div>

      {/* Leaflet Map Canvas Container */}
      <div
        ref={mapContainerRef}
        className="w-full h-72 sm:h-80 md:h-96 rounded-2xl overflow-hidden z-10 border border-gray-200 shadow-inner"
        style={{ minHeight: '280px' }}
      />

      {/* Floating Zoom Controls */}
      <div className="absolute right-3 top-20 z-[1000] flex flex-col gap-1.5 bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        <button
          onClick={handleZoomIn}
          className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-700 flex items-center justify-center transition"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-700 flex items-center justify-center transition"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Confirmation Card */}
      <div className="mt-3 bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-md">
        <div className="mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">
            Confirmed Delivery Address
          </span>
          <h4 className="text-xs sm:text-sm font-extrabold text-gray-900 line-clamp-1">
            {addressDetails?.name || 'Pin Location'}
          </h4>
          <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">
            {addressDetails?.formattedAddress || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold transition"
            >
              Back
            </button>
          )}
          <button
            onClick={handleConfirm}
            disabled={isLoadingAddress}
            className="flex-1 py-2.5 sm:py-3 px-4 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-60"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Confirm Pin Location
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapLocationPicker;
