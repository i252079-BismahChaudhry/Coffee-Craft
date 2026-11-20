// REST calls for Products (ADR-005 Amendment 2, operations 1 and 2).
// Requests and responses only; no business logic (AGENTS.md 6.1).
import { getJson, ApiError } from './apiClient.js';

export { ApiError };

/**
 * GET /api/products, optionally with the filter query (ADR-005 Amendment 2, rule 1).
 * @param {URLSearchParams | string} [query] already in API parameter names
 * @returns {Promise<Array>} the Products list
 */
export async function fetchProducts(query, { signal } = {}) {
  const queryText = String(query ?? '');
  const path = queryText ? `/api/products?${queryText}` : '/api/products';
  const body = await getJson(path, { signal });
  if (!Array.isArray(body.products)) {
    throw new ApiError('The server sent an unexpected response.', 200, 'BAD_RESPONSE');
  }
  return body.products;
}

export async function fetchProduct(productId) {
  return getJson(`/api/products/${encodeURIComponent(productId)}`);
}
