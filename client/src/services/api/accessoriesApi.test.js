import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchAccessories } from './accessoriesApi.js';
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

describe('accessoriesApi', () => {
  it('fetchAccessories resolves with the accessories array', async () => {
    const fetchMock = mockFetch(200, [{ accessoryId: 'A1', name: 'Espresso Cup', price: 850 }]);
    await expect(fetchAccessories()).resolves.toEqual([{ accessoryId: 'A1', name: 'Espresso Cup', price: 850 }]);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/accessories');
  });

  it('rejects with status 0 when the network fails (no false success)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));
    await expect(fetchAccessories()).rejects.toMatchObject({ status: 0 });
  });

  it('rejects with the server error code on a 500', async () => {
    mockFetch(500, { error: { code: 'ACCESSORIES_LOAD_FAILED', message: 'Accessories could not be loaded.' } });
    const error = await fetchAccessories().catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('ACCESSORIES_LOAD_FAILED');
  });

  it('rejects when the body is not an array', async () => {
    mockFetch(200, { accessories: [] });
    await expect(fetchAccessories()).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
  });
});
