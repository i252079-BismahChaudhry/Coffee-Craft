// REST call for the Cart check (ADR-005 Amendment 2, operation 4).
// Sends the lines and returns the server's answer as it is: the browser never decides a line's
// status and never multiplies or adds prices (ADR-006).
import { postJson, ApiError } from './apiClient.js';

const READINESS = ['ready', 'needs_attention'];

// Only the request fields of the contract are sent (the stored name and price stay in the browser).
function toRequestLine({ lineId, productId, beanType, roastLevel, grind, amount, cartQuantity }) {
  return { lineId, productId, beanType, roastLevel, grind, amount, cartQuantity };
}

/**
 * POST /api/cart/check
 * @param {Array} lines Cart lines (at least lineId, productId, the four selections, cartQuantity)
 * @returns {Promise<{ lines: Array, availableSubtotal: number, readiness: string }>}
 */
export async function checkCart(lines, { signal } = {}) {
  const body = await postJson('/api/cart/check', { lines: lines.map(toRequestLine) }, { signal });
  const wellFormed =
    Array.isArray(body.lines) &&
    body.lines.every((line) => typeof line?.lineId === 'string' && typeof line?.status === 'string') &&
    typeof body.availableSubtotal === 'number' &&
    READINESS.includes(body.readiness);
  if (!wellFormed) {
    throw new ApiError('The server sent an unexpected response.', 200, 'BAD_RESPONSE');
  }
  return body;
}
