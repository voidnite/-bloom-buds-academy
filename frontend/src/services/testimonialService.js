/**
 * testimonialService.js — API calls for student and parent testimonials.
 */

import apiClient from './apiClient';
import { ENDPOINTS } from '@/constants/api';

/**
 * Fetch all published testimonials.
 * @returns {Promise<object[]>}
 */
export async function fetchTestimonials() {
  const { data } = await apiClient.get(ENDPOINTS.TESTIMONIALS);
  return data;
}
