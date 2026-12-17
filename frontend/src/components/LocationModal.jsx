import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  X,
  Crosshair,
  Check,
  Navigation,
  Bookmark,
  Sparkles,
  AlertCircle,
  Loader2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Plus,
  Home,
  Briefcase,
  Building,
  RotateCcw,
  Edit2,
  Trash2,
  CheckCircle2,
  Compass
} from 'lucide-react';
import {
  POPULAR_ZONES,
  detectCurrentCoordinates,
  reverseGeocodeCoordinates,
  geocodeAddressApi,
  locateCustomTypedAddress,
  searchDeliveryAddress,
  getDetailsFromPlace,
  fetchSavedAddressesApi,
  getRecentLocations,
  saveRecentLocation,
  saveAddressApi,
  updateAddressApi,
  deleteAddressApi,
  setDefaultAddressApi,
  checkDeliveryServiceabilityApi
} from '../utils/locationService';
import MapLibreOsmPicker from './MapLibreOsmPicker';

export const LocationModal = ({
  isOpen,
  onClose,
  selectedLocation,
  selectedLocationDetails,
  user,
  onSelectLocation
}) => {
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [isLocatingTyped, setIsLocatingTyped] = useState(false);
  const searchTimeoutRef = useRef(null);

  // GPS Geolocation state
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [gpsErrorMsg, setGpsErrorMsg] = useState(null);

  // Active Map Coordinates & Address state
  const [activeCoords, setActiveCoords] = useState({ lat: 12.9784, lng: 77.6408 });
  const [currentAddressMeta, setCurrentAddressMeta] = useState(null);
  const [selectedAddressBanner, setSelectedAddressBanner] = useState(null);

  // Saved addresses & Recent locations state
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [isLoadingSavedAddresses, setIsLoadingSavedAddresses] = useState(false);
  const [savedAddressesError, setSavedAddressesError] = useState(null);
  const [recentLocations, setRecentLocations] = useState(() => getRecentLocations());

  // "Add New Address" inline drawer/form state
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [newAddrForm, setNewAddrForm] = useState({
    label: 'Home',
    recipientName: user?.name || '',
    phoneNumber: '',
    flat: '',
    street: '',
    area: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    isDefault: false
  });
  const [formError, setFormError] = useState(null);

  // Mobile active view switch ('list' | 'map')
  const [mobileView, setMobileView] = useState('list');

  // Prevent background scroll and support ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      setRecentLocations(getRecentLocations());
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (!user) {
      setSavedAddresses([]);
      setSavedAddressesError('Sign in to save and manage delivery addresses.');
      return undefined;
    }

    let active = true;
    setIsLoadingSavedAddresses(true);
    setSavedAddressesError(null);
    fetchSavedAddressesApi()
      .then((addresses) => {
        if (active) setSavedAddresses(addresses);
      })
      .catch((error) => {
        if (active) setSavedAddressesError(error.message || 'Could not load saved addresses.');
      })
      .finally(() => {
        if (active) setIsLoadingSavedAddresses(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, user?.id]);

  useEffect(() => {
    if (!isOpen || !selectedLocationDetails) return;

    const lat = Number(selectedLocationDetails.lat);
    const lng = Number(selectedLocationDetails.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    setActiveCoords({ lat, lng });
    setCurrentAddressMeta(selectedLocationDetails);
    setSelectedAddressBanner(
      selectedLocationDetails.formattedAddress || selectedLocationDetails.name
    );
  }, [isOpen, selectedLocationDetails]);

  useEffect(() => {
    if (user?.name && !newAddrForm.recipientName) {
      setNewAddrForm((prev) => ({ ...prev, recipientName: user.name }));
    }
  }, [user?.name, newAddrForm.recipientName]);

  // Debounced search via backend endpoint /api/location/places?input=...
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!searchTerm || searchTerm.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
      setSearchError(null);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchDeliveryAddress(searchTerm);
        setSearchResults(results);
        setHasSearched(true);
      } catch (err) {
        console.warn('Address search error:', err);
        setSearchError(err.message || 'Could not fetch suggestions. Please check your connection.');
        setSearchResults([]);
        setHasSearched(true);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchTerm]);

  if (!isOpen) return null;

  // 1. Detect Current GPS Location handler
  const handleUseCurrentLocation = async () => {
    setGpsStatus('loading');
    setGpsErrorMsg(null);

    try {
      const coords = await detectCurrentCoordinates();
      const newLat = coords.lat;
      const newLng = coords.lng;

      setCurrentAddressMeta(null);
      setSelectedAddressBanner(null);
      setActiveCoords({ lat: newLat, lng: newLng });

      const locationDetails = await reverseGeocodeCoordinates(newLat, newLng);
      setCurrentAddressMeta(locationDetails);
      setSelectedAddressBanner(locationDetails.formattedAddress || locationDetails.name);
      setGpsStatus('success');

      // Populate new address form fields if form is open
      if (isAddingAddress) {
        setNewAddrForm((prev) => ({
          ...prev,
          area: locationDetails.area || prev.area,
          city: locationDetails.city || prev.city,
          state: locationDetails.state || prev.state,
          pincode: locationDetails.pincode || prev.pincode
        }));
      }

      // Switch mobile view to map so user can see their pinpointed location
      setMobileView('map');
    } catch (err) {
      setGpsStatus('error');
      setGpsErrorMsg(
        err.message ||
          'Could not detect your current location. Please allow browser location access or search manually.'
      );
    }
  };

  // 2. Select Search Result: move map to selected coordinates and update marker (without closing modal)
  const handleSelectSearchResult = async (result) => {
    let resolvedResult = result;
    const hasCoordinates =
      result.lat !== undefined &&
      result.lng !== undefined &&
      Number.isFinite(Number(result.lat)) &&
      Number.isFinite(Number(result.lng));

    if (!hasCoordinates) {
      try {
        const details = await getDetailsFromPlace(result);
        if (
          !details ||
          !Number.isFinite(Number(details.lat)) ||
          !Number.isFinite(Number(details.lng))
        ) {
          setSearchError('Could not pinpoint that address on the map. Try another suggestion.');
          return;
        }
        resolvedResult = { ...result, ...details };
      } catch (error) {
        console.warn('Could not resolve address search result:', error);
        setSearchError('Could not pinpoint that address on the map. Try another suggestion.');
        return;
      }
    }

    const validLat = Number(resolvedResult.lat);
    const validLng = Number(resolvedResult.lng);

    const meta = {
      ...resolvedResult,
      name: resolvedResult.name || resolvedResult.formattedAddress?.split(',')[0] || 'Selected Location',
      formattedAddress: resolvedResult.formattedAddress || resolvedResult.name,
      lat: validLat,
      lng: validLng
    };

    applyLocatedMetaToMap(meta);
    setSearchTerm('');
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  function applyLocatedMetaToMap(meta, { prefillForm = true, recordRecent = true } = {}) {
    setActiveCoords({ lat: Number(meta.lat), lng: Number(meta.lng) });
    setCurrentAddressMeta(meta);
    setSelectedAddressBanner(meta.formattedAddress || meta.name);
    if (recordRecent) {
      const updatedRecent = saveRecentLocation(meta);
      if (Array.isArray(updatedRecent)) setRecentLocations(updatedRecent);
    }
    if (prefillForm) {
      setNewAddrForm((prev) => ({
        ...prev,
        street: meta.street || prev.street,
        area: meta.area || meta.name || prev.area,
        city: meta.city || prev.city,
        state: meta.state || prev.state,
        pincode: meta.pincode || prev.pincode,
        landmark: meta.landmark || prev.landmark
      }));
    }
    setMobileView('map');
  }

  // Locate a custom typed address directly from the search bar and optionally open Save form
  const handleLocateTypedSearch = async ({ openSaveForm = false } = {}) => {
    const clean = searchTerm.trim();
    if (clean.length < 3) return;

    setIsLocatingTyped(true);
    setSearchError(null);
    try {
      const located = await locateCustomTypedAddress(clean);
      if (!located) {
        setSearchError(
          'Could not pinpoint that typed address. Include an area, city, or 6-digit PIN code.'
        );
        return;
      }

      applyLocatedMetaToMap(located);
      setSearchResults([]);
      setHasSearched(false);

      if (openSaveForm && user) {
        setEditingAddressId(null);
        setFormError(null);
        setIsAddingAddress(true);
      }
    } catch (err) {
      setSearchError(err.message || 'Could not locate that typed address.');
    } finally {
      setIsLocatingTyped(false);
    }
  };

  // Locate the typed fields in "+ Add New Delivery Address" on the map before saving
  const handleLocateFormAddress = async () => {
    const parts = [newAddrForm.street, newAddrForm.area, newAddrForm.city, newAddrForm.state, newAddrForm.pincode]
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) {
      setFormError('Enter your street, area, city, or PIN code to locate on the map.');
      return null;
    }

    setIsLocatingTyped(true);
    setFormError(null);
    try {
      const located = await locateCustomTypedAddress(parts.join(', '), { enrichMissing: false });
      if (!located) {
        setFormError('Could not auto-locate that exact street; you can drag the map pin manually.');
        return null;
      }
      const formFull = [newAddrForm.flat, ...parts].filter(Boolean).join(', ');
      applyLocatedMetaToMap(
        {
          ...located,
          name: newAddrForm.area.trim() || located.name,
          formattedAddress: formFull || located.formattedAddress
        },
        { prefillForm: false, recordRecent: false }
      );
      return located;
    } finally {
      setIsLocatingTyped(false);
    }
  };

  // 3. Select Saved Address: move map to address point
  const handleSelectSavedAddress = (addr) => {
    const lat = parseFloat(addr.lat ?? addr.latitude);
    const lng = parseFloat(addr.lng ?? addr.longitude);
    const validLat = isNaN(lat) ? 12.9784 : lat;
    const validLng = isNaN(lng) ? 77.6408 : lng;
    const fullAddress = addr.fullAddress || `${addr.flat || ''}, ${addr.street ? `${addr.street}, ` : ''}${addr.area || ''}, ${addr.city} - ${addr.pincode}`;

    const meta = {
      name: `${addr.label}: ${addr.area || addr.city}`,
      formattedAddress: fullAddress,
      area: addr.area,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      lat: validLat,
      lng: validLng
    };

    setActiveCoords({ lat: validLat, lng: validLng });
    setCurrentAddressMeta(meta);
    setSelectedAddressBanner(meta.formattedAddress);
    setMobileView('map');
  };

  // 4. Select Recent Location: move map to recent point
  const handleSelectRecent = (recent) => {
    const lat = parseFloat(recent.lat);
    const lng = parseFloat(recent.lng);
    const validLat = isNaN(lat) ? 12.9784 : lat;
    const validLng = isNaN(lng) ? 77.6408 : lng;

    const meta = {
      ...recent,
      lat: validLat,
      lng: validLng
    };

    setActiveCoords({ lat: validLat, lng: validLng });
    setCurrentAddressMeta(meta);
    setSelectedAddressBanner(meta.formattedAddress || meta.name);
    setMobileView('map');
  };

  // 5. Select Popular Hub: move map
  const handleSelectPopularHub = (zone) => {
    const meta = {
      ...zone,
      name: zone.name,
      formattedAddress: `${zone.area}, ${zone.name}, PIN: ${zone.pincode}`,
      lat: zone.lat,
      lng: zone.lng
    };

    setActiveCoords({ lat: zone.lat, lng: zone.lng });
    setCurrentAddressMeta(meta);
    setSelectedAddressBanner(meta.formattedAddress);
    setMobileView('map');
  };

  // 6. Confirm Location: persists to state, recent storage, and calls onSelectLocation
  const handleConfirmLocation = (details) => {
    const locMeta = details || currentAddressMeta || {
      name: 'Selected Pin Location',
      formattedAddress: `${activeCoords.lat.toFixed(5)}, ${activeCoords.lng.toFixed(5)}`,
      lat: activeCoords.lat,
      lng: activeCoords.lng
    };

    // Save into recent locations
    saveRecentLocation(locMeta);
    setRecentLocations(getRecentLocations());

    onSelectLocation(locMeta.name, locMeta);
    onClose();
  };

  // 7. Save New Address form submission
  const handleSaveNewAddressSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!newAddrForm.flat.trim()) {
      setFormError('House / Flat number is required');
      return;
    }
    if (!newAddrForm.area.trim()) {
      setFormError('Area / Locality is required');
      return;
    }
    if (!newAddrForm.pincode.trim() || !/^\d{6}$/.test(newAddrForm.pincode.trim())) {
      setFormError('A valid 6-digit PIN code is required');
      return;
    }
    if (!newAddrForm.recipientName.trim()) {
      setFormError('Full name is required');
      return;
    }
    if (!newAddrForm.phoneNumber.trim()) {
      setFormError('Phone number is required');
      return;
    }
    if (!newAddrForm.city.trim() || !newAddrForm.state.trim()) {
      setFormError('City and state are required');
      return;
    }

    let resolvedLat = activeCoords.lat;
    let resolvedLng = activeCoords.lng;

    const lookupQuery = [
      newAddrForm.street.trim(),
      newAddrForm.area.trim(),
      newAddrForm.city.trim(),
      newAddrForm.state.trim(),
      newAddrForm.pincode.trim()
    ]
      .filter(Boolean)
      .join(', ');

    setIsSavingAddress(true);
    try {
      const located = await locateCustomTypedAddress(lookupQuery, { enrichMissing: false });
      if (located && Number.isFinite(located.lat) && Number.isFinite(located.lng)) {
        resolvedLat = located.lat;
        resolvedLng = located.lng;
      }

      const newAddressItem = {
        label: newAddrForm.label,
        recipientName: newAddrForm.recipientName.trim(),
        phoneNumber: newAddrForm.phoneNumber.trim(),
        flat: newAddrForm.flat.trim(),
        street: newAddrForm.street.trim(),
        area: newAddrForm.area.trim(),
        landmark: newAddrForm.landmark.trim(),
        city: newAddrForm.city.trim(),
        state: newAddrForm.state.trim(),
        pincode: newAddrForm.pincode.trim(),
        fullAddress: [newAddrForm.flat, newAddrForm.street, newAddrForm.area, newAddrForm.city, newAddrForm.state, newAddrForm.pincode]
          .map((part) => part.trim())
          .filter(Boolean)
          .join(', '),
        lat: resolvedLat,
        lng: resolvedLng,
        isDefault: newAddrForm.isDefault
      };

      const updated = editingAddressId
        ? await updateAddressApi(editingAddressId, newAddressItem)
        : await saveAddressApi(newAddressItem);
      setSavedAddresses(updated);
      setSavedAddressesError(null);
      setIsAddingAddress(false);
      setEditingAddressId(null);

      const savedAddress = updated.find((address) =>
        address.fullAddress === newAddressItem.fullAddress && address.recipientName === newAddressItem.recipientName
      );
      if (savedAddress) {
        handleSelectSavedAddress(savedAddress);
        const updatedRecent = saveRecentLocation({
          name: `${savedAddress.label}: ${savedAddress.area || savedAddress.city}`,
          formattedAddress: savedAddress.fullAddress,
          area: savedAddress.area,
          city: savedAddress.city,
          state: savedAddress.state,
          pincode: savedAddress.pincode,
          lat: savedAddress.lat,
          lng: savedAddress.lng
        });
        if (Array.isArray(updatedRecent)) setRecentLocations(updatedRecent);
      }
    } catch (error) {
      setFormError(error.message || 'Could not save this address.');
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleEditAddress = (event, address) => {
    event.stopPropagation();
    setEditingAddressId(address.id);
    setNewAddrForm({
      label: address.label || 'Home',
      recipientName: address.recipientName || '',
      phoneNumber: address.phoneNumber || '',
      flat: address.flat || '',
      street: address.street || '',
      area: address.area || '',
      landmark: address.landmark || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
      isDefault: Boolean(address.isDefault)
    });
    setActiveCoords({ lat: address.lat, lng: address.lng });
    setIsAddingAddress(true);
    setFormError(null);
  };

  const handleDeleteAddress = async (event, address) => {
    event.stopPropagation();
    setSavedAddressesError(null);
    try {
      setSavedAddresses(await deleteAddressApi(address.id));
    } catch (error) {
      setSavedAddressesError(error.message || 'Could not delete this address.');
    }
  };

  const handleSetDefaultAddress = async (event, address) => {
    event.stopPropagation();
    setSavedAddressesError(null);
    try {
      setSavedAddresses(await setDefaultAddressApi(address.id));
    } catch (error) {
      setSavedAddressesError(error.message || 'Could not set the default address.');
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Delivery Location Selection"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl relative border border-gray-100 flex flex-col my-auto overflow-hidden max-h-[94vh] sm:max-h-[90vh]"
      >
        {/* Top Header Bar */}
        <div className="p-3.5 sm:p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50/90 via-white to-amber-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-orange to-blue-800 text-white flex items-center justify-center shadow-md shadow-blue-900/20 shrink-0">
              <MapPin className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-brand-orange block">
                Delivering to
              </span>
              <h3 className="font-extrabold text-sm sm:text-base text-gray-900 font-display leading-tight truncate max-w-[210px] sm:max-w-md">
                {currentAddressMeta?.name || selectedLocation || 'Select Delivery Address'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile View Toggle Buttons */}
            <div className="flex sm:hidden bg-gray-100 rounded-xl p-0.5 border border-gray-200">
              <button
                onClick={() => setMobileView('list')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  mobileView === 'list'
                    ? 'bg-brand-orange text-white shadow-xs'
                    : 'text-gray-600'
                }`}
              >
                Search
              </button>
              <button
                onClick={() => setMobileView('map')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  mobileView === 'map'
                    ? 'bg-brand-orange text-white shadow-xs'
                    : 'text-gray-600'
                }`}
              >
                Map
              </button>
            </div>

            {/* Close Modal Button */}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 w-8 h-8 rounded-full bg-white hover:bg-gray-100 border border-gray-200 flex items-center justify-center transition active:scale-95 shadow-xs cursor-pointer"
              aria-label="Close location modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2-SECTION MAIN BODY */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row min-h-0 sm:min-h-[440px] md:min-h-[490px]">
          
          {/* ========================================================
              LEFT SECTION: SEARCH AND SAVED ADDRESSES (5 / 12 COLS)
              ======================================================== */}
          <div
            className={`w-full md:w-5/12 border-b md:border-b-0 md:border-r border-gray-100 p-4 sm:p-5 flex flex-col justify-between overflow-y-auto max-h-[72vh] md:max-h-none ${
              mobileView === 'map' ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="space-y-4">
              
              {/* 1. Address Search Bar */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                  Search Location
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-brand-orange absolute left-3.5 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search street, apartment, landmark, or PIN code"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchTerm.trim().length >= 3) {
                        e.preventDefault();
                        handleLocateTypedSearch();
                      }
                    }}
                    className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-2xl border border-gray-200 text-xs sm:text-sm bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange font-medium transition shadow-inner"
                    autoFocus
                  />
                  {isSearching || isLocatingTyped ? (
                    <Loader2 className="w-4 h-4 text-brand-orange animate-spin absolute right-3.5 top-1/2 transform -translate-y-1/2" />
                  ) : searchTerm ? (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSearchResults([]);
                        setHasSearched(false);
                        setSearchError(null);
                      }}
                      className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>
                {searchTerm.trim().length >= 3 && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleLocateTypedSearch({ openSaveForm: false })}
                      disabled={isLocatingTyped}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-orange text-[11px] font-bold border border-blue-200 flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{isLocatingTyped ? 'Locating...' : 'Locate Typed Address on Map'}</span>
                    </button>
                    {user && (
                      <button
                        type="button"
                        onClick={() => handleLocateTypedSearch({ openSaveForm: true })}
                        disabled={isLocatingTyped}
                        className="py-1.5 px-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white text-[11px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-60"
                      >
                        <Bookmark className="w-3 h-3" />
                        <span>Locate &amp; Save</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Selected Address Banner below search field */}
              {selectedAddressBanner && (
                <div className="p-2.5 rounded-xl bg-blue-50/80 border border-blue-200/80 flex items-start gap-2 text-left animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-brand-orange block">
                      Target Address
                    </span>
                    <p className="text-xs font-bold text-gray-900 truncate">
                      {selectedAddressBanner}
                    </p>
                  </div>
                </div>
              )}

              {/* Autocomplete Predictions Dropdown */}
              {searchResults.length > 0 && (
                <div className="space-y-1 p-1 bg-white rounded-2xl border border-blue-200 shadow-xl max-h-60 overflow-y-auto no-scrollbar animate-in fade-in divide-y divide-gray-100">
                  <div className="flex items-center justify-between px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-brand-orange">
                    <span>Google Maps Address Suggestions ({searchResults.length})</span>
                    <span className="text-[9px] text-gray-400 font-semibold">Places API</span>
                  </div>
                  {searchResults.map((item, idx) => (
                    <div
                      key={item.id || item.placeId || idx}
                      onClick={() => handleSelectSearchResult(item)}
                      className="p-3 rounded-xl hover:bg-blue-50/80 cursor-pointer transition flex items-start gap-3 text-left group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-100/80 text-brand-orange flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-brand-orange group-hover:text-white transition-colors">
                        <MapPin className="w-4 h-4 stroke-[2.2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-extrabold text-xs text-gray-900 group-hover:text-brand-orange transition-colors truncate">
                          {item.mainText || item.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                          {item.secondaryText || item.formattedAddress}
                        </p>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-1 rounded-lg bg-blue-100 text-brand-orange shrink-0 group-hover:bg-brand-orange group-hover:text-white transition self-center">
                        Pin on Map →
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty Search Results State */}
              {hasSearched && !isSearching && !searchError && searchResults.length === 0 && (
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-center animate-in fade-in">
                  <p className="text-xs font-bold text-gray-700">No matching places found</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Try entering a nearby street, building, landmark, area, or PIN code.
                  </p>
                </div>
              )}

              {/* Search Error State */}
              {searchError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{searchError}</span>
                </div>
              )}

              {/* 2. "Use Current Location" (Browser GPS) */}
              <button
                onClick={handleUseCurrentLocation}
                disabled={gpsStatus === 'loading'}
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-blue-50 to-amber-50 hover:from-blue-100 hover:to-amber-100 text-brand-orange transition border border-blue-200 shadow-xs group active:scale-[0.99] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    {gpsStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Crosshair className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-extrabold text-gray-900 block truncate">
                      {gpsStatus === 'loading' ? 'Detecting device GPS...' : 'Use Current Location'}
                    </span>
                    <span className="text-[10px] text-gray-500 block truncate">
                      Using GPS for accurate doorstep delivery
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold shrink-0 ml-2">
                  <span className="text-[11px] hidden sm:inline">Locate</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* GPS Error Message */}
              {gpsStatus === 'error' && gpsErrorMsg && (
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold">Location Permission Denied or Unavailable</p>
                    <p className="text-[11px] text-red-600 mt-0.5 leading-relaxed">{gpsErrorMsg}</p>
                  </div>
                  <button
                    onClick={() => setGpsStatus('idle')}
                    className="text-red-400 hover:text-red-700 text-xs font-bold cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Popular Delivery Hubs / Quick Select */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                  Popular Delivery Zones
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_ZONES.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleSelectPopularHub(zone)}
                      className="px-2.5 py-1 rounded-xl text-xs font-bold bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-brand-orange border border-transparent hover:border-blue-200 transition active:scale-95 text-left cursor-pointer"
                    >
                      {zone.name.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Inline "Add New Address" Form (Expandable) */}
              {isAddingAddress && user ? (
                <form
                  onSubmit={handleSaveNewAddressSubmit}
                  className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-3 animate-in fade-in"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-gray-200">
                    <span className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                      <Bookmark className="w-3.5 h-3.5 text-brand-orange" />
                      Save Address Details
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  {formError && (
                    <p className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                      {formError}
                    </p>
                  )}

                  {/* Label Tabs: Home, Work, Other */}
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">
                      Save As
                    </label>
                    <div className="flex gap-1.5">
                      {['Home', 'Work', 'Other'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setNewAddrForm({ ...newAddrForm, label: tag })}
                          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 border cursor-pointer ${
                            newAddrForm.label === tag
                              ? 'bg-brand-orange text-white border-brand-orange shadow-xs'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          {tag === 'Home' && <Home className="w-3 h-3" />}
                          {tag === 'Work' && <Briefcase className="w-3 h-3" />}
                          {tag === 'Other' && <Building className="w-3 h-3" />}
                          <span>{tag}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Full name *"
                      value={newAddrForm.recipientName}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, recipientName: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      autoComplete="name"
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Phone number *"
                      value={newAddrForm.phoneNumber}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, phoneNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      autoComplete="tel"
                      required
                    />
                  </div>

                  {/* Flat / House Number */}
                  <div>
                    <input
                      type="text"
                      placeholder="House / Flat / Floor No. *"
                      value={newAddrForm.flat}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, flat: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      required
                    />
                  </div>

                  {/* Street & Area */}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Street / Road"
                      value={newAddrForm.street}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, street: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                    />
                    <input
                      type="text"
                      placeholder="Area / Locality *"
                      value={newAddrForm.area}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, area: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      required
                    />
                  </div>

                  {/* Landmark & PIN Code */}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Landmark (Optional)"
                      value={newAddrForm.landmark}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, landmark: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                    />
                    <input
                      type="text"
                      placeholder="PIN Code (6-digits) *"
                      maxLength={6}
                      value={newAddrForm.pincode}
                      onChange={(e) =>
                        setNewAddrForm({ ...newAddrForm, pincode: e.target.value.replace(/\D/g, '') })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      required
                    />
                  </div>

                  {/* City & State */}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      value={newAddrForm.city}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, city: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      required
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={newAddrForm.state}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, state: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                      required
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                    <input
                      type="checkbox"
                      checked={newAddrForm.isDefault}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, isDefault: e.target.checked })}
                      className="h-4 w-4 accent-blue-600"
                    />
                    Set as my default address
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleLocateFormAddress}
                      disabled={isLocatingTyped || isSavingAddress}
                      className="flex-1 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-orange border border-blue-200 font-bold text-xs transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isLocatingTyped ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
                      <span>{isLocatingTyped ? 'Locating...' : 'Locate on Map'}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingAddress || isLocatingTyped}
                      className="flex-1 py-2.5 rounded-xl bg-brand-orange hover:bg-blue-950 text-white font-bold text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isSavingAddress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      {isSavingAddress ? 'Locating & Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
                    </button>
                  </div>
                </form>
              ) : user ? (
                /* Add New Address Trigger Button */
                <button
                  onClick={() => {
                    setIsAddingAddress(true);
                    setEditingAddressId(null);
                    setFormError(null);
                    if (currentAddressMeta) {
                      setNewAddrForm((prev) => ({
                        ...prev,
                        area: currentAddressMeta.area || prev.area,
                        city: currentAddressMeta.city || prev.city,
                        state: currentAddressMeta.state || prev.state,
                        pincode: currentAddressMeta.pincode || prev.pincode
                      }));
                    }
                  }}
                  className="w-full flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-dashed border-blue-300 hover:border-brand-orange bg-blue-50/50 hover:bg-blue-100/60 text-brand-orange text-xs font-bold transition active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add New Delivery Address</span>
                </button>
              ) : (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                  Sign in to save and manage delivery addresses.
                </p>
              )}

              {/* 4. Saved Addresses List (Home & Work) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Saved Addresses ({savedAddresses.length})
                  </span>
                </div>

                {savedAddressesError && (
                  <p className="rounded-lg bg-red-50 px-2.5 py-2 text-[11px] text-red-700">{savedAddressesError}</p>
                )}
                <div className="space-y-1.5 max-h-44 overflow-y-auto no-scrollbar">
                  {isLoadingSavedAddresses ? (
                    <p className="flex items-center gap-2 py-2 text-xs text-gray-500">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-orange" /> Loading saved addresses...
                    </p>
                  ) : savedAddresses.length === 0 ? (
                    user && <p className="py-2 text-xs text-gray-500">No saved delivery addresses yet.</p>
                  ) : savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className="p-2.5 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer transition flex items-start gap-2.5 text-left group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-100 text-brand-orange flex items-center justify-center shrink-0 mt-0.5">
                        {addr.label === 'Work' ? (
                          <Briefcase className="w-3.5 h-3.5" />
                        ) : addr.label === 'Home' ? (
                          <Home className="w-3.5 h-3.5" />
                        ) : (
                          <Building className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-xs text-gray-900">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">Default</span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">
                          {addr.fullAddress || [addr.flat, addr.street, addr.area, addr.city, addr.pincode].filter(Boolean).join(', ')}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          {!addr.isDefault && (
                            <button type="button" onClick={(event) => handleSetDefaultAddress(event, addr)} className="text-[10px] font-bold text-brand-orange hover:underline">
                              Make default
                            </button>
                          )}
                          <button type="button" onClick={(event) => handleEditAddress(event, addr)} className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-600 hover:text-brand-orange" aria-label={`Edit ${addr.label} address`}>
                            <Edit2 className="h-3 w-3" /> Edit
                          </button>
                          <button type="button" onClick={(event) => handleDeleteAddress(event, addr)} className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-600 hover:text-red-600" aria-label={`Delete ${addr.label} address`}>
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Recent Locations */}
              {recentLocations.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Recent Delivery Points
                  </span>

                  <div className="space-y-1 max-h-32 overflow-y-auto no-scrollbar">
                    {recentLocations.map((rec) => (
                      <div
                        key={rec.id}
                        onClick={() => handleSelectRecent(rec)}
                        className="px-2.5 py-2 rounded-xl hover:bg-gray-100/80 cursor-pointer transition flex items-center justify-between text-left group"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-orange shrink-0" />
                          <span className="text-xs font-semibold text-gray-700 truncate">
                            {rec.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-brand-orange shrink-0">
                          Pin
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Switch to Map button on mobile */}
            <div className="mt-3 pt-3 border-t border-gray-100 sm:hidden">
              <button
                onClick={() => setMobileView('map')}
                className="w-full py-2.5 rounded-xl bg-blue-100 text-brand-orange text-xs font-bold text-center block cursor-pointer"
              >
                View Selected Location on Map →
              </button>
            </div>
          </div>

          {/* ========================================================
              RIGHT SECTION: OPENSTREETMAP + MAPLIBRE PINPOINT (7 / 12 COLS)
              ======================================================== */}
          <div
            className={`w-full md:w-7/12 p-3 sm:p-5 flex flex-col justify-between bg-gray-50/50 ${
              mobileView === 'list' ? 'hidden md:flex' : 'flex'
            }`}
          >
            {/* Interactive OpenStreetMap + MapLibre Map with Draggable Marker */}
            <div className="flex-1 min-h-[360px] md:min-h-[440px] flex flex-col">
              <MapLibreOsmPicker
                initialLat={activeCoords.lat}
                initialLng={activeCoords.lng}
                targetCoords={{
                  lat: activeCoords.lat,
                  lng: activeCoords.lng,
                  name: currentAddressMeta?.name,
                  formattedAddress: currentAddressMeta?.formattedAddress
                }}
                onAddressChange={(meta) => setCurrentAddressMeta(meta)}
                onConfirmLocation={handleConfirmLocation}
                onCancel={mobileView === 'map' ? () => setMobileView('list') : null}
              />
            </div>
          </div>

        </div>

        {/* Modal Bottom Protection Banner */}
        <div className="p-2.5 sm:p-3 bg-white border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 px-4">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>OpenStreetMap &amp; MapLibre GL powered doorstep pinpoint accuracy</span>
          </div>
          <span className="text-[10px] text-gray-400 hidden sm:inline">
            Press ESC to close
          </span>
        </div>

      </div>
    </div>
  );
};

export default LocationModal;
