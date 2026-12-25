import api from './api';

/**
 * enquiries — API calls for website enrolment enquiries.
 *
 * The public endpoint is open (no account required); every other
 * operation on this resource is admin-only on the Django side.
 */

/**
 * submitEnquiry — POST a validated enquiry payload to the backend.
 * Resolves with the saved enquiry when Django confirms creation;
 * rejects otherwise (the UI must not show success on rejection).
 */
export function submitEnquiry(payload) {
  return api.post('/registrations/enquiries/', payload).then((response) => response.data);
}
