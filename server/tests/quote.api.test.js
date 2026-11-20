// S-04 Customization and Price Quote: POST /api/configurations/quote.
// PRD BR-14, BR-15, worked examples 9.1, AC-CU-01 to AC-CU-09, AC-AV-03 / AC-AV-04;
// contract: ADR-005 Amendment 2, operation 3.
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
const { calculatePackagePrice, calculateLineTotal } = await import('../src/modules/pricing/index.js');

beforeEach(() => {
  catalogue.products = structuredClone(seedProducts);
  catalogue.fail = false;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

function quote(body) {
  return request(app).post('/api/configurations/quote').send(body);
}

function setOption(productId, field, name, changes) {
  const product = catalogue.products.find((p) => p.productId === productId);
  Object.assign(product.options[field].find((o) => o.name === name), changes);
}

const CLASSIC_DEFAULTS = {
  productId: 'P1',
  beanType: 'Arabica',
  roastLevel: 'Medium',
  grind: 'Whole Bean',
  amount: '250g',
};

describe('POST /api/configurations/quote — valid configurations (PRD 9.1)', () => {
  it('Example 1 / AC-CU-01: Classic Blend defaults, 250g, Cart Quantity 1 → Rs. 1,200', async () => {
    const response = await quote({ ...CLASSIC_DEFAULTS, cartQuantity: 1 });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      valid: true,
      available: true,
      problems: [],
      packagePrice: 1200,
      lineTotal: 1200,
    });
  });

  it('Example 2 / AC-CU-02: Arabica–Robusta, Dark, Espresso, 500g, Cart Quantity 2 → 2,600 / 5,200', async () => {
    const response = await quote({
      productId: 'P1',
      beanType: 'Arabica–Robusta',
      roastLevel: 'Dark',
      grind: 'Espresso',
      amount: '500g',
      cartQuantity: 2,
    });
    expect(response.body).toMatchObject({ valid: true, available: true, packagePrice: 2600, lineTotal: 5200 });
  });

  it('Example 4: Espresso Blend, Arabica, Dark, Espresso, 1kg → Rs. 6,400', async () => {
    const response = await quote({
      productId: 'P2',
      beanType: 'Arabica',
      roastLevel: 'Dark',
      grind: 'Espresso',
      amount: '1kg',
      cartQuantity: 1,
    });
    expect(response.body).toMatchObject({ valid: true, available: true, packagePrice: 6400, lineTotal: 6400 });
  });

  it('Example 5: Highland Single Origin, Arabica (fixed), Light, Filter, 500g, Cart Quantity 3 → 3,600 / 10,800', async () => {
    const response = await quote({
      productId: 'P5',
      beanType: 'Arabica',
      roastLevel: 'Light',
      grind: 'Filter',
      amount: '500g',
      cartQuantity: 3,
    });
    expect(response.body).toMatchObject({ valid: true, available: true, packagePrice: 3600, lineTotal: 10800 });
  });

  it('AC-CU-05: base price and surcharge both scale ×2 when Amount goes from 250g to 500g', async () => {
    const small = await quote({ ...CLASSIC_DEFAULTS, beanType: 'Arabica–Robusta' });
    const large = await quote({ ...CLASSIC_DEFAULTS, beanType: 'Arabica–Robusta', amount: '500g' });
    expect(small.body.packagePrice).toBe(1300); // 1,200 + 100
    expect(large.body.packagePrice).toBe(2600); // (1,200 × 2) + (100 × 2)
  });

  it('returns lineTotal null when no cartQuantity is sent', async () => {
    const response = await quote(CLASSIC_DEFAULTS);
    expect(response.body).toMatchObject({ packagePrice: 1200, lineTotal: null });
  });

  it('Example 8: reads the current base price from the catalogue (no hard-coded prices)', async () => {
    catalogue.products.find((p) => p.productId === 'P1').basePrice = 1300;
    const response = await quote({ ...CLASSIC_DEFAULTS, cartQuantity: 1 });
    expect(response.body.packagePrice).toBe(1300);
  });
});

