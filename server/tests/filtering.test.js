// S-03 Filter Products: PRD BR-21 and AC-01 / AC-02, ADR-005 Amendment 2 (rules 1 and 8).
// The catalogue repository is mocked with a changeable copy of the seed data (ADR-002 Amendment 3).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import seedProducts from '../src/db/seedProducts.js';

const catalogue = vi.hoisted(() => ({ products: [], fail: false }));

vi.mock('../src/modules/catalog/catalogRepository.js', async (importOriginal) => ({
  ...(await importOriginal()),
  findAllProducts: async () => {
    if (catalogue.fail) throw new Error('database is down');
    return structuredClone(catalogue.products);
  },
}));

const { default: app } = await import('../src/app.js');
const { filterProducts } = await import('../src/modules/filtering/index.js');
const { listProducts } = await import('../src/modules/catalog/index.js');

beforeEach(() => {
  catalogue.products = structuredClone(seedProducts);
  catalogue.fail = false;
});

const namesOf = (products) => products.map((product) => product.name);

async function getNames(query) {
  const response = await request(app).get('/api/products').query(query);
  expect(response.status).toBe(200);
  return namesOf(response.body.products);
}

describe('filterProducts (Filtering module, BR-21)', () => {
  it('returns every Product when no filter is selected', async () => {
    const products = await listProducts();
    expect(filterProducts(products, {})).toHaveLength(6);
    expect(
      filterProducts(products, { beanTypes: [], roastLevels: [], strengths: [], availableOnly: false }),
    ).toHaveLength(6);
  });

  it('groups strength as Mild 1–2, Medium 3, Strong 4–5', async () => {
    const products = await listProducts();
    expect(namesOf(filterProducts(products, { strengths: ['Mild'] }))).toEqual([
      'Morning Sunrise',
      'Decaf Smooth',
    ]);
    expect(namesOf(filterProducts(products, { strengths: ['Medium'] }))).toEqual([
      'Classic Blend',
      'Highland Single Origin',
    ]);
    expect(namesOf(filterProducts(products, { strengths: ['Strong'] }))).toEqual([
      'Espresso Blend',
      'Midnight Dark',
    ]);
  });
});

describe('GET /api/products', () => {
  it('AC-01: shows all six Products with no filter; Decaf Smooth is unavailable', async () => {
    const response = await request(app).get('/api/products');
    expect(response.status).toBe(200);
    expect(response.body.products).toHaveLength(6);
    const decaf = response.body.products.find((product) => product.name === 'Decaf Smooth');
    expect(decaf.available).toBe(false);
  });

  it('returns the list fields of ADR-005 Amendment 2', async () => {
    const response = await request(app).get('/api/products');
    expect(response.body.products[0]).toEqual({
      productId: 'P1',
      name: 'Classic Blend',
      basePrice: 1200,
      strength: { value: 3, label: 'Medium' },
      tasteTags: ['Nutty', 'Caramel'],
      origin: 'Brazil, Colombia',
      available: true,
      beanTypes: ['Arabica', 'Arabica–Robusta'],
      roastLevels: ['Medium', 'Light', 'Dark'],
    });
  });

  it('AC-02: Roast Level = Dark', async () => {
    expect(await getNames({ roastLevel: 'Dark' })).toEqual([
      'Classic Blend',
      'Espresso Blend',
      'Midnight Dark',
      'Highland Single Origin',
    ]);
  });

  it('AC-02: Roast Level = Dark AND Strength = Strong', async () => {
    expect(await getNames({ roastLevel: 'Dark', strength: 'Strong' })).toEqual([
      'Espresso Blend',
      'Midnight Dark',
    ]);
  });

  it('AC-02: Bean Type = Robusta', async () => {
    expect(await getNames({ beanType: 'Robusta' })).toEqual(['Midnight Dark']);
  });

  it('AC-02: Available only hides Decaf Smooth', async () => {
    const names = await getNames({ availableOnly: 'true' });
    expect(names).toHaveLength(5);
    expect(names).not.toContain('Decaf Smooth');
  });

  it('combines several values in one filter with OR', async () => {
    expect(await getNames({ strength: 'Mild,Strong' })).toEqual([
      'Espresso Blend',
      'Morning Sunrise',
      'Midnight Dark',
      'Decaf Smooth',
    ]);
    expect(await getNames({ beanType: 'Robusta,Arabica–Robusta' })).toEqual([
      'Classic Blend',
      'Espresso Blend',
      'Morning Sunrise',
      'Midnight Dark',
    ]);
  });

  it('matches a supported option even when it is currently unavailable', async () => {
    // Highland Single Origin Dark Roast is unavailable in the seed, but it is supported.
    expect(await getNames({ roastLevel: 'Dark' })).toContain('Highland Single Origin');
  });

  it('combines all filters with AND', async () => {
    expect(
      await getNames({ beanType: 'Arabica', roastLevel: 'Light', strength: 'Mild', availableOnly: 'true' }),
    ).toEqual(['Morning Sunrise']);
  });

  it('EC-01: returns an empty list when nothing matches', async () => {
    expect(await getNames({ beanType: 'Robusta', strength: 'Mild' })).toEqual([]);
  });

  it('reads availability from the current catalogue', async () => {
    catalogue.products.find((product) => product.productId === 'P1').available = false;
    expect(await getNames({ availableOnly: 'true' })).not.toContain('Classic Blend');
  });

  it.each([
    [{ beanType: 'Liberica' }],
    [{ roastLevel: 'dark' }],
    [{ strength: 'Very Strong' }],
    [{ strength: '' }],
    [{ availableOnly: 'false' }],
    [{ availableOnly: 'yes' }],
  ])('rejects bad filter input %o with 400', async (query) => {
    const response = await request(app).get('/api/products').query(query);
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });

  it('rejects a filter given twice with 400', async () => {
    const response = await request(app).get('/api/products?beanType=Arabica&beanType=Robusta');
    expect(response.status).toBe(400);
  });

  it('returns 500 with a JSON error and no details when the catalogue fails', async () => {
    catalogue.fail = true;
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await request(app).get('/api/products');
    spy.mockRestore();
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' },
    });
  });

  it('returns 404 NOT_FOUND for an unknown /api path', async () => {
    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
