import axios from 'axios';

/**
 * api — shared Axios instance for the Django backend.
 *
 * Base URL resolution follows the project's existing convention:
 *  - development: Vite proxies /api/* to http://localhost:8000,
 *  - production:  VITE_API_BASE_URL points at the deployed API.
 *
 * Cookies are intentionally NOT sent (withCredentials stays false): the public
 * enquiry POST must not be authenticated by any Django session cookie the
 * browser may hold (e.g. an admin login), which would trigger DRF's CSRF
 * enforcement on unsafe methods.
 */
const configuredBaseUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim();

const api = axios.create({
  // Prefer the dev proxy ('/api') when no explicit base URL is configured.
  baseURL: configuredBaseUrl || '/api',
  timeout: 15000,
  withCredentials: false,
});

export default api;
