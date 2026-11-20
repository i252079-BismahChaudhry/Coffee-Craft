import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchProducts, fetchProduct } from './productsApi.js';
import { ApiError } from './apiClient.js';

function mockFetch(status, body) {
  globalThis.fetch = vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new SyntaxError('no JSON');
      return body;
    },
  }));
}

afterEach(() => {
  delete globalThis.fetch;
});

describe('productsApi', () => {
  it('fetchProducts returns the products list', async () => {
    mockFetch(200, { products: [{ productId: 'P1' }] });
    await expect(fetchProducts()).resolves.toEqual([{ productId: 'P1' }]);
    expect(globalThis.fetch.mock.calls[0][0]).toBe('/api/products');
  });

  it('fetchProduct encodes the productId in the address', async () => {
    mockFetch(200, { productId: 'P1' });
    await fetchProduct('P 1');
    expect(globalThis.fetch.mock.calls[0][0]).toBe('/api/products/P%201');
  });

  it('throws ApiError with status 404 for an unknown Product', async () => {
    mockFetch(404, { error: { code: 'NOT_FOUND', message: 'Product not found.' } });
    const error = await fetchProduct('P99').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
  });

  it('throws on a server error instead of returning data (no false success)', async () => {
    mockFetch(500, { error: { code: 'SERVER_ERROR', message: 'x' } });
    await expect(fetchProducts()).rejects.toMatchObject({ status: 500 });
  });

  it('throws with status 0 when the server cannot be reached', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(fetchProducts()).rejects.toMatchObject({ status: 0 });
  });

  it('throws when a 200 response is not JSON', async () => {
    mockFetch(200, undefined);
    await expect(fetchProducts()).rejects.toBeInstanceOf(ApiError);
  });
});
