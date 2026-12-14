import React, { useEffect, useRef, useState } from 'react';
import { MapLibreMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  MapPin,
  Navigation,
  ZoomIn,
  ZoomOut,
  Check,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Compass
} from 'lucide-react';
import {
  reverseGeocodeCoordinates,
  detectCurrentCoordinates,
  checkDeliveryServiceabilityApi
} from '../utils/locationService';

const OSM_MAPLIBRE_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

const createDeliveryMarkerElement = (label = 'Deliver Here') => {
  const container = document.createElement('div');
  container.className = 'flex flex-col items-center cursor-grab active:cursor-grabbing select-none';

  const badge = document.createElement('div');
  badge.className =
    'mb-1 px-2.5 py-0.5 rounded-full bg-gray-900/90 text-white text-[10px] font-extrabold tracking-wide shadow-lg border border-white/20 whitespace-nowrap flex items-center gap-1';

  const dot = document.createElement('span');
  dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping';
  const text = document.createElement('span');
  text.textContent = label;
  badge.appendChild(dot);
  badge.appendChild(text);

  const pinWrap = document.createElement('div');
  pinWrap.className = 'relative flex items-center justify-center';
  pinWrap.innerHTML = `
    <svg width="38" height="48" viewBox="0 0 38 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="drop-shadow-xl">
      <defs>
        <linearGradient id="oxroOsmPinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1E3A8A" />
          <stop offset="100%" stop-color="#0A2540" />
        </linearGradient>
      </defs>
      <path d="M19 0C8.50659 0 0 8.50659 0 19C0 32.5 19 48 19 48C19 48 38 32.5 38 19C38 8.50659 29.4934 0 19 0Z" fill="url(#oxroOsmPinGrad)" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="19" cy="18" r="7.5" fill="#FFFFFF"/>
      <circle cx="19" cy="18" r="4.2" fill="#0A2540"/>
    </svg>
  `;

  const shadow = document.createElement('div');
  shadow.className = 'w-4 h-1.5 bg-black/40 rounded-full blur-[1.5px] mt-0.5';

  container.appendChild(badge);
  container.appendChild(pinWrap);
  container.appendChild(shadow);
  return container;
};

