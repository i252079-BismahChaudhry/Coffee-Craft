// S-05 Add to Cart: POST /api/cart/check (ADR-005 Amendment 2, operation 4 and rules 6 and 8).
// Expected values are PRD 9.1 Examples 1, 2, 4, 5, 6, 7, 8 and AC-AV-02 / AC-AV-03 / AC-AV-05.
// The catalogue repository is mocked with a changeable copy of the seed data (ADR-002 Amendment 3).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import seedProducts from '../src/db/seedProducts.js';

const catalogue = vi.hoisted(() => ({ products: [], fail: false }));

vi.mock('../src/modules/catalog/catalogRepository.js', async (importOriginal) => ({
  ...(await importOriginal()),
  findAllProducts: async () => structuredClone(catalogue.products),
  findProductById: async (productId) => {
    if (catalogue.fail) throw new Error('database is down');
    return structuredClone(catalogue.products.find((p) => p.productId === productId) ?? null);
  },
}));

const { default: app } = await import('../src/app.js');

beforeEach(() => {
  catalogue.products = structuredClone(seedProducts);
  catalogue.fail = false;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

function check(lines) {
  return request(app).post('/api/cart/check').send({ lines });
}

function product(productId) {
  return catalogue.products.find((p) => p.productId === productId);
}

function setOption(productId, field, name, changes) {
  Object.assign(product(productId).options[field].find((o) => o.name === name), changes);
}

// PRD 9.1 Example 1, 2 and 4.
const EXAMPLE_1 = {
  lineId: 'line-1',
  productId: 'P1',
  beanType: 'Arabica',
  roastLevel: 'Medium',
  grind: 'Whole Bean',
  amount: '250g',
  cartQuantity: 1,
};
const EXAMPLE_2 = {
  lineId: 'line-2',
  productId: 'P1',
  beanType: 'Arabica–Robusta',
  roastLevel: 'Dark',
  grind: 'Espresso',
  amount: '500g',
  cartQuantity: 2,
};
const EXAMPLE_4 = {
  lineId: 'line-4',
  productId: 'P2',
  beanType: 'Arabica',
  roastLevel: 'Dark',
  grind: 'Espresso',
  amount: '1kg',
  cartQuantity: 1,
};

describe('POST /api/cart/check — prices (PRD 9.1)', () => {
  it('Example 1: one ok line, Rs. 1,200, ready', async () => {
    const response = await check([EXAMPLE_1]);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      lines: [{ lineId: 'line-1', status: 'ok', problems: [], packagePrice: 1200, lineTotal: 1200 }],
      availableSubtotal: 1200,
      readiness: 'ready',
    });
  });

  it('Examples 2, 4 and 5: package prices and line totals', async () => {
    const example5 = {
      lineId: 'line-5',
      productId: 'P5',
      beanType: 'Arabica',
      roastLevel: 'Light',
      grind: 'Filter',
      amount: '500g',
      cartQuantity: 3,
    };
    const { body } = await check([EXAMPLE_2, EXAMPLE_4, example5]);
    expect(body.lines.map((l) => [l.lineId, l.packagePrice, l.lineTotal])).toEqual([
      ['line-2', 2600, 5200],
      ['line-4', 6400, 6400],
      ['line-5', 3600, 10800],
    ]);
  });

  it('Example 6: subtotal Rs. 12,800 and ready', async () => {
    const { body } = await check([EXAMPLE_1, EXAMPLE_2, EXAMPLE_4]);
    expect(body.availableSubtotal).toBe(12800);
    expect(body.readiness).toBe('ready');
  });

  it('Example 7 / AC-AV-02: Arabica–Robusta unavailable for Classic Blend → Rs. 7,600, needs attention', async () => {
    setOption('P1', 'beanType', 'Arabica–Robusta', { available: false });
    const { body } = await check([EXAMPLE_1, EXAMPLE_2, EXAMPLE_4]);

    const line2 = body.lines.find((l) => l.lineId === 'line-2');
    expect(line2).toEqual({
      lineId: 'line-2',
      status: 'unavailable',
      problems: [
        {
          code: 'UNAVAILABLE_OPTION',
          field: 'beanType',
          option: 'Arabica–Robusta',
          message: 'Arabica–Robusta is currently unavailable for Classic Blend.',
        },
      ],
      packagePrice: 2600, // still priced: the configuration is valid
      lineTotal: 5200,
    });
    expect(body.availableSubtotal).toBe(7600);
    expect(body.readiness).toBe('needs_attention');
  });

  it('Example 7 continued / AC-AV-05: edited to Arabica → Rs. 4,800, subtotal Rs. 12,400, ready', async () => {
    setOption('P1', 'beanType', 'Arabica–Robusta', { available: false });
    const edited = { ...EXAMPLE_2, beanType: 'Arabica' };
    const { body } = await check([EXAMPLE_1, edited, EXAMPLE_4]);
    expect(body.lines.find((l) => l.lineId === 'line-2')).toMatchObject({ status: 'ok', lineTotal: 4800 });
    expect(body.availableSubtotal).toBe(12400);
    expect(body.readiness).toBe('ready');
  });

  // S-09 "Save changes" (BR-13, BR-16, ADR-005 Amendment 2 rule 9): the edited line alone is
  // checked with the same lineId before it replaces the old one.
  it('S-09 Example 7: the edited line alone, same lineId → ok, Rs. 2,400 package, Rs. 4,800 line total', async () => {
    setOption('P1', 'beanType', 'Arabica–Robusta', { available: false });
    const { status, body } = await check([{ ...EXAMPLE_2, beanType: 'Arabica' }]);
    expect(status).toBe(200);
    expect(body.lines).toEqual([
      { lineId: 'line-2', status: 'ok', problems: [], packagePrice: 2400, lineTotal: 4800 },
    ]);
  });

  it('S-09 BR-13: an edit that keeps the unavailable option is still unavailable (not saved)', async () => {
    setOption('P1', 'beanType', 'Arabica–Robusta', { available: false });
    const { body } = await check([{ ...EXAMPLE_2, grind: 'Filter' }]);
    expect(body.lines[0]).toMatchObject({ lineId: 'line-2', status: 'unavailable' });
    expect(body.lines[0].problems.map((p) => p.message)).toEqual([
      'Arabica–Robusta is currently unavailable for Classic Blend.',
    ]);
  });

  it('S-09: an edit to an option not offered is invalid and not priced', async () => {
    const { body } = await check([{ ...EXAMPLE_4, roastLevel: 'Light' }]);
    expect(body.lines[0]).toMatchObject({ lineId: 'line-4', status: 'invalid', packagePrice: null, lineTotal: null });
    expect(body.lines[0].problems[0].message).toBe('Light Roast is not offered for Espresso Blend.');
  });

  it('Example 8: base price change is used at the next check (Rs. 1,300)', async () => {
    product('P1').basePrice = 1300;
    const { body } = await check([EXAMPLE_1]);
    expect(body.lines[0]).toMatchObject({ status: 'ok', packagePrice: 1300, lineTotal: 1300 });
  });
});