describe('POST /api/configurations/quote — invalid selections (BR-14(f), EC-07)', () => {
  it('Example 3 / AC-06: Espresso Blend + Light Roast is invalid, with no price', async () => {
    const response = await quote({
      productId: 'P2',
      beanType: 'Arabica–Robusta',
      roastLevel: 'Light',
      grind: 'Espresso',
      amount: '250g',
      cartQuantity: 1,
    });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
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
    });
  });

  it('Example 3 continued: after choosing Medium the price is calculated again', async () => {
    const response = await quote({
      productId: 'P2',
      beanType: 'Arabica–Robusta',
      roastLevel: 'Medium',
      grind: 'Espresso',
      amount: '250g',
    });
    expect(response.body).toMatchObject({ valid: true, available: true, packagePrice: 1400 });
  });

  it('AC-CU-03: Espresso Blend + French Press grind is invalid', async () => {
    const response = await quote({
      productId: 'P2',
      beanType: 'Arabica–Robusta',
      roastLevel: 'Medium',
      grind: 'French Press',
      amount: '250g',
    });
    expect(response.body.valid).toBe(false);
    expect(response.body.problems).toEqual([
      {
        code: 'UNSUPPORTED_OPTION',
        field: 'grind',
        option: 'French Press',
        message: 'French Press is not offered for Espresso Blend.',
      },
    ]);
  });

  it('AC-CU-08: Highland Single Origin + 1kg is "1kg is not offered for Highland Single Origin."', async () => {
    const response = await quote({
      productId: 'P5',
      beanType: 'Arabica',
      roastLevel: 'Medium',
      grind: 'Whole Bean',
      amount: '1kg',
    });
    expect(response.body.valid).toBe(false);
    expect(response.body.packagePrice).toBeNull();
    expect(response.body.problems[0].message).toBe('1kg is not offered for Highland Single Origin.');
  });

  it('Decaf Smooth + Dark Roast is invalid (BR-14 example), and the Product is also unavailable', async () => {
    const response = await quote({
      productId: 'P6',
      beanType: 'Arabica',
      roastLevel: 'Dark',
      grind: 'Whole Bean',
      amount: '250g',
    });
    expect(response.body.valid).toBe(false);
    expect(response.body.available).toBe(false);
    expect(response.body.problems.map((p) => p.code)).toEqual(['UNAVAILABLE_PRODUCT', 'UNSUPPORTED_OPTION']);
    expect(response.body.problems[1].message).toBe('Dark Roast is not offered for Decaf Smooth.');
  });

  it('treats an option name outside the category lists as not offered', async () => {
    const response = await quote({ ...CLASSIC_DEFAULTS, beanType: 'Liberica' });
    expect(response.body.problems).toEqual([
      {
        code: 'UNSUPPORTED_OPTION',
        field: 'beanType',
        option: 'Liberica',
        message: 'Liberica is not offered for Classic Blend.',
      },
    ]);
  });

  it('reports every problem found on one configuration (ADR-005 Amendment 2, rule 8)', async () => {
    const response = await quote({
      productId: 'P2',
      beanType: 'Robusta',
      roastLevel: 'Light',
      grind: 'Filter',
      amount: null,
    });
    expect(response.body.problems.map((p) => [p.code, p.field])).toEqual([
      ['UNSUPPORTED_OPTION', 'beanType'],
      ['UNSUPPORTED_OPTION', 'roastLevel'],
      ['UNSUPPORTED_OPTION', 'grind'],
      ['MISSING_SELECTION', 'amount'],
    ]);
  });
});

describe('POST /api/configurations/quote — missing selections (BR-14(b), EC-15, AC-CU-06)', () => {
  const cases = [
    ['beanType', 'Please choose a Bean Type.'],
    ['roastLevel', 'Please choose a Roast Level.'],
    ['grind', 'Please choose a grind option.'],
    ['amount', 'Please choose an Amount.'],
  ];

  for (const [field, message] of cases) {
    for (const [label, value] of [['absent', undefined], ['null', null], ['empty', ''], ['blank', '  ']]) {
      it(`names a ${label} ${field}`, async () => {
        const body = { ...CLASSIC_DEFAULTS, [field]: value };
        if (value === undefined) delete body[field];
        const response = await quote(body);
        expect(response.status).toBe(200);
        expect(response.body).toEqual({
          valid: false,
          available: false,
          problems: [{ code: 'MISSING_SELECTION', field, option: null, message }],
          packagePrice: null,
          lineTotal: null,
        });
      });
    }
  }
});

