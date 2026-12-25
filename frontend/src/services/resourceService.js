/**
 * resourceService.js — API calls for learning resources and materials.
 */

import apiClient from './apiClient';
import { ENDPOINTS } from '@/constants/api';

/**
 * Fetch all published resources.
 * @returns {Promise<object[]>}
 */
export async function fetchResources() {
  const { data } = await apiClient.get(ENDPOINTS.RESOURCES);
  return data;
}

/**
 * Fetch a single resource by ID.
 * @param {number|string} id
 * @returns {Promise<object>}
 */
export async function fetchResource(id) {
  const { data } = await apiClient.get(`${ENDPOINTS.RESOURCES}${id}/`);
  return data;
}
