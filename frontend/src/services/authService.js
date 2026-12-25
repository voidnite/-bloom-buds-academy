/**
 * authService.js — API calls for authentication (login, logout, current user).
 */

import apiClient from './apiClient';
import { ENDPOINTS } from '@/constants/api';

/**
 * Log in with username and password.
 * @param {{ username: string, password: string }} credentials
 * @returns {Promise<object>} user object
 */
export async function login(credentials) {
  const { data } = await apiClient.post(ENDPOINTS.LOGIN, credentials);
  return data;
}

/**
 * Log out the current session.
 * @returns {Promise<void>}
 */
export async function logout() {
  await apiClient.post(ENDPOINTS.LOGOUT);
}

/**
 * Fetch the currently authenticated user.
 * @returns {Promise<object>}
 */
export async function fetchCurrentUser() {
  const { data } = await apiClient.get(ENDPOINTS.ME);
  return data;
}