describe('POST /api/configurations/quote — availability (BR-10, BR-14(g))', () => {
  it('AC-AV-04: Highland Single Origin + Dark Roast is valid but unavailable, with its price', async () => {
    const response = await quote({
      productId: 'P5',
      beanType: 'Arabica',
      roastLevel: 'Dark',
      grind: 'Whole Bean',
      amount: '250g',
      cartQuantity: 1,
    });
    expect(response.body).toEqual({
      valid: true,
      available: false,
      problems: [
        {
          code: 'UNAVAILABLE_OPTION',
          field: 'roastLevel',
          option: 'Dark',
          message: 'Dark Roast is currently unavailable for Highland Single Origin.',
        },
      ],
      packagePrice: 1800,
      lineTotal: 1800,
    });
  });

  it('AC-AV-03: Decaf Smooth defaults are valid but the Product is unavailable', async () => {
    const response = await quote({
      productId: 'P6',
      beanType: 'Arabica',
      roastLevel: 'Medium',
      grind: 'Whole Bean',
      amount: '250g',
    });
    expect(response.body).toEqual({
      valid: true,
      available: false,
      problems: [
        {
          code: 'UNAVAILABLE_PRODUCT',
          field: 'product',
          option: null,
          message: 'Decaf Smooth is currently unavailable.',
        },
      ],
      packagePrice: 1500,
      lineTotal: null,
    });
  });

  it('Example 7: reads option availability from the current catalogue', async () => {
    setOption('P1', 'beanType', 'Arabica–Robusta', { available: false });
    const response = await quote({ ...CLASSIC_DEFAULTS, beanType: 'Arabica–Robusta' });
    expect(response.body.available).toBe(false);
    expect(response.body.problems[0].message).toBe(
      'Arabica–Robusta is currently unavailable for Classic Blend.',
    );
  });
});

describe('POST /api/configurations/quote — malformed requests and failures', () => {
  const badBodies = [
    ['no productId', { beanType: 'Arabica' }],
    ['an empty productId', { ...CLASSIC_DEFAULTS, productId: '' }],
    ['a number productId', { ...CLASSIC_DEFAULTS, productId: 1 }],
    ['a number selection', { ...CLASSIC_DEFAULTS, amount: 250 }],
    ['a list selection', { ...CLASSIC_DEFAULTS, grind: ['Filter'] }],
    ['cartQuantity 0', { ...CLASSIC_DEFAULTS, cartQuantity: 0 }],
    ['cartQuantity 11', { ...CLASSIC_DEFAULTS, cartQuantity: 11 }],
    ['a fractional cartQuantity', { ...CLASSIC_DEFAULTS, cartQuantity: 2.5 }],
    ['a text cartQuantity', { ...CLASSIC_DEFAULTS, cartQuantity: '2' }],
    ['a list body', [CLASSIC_DEFAULTS]],
  ];

  for (const [label, body] of badBodies) {
    it(`returns 400 BAD_REQUEST for ${label}`, async () => {
      const response = await quote(body);
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('BAD_REQUEST');
    });
  }

  it('returns 400 for a body that is not valid JSON', async () => {
    const response = await request(app)
      .post('/api/configurations/quote')
      .set('Content-Type', 'application/json')
      .send('{"productId":');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });

  it('returns 404 NOT_FOUND for an unknown Product', async () => {
    const response = await quote({ ...CLASSIC_DEFAULTS, productId: 'P99' });
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 500 SERVER_ERROR when the catalogue cannot be read (no false success)', async () => {
    catalogue.fail = true;
    const response = await quote(CLASSIC_DEFAULTS);
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' },
    });
  });
});

describe('Pricing module (BR-15)', () => {
  const classic = seedProducts.find((p) => p.productId === 'P1');

  it('uses multipliers 1, 2 and 4 for 250g, 500g and 1kg on base price and surcharge (EC-16)', () => {
    expect(calculatePackagePrice(classic, { beanType: 'Arabica–Robusta', amount: '250g' })).toBe(1300);
    expect(calculatePackagePrice(classic, { beanType: 'Arabica–Robusta', amount: '500g' })).toBe(2600);
    expect(calculatePackagePrice(classic, { beanType: 'Arabica–Robusta', amount: '1kg' })).toBe(5200);
  });

  it('line total is package price × Cart Quantity', () => {
    expect(calculateLineTotal(2600, 2)).toBe(5200);
  });

  it('refuses to price a configuration the Product does not support', () => {
    expect(() => calculatePackagePrice(classic, { beanType: 'Robusta', amount: '250g' })).toThrow();
  });
});
