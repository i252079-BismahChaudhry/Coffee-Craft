import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchQuote } from './configurationsApi.js';
import { ApiError } from './apiClient.js';

const CONFIGURATION = {
  productId: 'P1',
  beanType: 'Arabica',
  roastLevel: 'Medium',
  grind: 'Whole Bean',
  amount: '250g',
  cartQuantity: 1,
};

const VALID_QUOTE = { valid: true, available: true, problems: [], packagePrice: 1200, lineTotal: 1200 };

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

describe('fetchQuote', () => {
  it('POSTs the configuration as JSON to /api/configurations/quote', async () => {
    const fetchMock = mockFetch(200, VALID_QUOTE);
    await fetchQuote(CONFIGURATION);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/configurations/quote');
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual(CONFIGURATION);
  });

  it('returns the server answer unchanged, including problems of an invalid configuration', async () => {
    const invalid = {
      valid: false,
      available: false,
      problems: [
        {
          code: 'UNSUPPORTED_OPTION',
          field: 'roastLevel',
          option: 'Light',
          message: 'Light Roast is not offered for Espresso Blend.',
        },
      ],
      packagePrice: null,
      lineTotal: null,
    };
    mockFetch(200, invalid);
    await expect(fetchQuote(CONFIGURATION)).resolves.toEqual(invalid);
  });

  it('throws on a server error instead of returning a price (no false success)', async () => {
    mockFetch(500, { error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' } });
    await expect(fetchQuote(CONFIGURATION)).rejects.toMatchObject({ status: 500, code: 'SERVER_ERROR' });
  });

  it('throws ApiError 404 for an unknown Product', async () => {
    mockFetch(404, { error: { code: 'NOT_FOUND', message: 'Product not found.' } });
    const error = await fetchQuote(CONFIGURATION).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
  });

  it('throws with status 0 when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }));
    await expect(fetchQuote(CONFIGURATION)).rejects.toMatchObject({ status: 0 });
  });

  it('throws when the answer is not the quote shape', async () => {
    mockFetch(200, { price: 1200 });
    await expect(fetchQuote(CONFIGURATION)).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
    mockFetch(200, undefined);
    await expect(fetchQuote(CONFIGURATION)).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
  });

  it('rejects with the AbortError when the request is cancelled', async () => {
    const controller = new AbortController();
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new DOMException('aborted', 'AbortError');
    }));
    controller.abort();
    await expect(fetchQuote(CONFIGURATION, { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
