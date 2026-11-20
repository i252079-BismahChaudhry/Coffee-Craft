import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchProducts, fetchProduct } from './productsApi.js';
import { ApiError } from './apiClient.js';

function mockFetch(status, body) {
  const fetchMock = vi.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new SyntaxError('no JSON');
      return body;
    },
  }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('productsApi', () => {
  it('fetchProducts returns the products list', async () => {
    const fetchMock = mockFetch(200, { products: [{ productId: 'P1' }] });
    await expect(fetchProducts()).resolves.toEqual([{ productId: 'P1' }]);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/products');
  });

  it('fetchProduct encodes the productId in the address', async () => {
    const fetchMock = mockFetch(200, { productId: 'P1' });
    await fetchProduct('P 1');
    expect(fetchMock.mock.calls[0][0]).toBe('/api/products/P%201');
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
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));
    await expect(fetchProducts()).rejects.toMatchObject({ status: 0 });
  });

  it('throws when a 200 response is not JSON', async () => {
    mockFetch(200, undefined);
    await expect(fetchProducts()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchProducts with filters', () => {
  it('calls /api/products without a query when no filter is set', async () => {
    const fetchMock = mockFetch(200, { products: [] });
    await fetchProducts(new URLSearchParams());
    expect(fetchMock.mock.calls[0][0]).toBe('/api/products');
  });

  it('passes the filter query and returns the Products', async () => {
    const fetchMock = mockFetch(200, { products: [{ productId: 'P4' }] });
    const products = await fetchProducts(new URLSearchParams({ beanType: 'Robusta' }));
    expect(fetchMock.mock.calls[0][0]).toBe('/api/products?beanType=Robusta');
    expect(products).toEqual([{ productId: 'P4' }]);
  });

  it('throws on an error status instead of returning a result (no false success)', async () => {
    mockFetch(500, { error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' } });
    await expect(fetchProducts('')).rejects.toBeInstanceOf(ApiError);
  });

  it('throws on a 400 for bad filter input', async () => {
    mockFetch(400, { error: { code: 'BAD_REQUEST', message: 'bad' } });
    await expect(fetchProducts('strength=Huge')).rejects.toMatchObject({ status: 400, code: 'BAD_REQUEST' });
  });

  it('throws when the body is not the expected shape', async () => {
    mockFetch(200, undefined);
    await expect(fetchProducts('')).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
    mockFetch(200, { items: [] });
    await expect(fetchProducts('')).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
  });

  it('passes the abort signal on and rejects with the AbortError when cancelled', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(async (url, { signal }) => {
      expect(signal).toBe(controller.signal);
      throw new DOMException('aborted', 'AbortError');
    });
    vi.stubGlobal('fetch', fetchMock);
    controller.abort();
    await expect(fetchProducts('', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  });
});
