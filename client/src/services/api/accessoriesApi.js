// REST call for the accessories (S-12): GET /api/accessories returns a JSON array.
// Requests and responses only; no business logic (AGENTS.md 6.1).
import { getJson, ApiError } from './apiClient.js';

export { ApiError };

/**
 * GET /api/accessories
 * @returns {Promise<Array>} the accessories
 */
export async function fetchAccessories({ signal } = {}) {
  const body = await getJson('/api/accessories', { signal });
  if (!Array.isArray(body)) {
    throw new ApiError('The server sent an unexpected response.', 200, 'BAD_RESPONSE');
  }
  return body;
}
