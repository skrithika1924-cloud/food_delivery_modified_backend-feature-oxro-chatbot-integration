# Location Maps and Search Setup for Oxro Food Delivery

The location picker uses **Leaflet and OpenStreetMap** for its interactive map. Google Places and Geocoding are optional backend services; OpenStreetMap/Photon fallbacks are used when no Google key is configured.

The current map does not need a browser Google Maps key. Set `VITE_API_BASE_URL=http://localhost:5000/api` in `frontend/.env`. For deployment, use your backend's public URL ending in `/api`. Restart Vite after changing frontend environment variables. Browser geolocation requires `localhost` or HTTPS and the customer's permission.

---

## 1. Optional Google Cloud Setup

### Step 1: Create a Google Cloud Project
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown and select **New Project**.
3. Name your project (e.g., `oxro-food-delivery`) and link your billing account.

### Step 2: Enable APIs
Enable **Places API** and **Geocoding API** for optional Google-powered address search and geocoding. The app's Leaflet map uses OpenStreetMap tiles and does not need the Maps JavaScript API or a browser key.

---

## 2. API Keys & Security Restrictions

Only one optional server key is used. Restrict it to **Places API** and **Geocoding API** and, in production, to your backend server's IP. Set it in `backend/.env`:
```bash
GOOGLE_MAPS_SERVER_API_KEY=your_server_restricted_google_maps_key
```

The backend falls back to OpenStreetMap/Photon when this key is left as the placeholder. Set the frontend's API URL in `frontend/.env`:
```bash
VITE_API_BASE_URL=http://localhost:5000/api
```
For production, use the deployed backend URL ending in `/api`. Restart Vite after changing this value. Browser geolocation requires `localhost` or HTTPS and the customer's permission.

---

## 3. Architecture & Features

### 1. Zomato & Swiggy-Style Two-Section Location Panel (`LocationModal.jsx`)
- **Left Section (Search, Saved & Recent Addresses):**
  - **Search Delivery Location:** Google Places when configured, otherwise OpenStreetMap/Photon suggestions.
  - **Use Current Location (GPS):** Accurate coordinates via browser Geolocation API, permission handling, error states (denied, timeout, unavailable).
  - **Saved Addresses:** Home, Work, and Other tags with 1-tap selection that instantly centers the map pin.
  - **Recent Locations:** Displays recently selected locations stored locally.
  - **+ Add New Address:** Inline form to add House/Flat, Street, Area, Landmark, City, State, and 6-digit PIN code.
- **Right Section (Interactive Leaflet Map):**
  - **Interactive OpenStreetMap:** Displayed with Leaflet; does not require a Google browser key.
  - **Draggable Doorstep Marker:** Real-time reverse geocoding on dragend or map click.
  - **Auto-Centering:** Centered automatically when search prediction, saved address, or recent location is picked.
  - **Address Card:** Shows doorstep address, area, city, and PIN code.
  - **Confirm Location Button:** Validates selection, persists location, updates navbar, and triggers restaurant discovery.
- **Mobile Experience:** Seamlessly stacks or toggles between Search and Map views without layout overflow.

### 2. Location-Based Restaurant Discovery (`restaurantsRoutes.js`)
- **Serviceability Calculation:** Uses Haversine distance formula between user's delivery coordinates and restaurant coordinates.
- **Delivery Zone Matching:** Validates against restaurant `deliveryRadiusKm` and `serviceableZones` (e.g. Bengaluru hubs, Salem Tamil Nadu hubs).
- **Dynamic Delivery Estimates:**
  - Real distance in kilometers (e.g. `1.8 km`).
  - Dynamic delivery time (e.g. `20-25 mins`).
  - Distance-based delivery fee (Free within 2 km, ₹25+ beyond).
- **Empty State:** Renders *"No restaurants available in this area"* when user chooses an unserviceable location, with a button to change delivery address.

### 3. Backend Express APIs
- `GET /api/location/places` — Google Places autocomplete suggestions.
- `GET /api/location/reverse-geocode` — Reverse geocoding from coordinates to structured address.
- `GET /api/location/geocode` — Forward geocoding from address string to coordinates.
- `POST /api/location/check-service` — Zone serviceability and delivery fee calculation.
- `GET /api/addresses` — List saved delivery addresses.
- `POST /api/addresses` — Create a new saved address.
- `PUT /api/addresses/:id` — Update an existing address.
- `DELETE /api/addresses/:id` — Delete a saved address.
- `PUT /api/addresses/:id/default` — Set an address as default.
- `GET /api/restaurants?lat=...&lng=...&location=...` — Location-filtered restaurant discovery with distance & fees.

---

## 4. Running & Testing

### Running the Backend Server
```bash
cd backend
npm install
node server.js
```
API running on: `http://localhost:5000`

### Running Backend Automated Tests
```bash
cd backend
node test/location_addresses.test.js
```
*Executes all 15 automated integration tests verifying geocoding, reverse geocoding, places autocomplete, address CRUD, and restaurant discovery.*

### Running the Frontend
```bash
cd frontend
npm install
npm run dev
```
Website running on: `http://localhost:5173`

### Verification Checklist
- [x] Navbar displays "Delivering to" with the selected address and location pin.
- [x] Clicking location section opens the Zomato/Swiggy two-section panel.
- [x] Google Map displays with draggable marker and zoom controls.
- [x] Moving marker or clicking map reverse-geocodes the exact doorstep address.
- [x] Address search returns Google Places suggestions when configured, otherwise OpenStreetMap/Photon results.
- [x] "Use Current Location" requests GPS permission and centers the map.
- [x] Selecting a suggestion or saved address centers the Google Map immediately.
- [x] Saved addresses support Home, Work, Other, with complete flat, street, and PIN code.
- [x] Clicking "Confirm Location" updates the navbar and persists across refreshes.
- [x] Confirmed location re-fetches restaurants and recalculates distance, delivery time, and fees.
- [x] Unserved delivery areas display "No restaurants available in this area" with a change address button.
