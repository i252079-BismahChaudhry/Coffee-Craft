// API tests for GET /api/accessories (S-12). The repository is mocked with the seed data,
// the same pattern as products.api.test.js.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { seedAccessoryData } from '../seedAccessories.js';

const store = { accessories: [], fail: false };

vi.mock('../src/modules/accessories/accessoryRepository.js', () => ({
  getAllAccessories: vi.fn(async () => {
    if (store.fail) throw new Error('database down');
    return structuredClone(store.accessories);
  }),
}));

const { default: app } = await import('../src/app.js');

beforeEach(() => {
  store.accessories = structuredClone(seedAccessoryData);
  store.fail = false;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('GET /api/accessories', () => {
  it('returns 200 and all 12 accessories with the correct fields, in A1 to A12 order', async () => {
    const response = await request(app).get('/api/accessories');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(12);
    expect(response.body.map((a) => a.accessoryId)).toEqual(
      Array.from({ length: 12 }, (_, index) => `A${index + 1}`),
    );
    for (const accessory of response.body) {
      expect(Object.keys(accessory).sort()).toEqual(
        ['accessoryId', 'available', 'category', 'description', 'imageUrl', 'name', 'price'].sort(),
      );
      expect(Number.isInteger(accessory.price)).toBe(true);
      expect(['mugs', 'brewing', 'grinders', 'kettles', 'scales', 'gift-sets']).toContain(accessory.category);
    }
    expect(response.body[0]).toMatchObject({ name: 'Premium Ceramic Mug', price: 1050, category: 'mugs', available: true });
    expect(response.body[11]).toMatchObject({ name: 'Coffee Lover Gift Set', price: 5900, category: 'gift-sets' });
  });

  it('returns 500 with ACCESSORIES_LOAD_FAILED when the repository throws', async () => {
    store.fail = true;
    const response = await request(app).get('/api/accessories');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'ACCESSORIES_LOAD_FAILED', message: 'Accessories could not be loaded.' },
    });
  });
});

describe('accessory seed data', () => {
  it('has the 12 reference items in six categories, unique ids and whole-rupee prices', () => {
    const count = (category) => seedAccessoryData.filter((a) => a.category === category).length;
    expect(['mugs', 'brewing', 'grinders', 'kettles', 'scales', 'gift-sets'].map(count)).toEqual([4, 4, 1, 1, 1, 1]);
    expect(new Set(seedAccessoryData.map((a) => a.accessoryId)).size).toBe(12);
    expect(seedAccessoryData.every((a) => Number.isInteger(a.price) && a.price > 0)).toBe(true);
  });
});
