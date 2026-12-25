/**
 * registrationService.js — API calls for student enrolment.
 */

import apiClient from './apiClient';
import { ENDPOINTS } from '@/constants/api';

/**
 * Submit a new student registration form.
 * @param {object} formData
 * @returns {Promise<object>} created registration record
 */
export async function submitRegistration(formData) {
  const { data } = await apiClient.post(ENDPOINTS.REGISTRATIONS, formData);
  return data;
}

/**
 * Fetch all registrations (admin use).
 * @returns {Promise<object[]>}
 */
export async function fetchRegistrations() {
  const { data } = await apiClient.get(ENDPOINTS.REGISTRATIONS);
  return data;
}
