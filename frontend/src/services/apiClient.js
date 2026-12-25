/**
 * apiClient.js — pre-configured axios instance used by all service modules.
 *
 * Every outgoing request automatically:
 *   - targets the correct base URL (env-driven)
 *   - sends cookies so Django session auth works
 *   - includes the CSRF token required by Django's CsrfViewMiddleware
 *
 * Usage:
 *   import apiClient from '@/services/apiClient';
 *   const { data } = await apiClient.get('/tutors/');
 */

import axios from 'axios';
import { API_BASE_URL } from '@/constants/api';

/** Read the CSRF token that Django sets in the csrftoken cookie. */
function getCsrfToken() {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith('csrftoken='));
  return match ? match.split('=')[1] : '';
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,       // send session cookies cross-origin
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Attach CSRF token to every mutating request.
apiClient.interceptors.request.use((config) => {
  const method = config.method?.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    config.headers['X-CSRFToken'] = getCsrfToken();
  }
  return config;
});

// Global response error handler — extend this as auth flows are built.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 → user is not authenticated; components can handle redirects.
    // 403 → forbidden; likely a CSRF or permission issue.
    return Promise.reject(error);
  }
);

export default apiClient;