describe('POST /api/cart/check — line statuses', () => {
  it('AC-AV-03: Decaf Smooth is unavailable and excluded from the subtotal', async () => {
    const decaf = {
      lineId: 'decaf',
      productId: 'P6',
      beanType: 'Arabica',
      roastLevel: 'Medium',
      grind: 'Whole Bean',
      amount: '250g',
      cartQuantity: 1,
    };
    const { body } = await check([EXAMPLE_1, decaf]);
    expect(body.lines[1]).toMatchObject({
      status: 'unavailable',
      problems: [{ code: 'UNAVAILABLE_PRODUCT', field: 'product', message: 'Decaf Smooth is currently unavailable.' }],
      packagePrice: 1500,
    });
    expect(body.availableSubtotal).toBe(1200);
    expect(body.readiness).toBe('needs_attention');
  });

  it('an unsupported option makes the line invalid with no price', async () => {
    const line = { ...EXAMPLE_4, lineId: 'bad', roastLevel: 'Light' };
    const { body } = await check([line]);
    expect(body.lines[0]).toEqual({
      lineId: 'bad',
      status: 'invalid',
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
    });
    expect(body.availableSubtotal).toBe(0);
  });

  it('a missing selection is invalid (200, MISSING_SELECTION), not a 400', async () => {
    const response = await check([{ ...EXAMPLE_1, grind: null }]);
    expect(response.status).toBe(200);
    expect(response.body.lines[0].status).toBe('invalid');
    expect(response.body.lines[0].problems).toEqual([
      { code: 'MISSING_SELECTION', field: 'grind', option: null, message: 'Please choose a grind option.' },
    ]);
  });

  it('invalid wins over unavailable when a line has both problems', async () => {
    const { body } = await check([
      { ...EXAMPLE_1, lineId: 'x', productId: 'P6', roastLevel: 'Dark' },
    ]);
    expect(body.lines[0].status).toBe('invalid');
    expect(body.lines[0].problems.map((p) => p.code)).toEqual(['UNAVAILABLE_PRODUCT', 'UNSUPPORTED_OPTION']);
  });

  it('a Product no longer in the catalogue is no_longer_offered with empty problems (not 404)', async () => {
    const response = await check([{ ...EXAMPLE_1, lineId: 'gone', productId: 'P99' }]);
    expect(response.status).toBe(200);
    expect(response.body.lines[0]).toEqual({
      lineId: 'gone',
      status: 'no_longer_offered',
      problems: [],
      packagePrice: null,
      lineTotal: null,
    });
    expect(response.body.readiness).toBe('needs_attention');
  });

  it('an empty Cart gives no lines, subtotal 0 and ready (rule 8)', async () => {
    const { status, body } = await check([]);
    expect(status).toBe(200);
    expect(body).toEqual({ lines: [], availableSubtotal: 0, readiness: 'ready' });
  });
});

