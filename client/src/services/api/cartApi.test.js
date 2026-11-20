import { describe, it, expect, vi, afterEach } from 'vitest';
import { checkCart } from './cartApi.js';
import { ApiError } from './apiClient.js';

const STORED_LINE = {
  lineId: 'a',
  productId: 'P1',
  name: 'Classic Blend',
  beanType: 'Arabica',
  roastLevel: 'Medium',
  grind: 'Whole Bean',
  amount: '250g',
  cartQuantity: 1,
  packagePrice: 1200,
};

const OK_ANSWER = {
  lines: [{ lineId: 'a', status: 'ok', problems: [], packagePrice: 1200, lineTotal: 1200 }],
  availableSubtotal: 1200,
  readiness: 'ready',
};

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

describe('checkCart', () => {
  it('posts only the contract fields of each line and returns the answer', async () => {
    const fetchMock = mockFetch(200, OK_ANSWER);
    await expect(checkCart([STORED_LINE])).resolves.toEqual(OK_ANSWER);

    const [path, options] = fetchMock.mock.calls[0];
    expect(path).toBe('/api/cart/check');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({
      lines: [
        {
          lineId: 'a',
          productId: 'P1',
          beanType: 'Arabica',
          roastLevel: 'Medium',
          grind: 'Whole Bean',
          amount: '250g',
          cartQuantity: 1,
        },
      ],
    });
  });

  it('throws on a server error instead of returning a result (no false success)', async () => {
    mockFetch(500, { error: { code: 'SERVER_ERROR', message: 'x' } });
    await expect(checkCart([STORED_LINE])).rejects.toMatchObject({ status: 500 });
  });

  it('throws when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));
    await expect(checkCart([STORED_LINE])).rejects.toMatchObject({ status: 0 });
  });

  it('throws BAD_RESPONSE for an answer of the wrong shape', async () => {
    mockFetch(200, { lines: [], availableSubtotal: '0', readiness: 'ready' });
    await expect(checkCart([])).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
    mockFetch(200, { lines: [], availableSubtotal: 0, readiness: 'maybe' });
    await expect(checkCart([])).rejects.toBeInstanceOf(ApiError);
  });
});
