/**
 * OXRO - single source of truth for the API base URL.
 *
 * Set VITE_API_BASE_URL at build time (frontend/.env.production).
 * The /api suffix is optional — it is normalised here so every consumer
 * gets a consistent value regardless of how the variable was written.
 *
 * VITE_API_URL is still read as a legacy alias so older .env files keep working.
 */

const configuredApiUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api';

const normalizedApiUrl = String(configuredApiUrl).replace(/\/+$/, '');

// Origin only — scheme://host:port with no path.
// Use when the caller appends its own "/api/..." segment.
export const API_ORIGIN = /\/api$/i.test(normalizedApiUrl)
  ? normalizedApiUrl.replace(/\/api$/i, '')
  : normalizedApiUrl;

// Origin + /api — always ends in /api, never double-suffixed.
// Use for paths like `${API_BASE_URL}/orders`.
export const API_BASE_URL = `${API_ORIGIN}/api`;

export default API_BASE_URL;