describe('POST /api/cart/check — malformed requests (400) and failures (500)', () => {
  it.each([
    ['no lines list', {}],
    ['lines is not a list', { lines: 'x' }],
    ['a line is not an object', { lines: [1] }],
    ['missing lineId', { lines: [{ ...EXAMPLE_1, lineId: undefined }] }],
    ['missing productId', { lines: [{ ...EXAMPLE_1, productId: undefined }] }],
    ['selection of the wrong type', { lines: [{ ...EXAMPLE_1, amount: 250 }] }],
    ['cartQuantity 0', { lines: [{ ...EXAMPLE_1, cartQuantity: 0 }] }],
    ['cartQuantity 11', { lines: [{ ...EXAMPLE_1, cartQuantity: 11 }] }],
    ['cartQuantity not whole', { lines: [{ ...EXAMPLE_1, cartQuantity: 1.5 }] }],
    ['cartQuantity missing', { lines: [{ ...EXAMPLE_1, cartQuantity: undefined }] }],
    [
      '21 lines',
      { lines: Array.from({ length: 21 }, (_, i) => ({ ...EXAMPLE_1, lineId: `l${i}` })) },
    ],
  ])('%s → 400 BAD_REQUEST', async (_name, body) => {
    const response = await request(app).post('/api/cart/check').send(body);
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });

  it('accepts exactly 20 lines', async () => {
    const lines = Array.from({ length: 20 }, (_, i) => ({ ...EXAMPLE_1, lineId: `l${i}` }));
    const { status, body } = await check(lines);
    expect(status).toBe(200);
    expect(body.lines).toHaveLength(20);
  });

  it('returns 500 SERVER_ERROR without internal details when the catalogue cannot be read', async () => {
    catalogue.fail = true;
    const response = await check([EXAMPLE_1]);
    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe('SERVER_ERROR');
    expect(JSON.stringify(response.body)).not.toContain('database is down');
  });
});
