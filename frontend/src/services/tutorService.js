/**
 * tutorService.js — API calls for tutor profiles.
 */

import apiClient from './apiClient';
import { ENDPOINTS } from '@/constants/api';

/**
 * Fetch all published tutor profiles.
 * @returns {Promise<object[]>}
 */
export async function fetchTutors() {
  const { data } = await apiClient.get(ENDPOINTS.TUTORS);
  return data;
}

/**
 * Fetch a single tutor by ID.
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function fetchTutor(id) {
  const { data } = await apiClient.get(`${ENDPOINTS.TUTORS}${id}/`);
  return data;
}
