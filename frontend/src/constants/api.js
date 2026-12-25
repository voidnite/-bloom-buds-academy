/**
 * api.js — central place for all API-related constants.
 *
 * VITE_API_BASE_URL is set in .env (copied from .env.example).
 * During development Vite proxies /api/* to localhost:8000,
 * so the base URL is typically just '/api' locally.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? '/api';

/** Endpoint paths — keep in sync with backend/config/urls.py */
export const ENDPOINTS = {
  // Accounts
  LOGIN:    '/accounts/login/',
  LOGOUT:   '/accounts/logout/',
  REGISTER: '/accounts/register/',
  ME:       '/accounts/me/',

  // Registrations (student enrolment)
  REGISTRATIONS: '/registrations/',

  // Tutors
  TUTORS: '/tutors/',

  // Testimonials
  TESTIMONIALS: '/testimonials/',

  // Resources
  RESOURCES: '/resources/',
};