export const MapLibreOsmPicker = ({
  initialLat = 12.9784,
  initialLng = 77.6408,
  targetCoords = null,
  onConfirmLocation,
  onAddressChange,
  onCancel
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const reverseRequestRef = useRef(0);
  const onAddressChangeRef = useRef(onAddressChange);
  onAddressChangeRef.current = onAddressChange;

  const hasTargetCoordinates =
    targetCoords?.lat !== undefined &&
    targetCoords?.lng !== undefined &&
    Number.isFinite(Number(targetCoords.lat)) &&
    Number.isFinite(Number(targetCoords.lng));

  const [coords, setCoords] = useState({
    lat: hasTargetCoordinates ? Number(targetCoords.lat) : initialLat,
    lng: hasTargetCoordinates ? Number(targetCoords.lng) : initialLng
  });
  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  const [addressDetails, setAddressDetails] = useState(null);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [serviceInfo, setServiceInfo] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [mapInitError, setMapInitError] = useState(null);

  const fetchAddressForCoords = async (lat, lng, knownMeta = null) => {
    const requestId = ++reverseRequestRef.current;
    setIsLoadingAddress(true);
    setErrorMessage(null);
    setServiceInfo(null);

    if (!knownMeta?.formattedAddress) {
      setAddressDetails(null);
      onAddressChangeRef.current?.(null);
    }

    try {
      let resolved = knownMeta?.formattedAddress ? { ...knownMeta, lat, lng } : null;

      if (!resolved) {
        resolved = await reverseGeocodeCoordinates(lat, lng);
      }

      if (!resolved?.formattedAddress) {
        throw new Error('No readable address was found for this point.');
      }
      if (requestId !== reverseRequestRef.current) return;

      setAddressDetails(resolved);
      onAddressChangeRef.current?.(resolved);

      const serviceRes = await checkDeliveryServiceabilityApi(
        resolved.formattedAddress || resolved.name,
        lat,
        lng
      );
      if (requestId !== reverseRequestRef.current) return;
      setServiceInfo(serviceRes);
    } catch (err) {
      if (requestId !== reverseRequestRef.current) return;
      const fallbackMeta = {
        name: `Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        formattedAddress: `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        lat,
        lng
      };
      setAddressDetails(fallbackMeta);
      setServiceInfo(null);
      onAddressChangeRef.current?.(fallbackMeta);
      setErrorMessage(err.message || 'Could not load street details for this point.');
    } finally {
      if (requestId === reverseRequestRef.current) setIsLoadingAddress(false);
    }
  };

  // Initialize MapLibre GL JS with OpenStreetMap tiles
  useEffect(() => {
    if (!mapContainerRef.current) return undefined;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const startLat = hasTargetCoordinates ? Number(targetCoords.lat) : coordsRef.current.lat;
    const startLng = hasTargetCoordinates ? Number(targetCoords.lng) : coordsRef.current.lng;

    let map;
    let resizeObserver;
    let resizeTimer;

    try {
      map = new MapLibreMap({
        container: mapContainerRef.current,
        style: OSM_MAPLIBRE_STYLE,
        center: [startLng, startLat],
        zoom: 16,
        attributionControl: true
      });

      const marker = new Marker({
        element: createDeliveryMarkerElement('Deliver Here'),
        draggable: true,
        anchor: 'bottom'
      })
        .setLngLat([startLng, startLat])
        .addTo(map);

      markerRef.current = marker;
      mapInstanceRef.current = map;
      setMapInitError(null);

      marker.on('dragend', () => {
        const { lng, lat } = marker.getLngLat();
        setCoords({ lat, lng });
        fetchAddressForCoords(lat, lng);
      });

      map.on('click', (e) => {
        const { lng, lat } = e.lngLat;
        marker.setLngLat([lng, lat]);
        setCoords({ lat, lng });
        fetchAddressForCoords(lat, lng);
      });

      map.on('load', () => {
        map.resize();
      });

      resizeTimer = setTimeout(() => {
        map.resize();
      }, 250);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          map.resize();
        });
        resizeObserver.observe(mapContainerRef.current);
      }

      fetchAddressForCoords(startLat, startLng, targetCoords);
    } catch (err) {
      console.error('MapLibre initialization error:', err);
      setMapInitError(err.message || 'Could not initialize the OpenStreetMap MapLibre view.');
      fetchAddressForCoords(startLat, startLng, targetCoords);
    }

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sync when targetCoords changes from parent
  useEffect(() => {
    if (!hasTargetCoordinates) return;

    const newLat = Number(targetCoords.lat);
    const newLng = Number(targetCoords.lng);
    if (!Number.isFinite(newLat) || !Number.isFinite(newLng)) return;

    const sameCoords =
      Math.abs(coordsRef.current.lat - newLat) < 0.00005 &&
      Math.abs(coordsRef.current.lng - newLng) < 0.00005;

    if (sameCoords) {
      if (targetCoords.formattedAddress && addressDetails?.formattedAddress !== targetCoords.formattedAddress) {
        setAddressDetails(targetCoords);
      }
      return;
    }

    setCoords({ lat: newLat, lng: newLng });

    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({
        center: [newLng, newLat],
        zoom: 17,
        duration: 800
      });
      setTimeout(() => {
        mapInstanceRef.current?.resize();
      }, 100);
    }

    if (markerRef.current) {
      markerRef.current.setLngLat([newLng, newLat]);
    }

    fetchAddressForCoords(newLat, newLng, targetCoords);
  }, [targetCoords?.lat, targetCoords?.lng, targetCoords?.name, targetCoords?.formattedAddress]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn({ duration: 250 });
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut({ duration: 250 });
  };

  const handleLocateMe = async () => {
    setIsLocatingUser(true);
    setErrorMessage(null);

    try {
      const position = await detectCurrentCoordinates();
      const newLat = position.lat;
      const newLng = position.lng;

      setCoords({ lat: newLat, lng: newLng });

      if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo({
          center: [newLng, newLat],
          zoom: 17,
          duration: 900
        });
      }

      if (markerRef.current) {
        markerRef.current.setLngLat([newLng, newLat]);
      }

      await fetchAddressForCoords(newLat, newLng);
    } catch (err) {
      setErrorMessage(err.message || 'GPS location detection failed.');
    } finally {
      setIsLocatingUser(false);
    }
  };

  const handleConfirm = () => {
    const finalLocation = addressDetails || {
      name: `Point (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
      formattedAddress: `Coordinates: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`,
      lat: coords.lat,
      lng: coords.lng,
      serviceable: serviceInfo?.serviceable ?? true,
      estimatedDeliveryTime: serviceInfo?.estimatedDeliveryTime || '25-35 mins',
      deliveryFee: serviceInfo?.deliveryFee ?? 25
    };

    if (onConfirmLocation) {
      onConfirmLocation(finalLocation);
    }
  };

  return (
    <div className="flex flex-col h-full w-full justify-between gap-3">
      {/* Map Viewport Container */}
      <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-md flex-1 min-h-[300px] sm:min-h-[340px] md:min-h-[380px] bg-slate-100">
        {/* Top Floating Address Guide */}
        <div className="absolute top-3 left-3 right-3 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-lg border border-gray-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-brand-orange flex items-center justify-center shrink-0 shadow-xs">
              <MapPin className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-black tracking-wider text-brand-orange block">
                OpenStreetMap • MapLibre
              </span>
              <p className="text-xs sm:text-sm font-extrabold text-gray-900 truncate">
                {isLoadingAddress ? (
                  <span className="flex items-center gap-1.5 text-gray-500 font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-orange" />
                    Fetching precise street details...
                  </span>
                ) : (
                  addressDetails?.name || 'Selected Map Location'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocatingUser}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-orange text-xs font-bold transition active:scale-95 border border-blue-200 shrink-0 shadow-xs cursor-pointer"
            title="Use Current Location via GPS"
          >
            {isLocatingUser ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Locate Me</span>
          </button>
        </div>

        {/* MapLibre OpenStreetMap Canvas */}
        {mapInitError ? (
          <div className="w-full h-full min-h-[300px] sm:min-h-[340px] md:min-h-[380px] flex flex-col items-center justify-center p-6 text-center text-gray-600 bg-slate-100">
            <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
            <p className="text-xs font-bold text-gray-800">Map view unavailable in this browser</p>
            <p className="text-[11px] text-gray-500 mt-1 max-w-xs">{mapInitError}</p>
          </div>
        ) : (
          <div
            ref={mapContainerRef}
            className="w-full h-full min-h-[300px] sm:min-h-[340px] md:min-h-[380px] z-0"
          />
        )}

        {/* Custom Zoom Controls */}
        {!mapInitError && (
          <div className="absolute right-3 bottom-8 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 p-1">
            <button
              type="button"
              onClick={handleZoomIn}
              className="w-8 h-8 rounded-xl hover:bg-blue-50 text-gray-700 hover:text-brand-orange flex items-center justify-center transition active:scale-95 cursor-pointer"
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <div className="h-[1px] bg-gray-100 mx-1" />
            <button
              type="button"
              onClick={handleZoomOut}
              className="w-8 h-8 rounded-xl hover:bg-blue-50 text-gray-700 hover:text-brand-orange flex items-center justify-center transition active:scale-95 cursor-pointer"
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Floating Instruction Chip */}
        <div className="absolute left-3 bottom-3 z-20 bg-gray-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-3 py-1 rounded-full shadow pointer-events-none hidden sm:flex items-center gap-1.5">
          <Compass className="w-3 h-3 text-blue-400" />
          <span>Click map or drag the marker to pinpoint doorstep</span>
        </div>
      </div>

      {/* Error alert banner */}
      {errorMessage && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="flex-1">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-amber-700 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Bottom Confirmation Card */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-md">
        <div className="mb-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
              Selected Delivery Point
            </span>

            {serviceInfo && (
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                  serviceInfo.serviceable
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {serviceInfo.serviceable ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Doorstep Delivery Available</span>
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    <span>Outside Standard Zone</span>
                  </>
                )}
              </span>
            )}
          </div>

          <h4 className="text-xs sm:text-sm font-extrabold text-gray-900 line-clamp-1">
            {addressDetails?.name || 'Selected Location'}
          </h4>

          <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5 leading-relaxed">
            {addressDetails?.formattedAddress || `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`}
          </p>

          {serviceInfo && !serviceInfo.serviceable && (
            <p className="text-[11px] font-semibold text-red-600 mt-1.5 bg-red-50/70 p-2 rounded-xl border border-red-200">
              {serviceInfo.message}
            </p>
          )}

          {serviceInfo && serviceInfo.serviceable && (
            <div className="flex items-center gap-3 mt-2 text-[11px] font-bold text-gray-600">
              <span className="text-emerald-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {serviceInfo.deliveryFee === 0 ? 'FREE Delivery' : `₹${serviceInfo.deliveryFee} Delivery Fee`}
              </span>
              <span>•</span>
              <span>⚡ {serviceInfo.estimatedDeliveryTime || '20-25 mins'}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold transition active:scale-95 cursor-pointer"
            >
              Back
            </button>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoadingAddress || !addressDetails?.formattedAddress}
            className="flex-1 py-2.5 sm:py-3 px-4 rounded-xl bg-gradient-to-r from-[#0A2540] to-[#1E3A8A] hover:from-[#061830] hover:to-[#172554] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-blue-900/20 flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Confirm Delivery Point</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapLibreOsmPicker;
