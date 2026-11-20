// REST call for the configuration quote (ADR-005 Amendment 2, operation 3).
// Sends the selections and returns the server's answer as it is: the browser never
// decides validity or calculates a price (ADR-006).
import { postJson, ApiError } from './apiClient.js';

const QUOTE_KEYS = ['valid', 'available', 'problems', 'packagePrice', 'lineTotal'];

/**
 * POST /api/configurations/quote
 * @param {{ productId, beanType, roastLevel, grind, amount, cartQuantity? }} configuration
 * @returns {Promise<{ valid, available, problems, packagePrice, lineTotal }>}
 */
export async function fetchQuote(configuration, { signal } = {}) {
  const body = await postJson('/api/configurations/quote', configuration, { signal });
  const wellFormed =
    QUOTE_KEYS.every((key) => key in body) &&
    typeof body.valid === 'boolean' &&
    typeof body.available === 'boolean' &&
    Array.isArray(body.problems);
  if (!wellFormed) {
    throw new ApiError('The server sent an unexpected response.', 200, 'BAD_RESPONSE');
  }
  return body;
}
