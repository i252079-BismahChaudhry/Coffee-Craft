// API tests for GET /api/products and GET /api/products/:productId.
// The catalogue repository is mocked with a changeable copy of the seed data (ADR-002 Amendment 3).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import seedProducts from '../src/db/seedProducts.js';

const catalog = { products: [] };

vi.mock('../src/modules/catalog/catalogRepository.js', async (importOriginal) => ({
  ...(await importOriginal()),
  findAllProducts: vi.fn(async () => structuredClone(catalog.products)),
  findProductById: vi.fn(async (productId) =>
    structuredClone(catalog.products.find((p) => p.productId === productId) ?? null),
  ),
}));

const { default: app } = await import('../src/app.js');
const repository = await import('../src/modules/catalog/catalogRepository.js');

beforeEach(() => {
  catalog.products = structuredClone(seedProducts);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('GET /api/products', () => {
  it('returns all six Products in catalogue order (AC-01)', async () => {
    const response = await request(app).get('/api/products');
    expect(response.status).toBe(200);
    expect(response.body.products.map((p) => p.name)).toEqual([
      'Classic Blend',
      'Espresso Blend',
      'Morning Sunrise',
      'Midnight Dark',
      'Highland Single Origin',
      'Decaf Smooth',
    ]);
  });

  it('returns exactly the contract fields for each Product', async () => {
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

  it('marks Decaf Smooth unavailable and derives every strength label', async () => {
    const { products } = (await request(app).get('/api/products')).body;
    expect(products.filter((p) => !p.available).map((p) => p.name)).toEqual(['Decaf Smooth']);
    expect(products.map((p) => `${p.strength.value} — ${p.strength.label}`)).toEqual([
      '3 — Medium',
      '4 — Strong',
      '2 — Mild',
      '5 — Very Strong',
      '3 — Medium',
      '2 — Mild',
    ]);
  });

  it('returns 500 with the error body when the catalogue cannot be read', async () => {
    repository.findAllProducts.mockRejectedValueOnce(new Error('database down'));
    const response = await request(app).get('/api/products');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' },
    });
    expect(JSON.stringify(response.body)).not.toContain('database down');
  });
});

describe('GET /api/products/:productId', () => {
  it('returns Product Details fields and options for Highland Single Origin', async () => {
    const response = await request(app).get('/api/products/P5');
    expect(response.status).toBe(200);
    const product = response.body;
    expect(product).toMatchObject({
      productId: 'P5',
      name: 'Highland Single Origin',
      description: 'A single-origin coffee from Colombia with fruity and caramel notes.',
      brewingSuggestion: 'Best with a filter or pour-over.',
      lastUpdated: '2026-11-19',
      available: true,
    });
    expect(product.options.beanType).toEqual([
      { name: 'Arabica', isDefault: true, available: true, surcharge: 0 },
    ]);
    expect(product.options.roastLevel).toEqual([
      { name: 'Medium', isDefault: true, available: true },
      { name: 'Light', isDefault: false, available: true },
      { name: 'Dark', isDefault: false, available: false },
    ]);
    expect(product.options.amount.map((o) => o.name)).toEqual(['250g', '500g']);
  });

  it('returns null, not an invented value, for an empty optional field (EC-03)', async () => {
    catalog.products[0].description = '';
    catalog.products[0].origin = null;
    const response = await request(app).get('/api/products/P1');
    expect(response.body.description).toBeNull();
    expect(response.body.origin).toBeNull();
  });

  it('returns 404 NOT_FOUND for an unknown Product', async () => {
    const response = await request(app).get('/api/products/P99');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});

describe('API error handling', () => {
  it('returns 404 NOT_FOUND for an unknown /api path', async () => {
    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 BAD_REQUEST for a malformed JSON body', async () => {
    const response = await request(app)
      .post('/api/products')
      .set('Content-Type', 'application/json')
      .send('{ not json');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('BAD_REQUEST');
  });
});
