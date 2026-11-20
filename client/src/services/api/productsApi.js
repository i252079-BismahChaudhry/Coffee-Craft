// REST calls for Products. Requests and responses only; no business logic (AGENTS.md 6.1).

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * GET /api/products with the filter query (ADR-005 Amendment 2, rule 1).
 * @param {URLSearchParams | string} query already in API parameter names
 * @returns {Promise<Array>} the Products list
 */
export async function fetchProducts(query, { signal } = {}) {
  const queryText = String(query ?? '');
  const url = queryText ? `/api/products?${queryText}` : '/api/products';

  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } });

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      body?.error?.code ?? 'SERVER_ERROR',
      body?.error?.message ?? 'The request failed.',
    );
  }
  if (!body || !Array.isArray(body.products)) {
    throw new ApiError(response.status, 'BAD_RESPONSE', 'The server sent an unexpected response.');
  }
  return body.products;
}
