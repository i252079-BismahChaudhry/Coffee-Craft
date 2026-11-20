import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchProducts, ApiError } from './productsApi.js';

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

describe('fetchProducts', () => {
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
  });

  it('throws when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(fetchProducts('')).rejects.toThrow('Failed to fetch');
  });
});
