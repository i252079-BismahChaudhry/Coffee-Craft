import { describe, it, expect } from 'vitest';
import { arrangeAccessories } from './accessorySort.js';

const LIST = [
  { accessoryId: 'A1', category: 'mugs', price: 1050 },
  { accessoryId: 'A5', category: 'brewing', price: 3500 },
  { accessoryId: 'A11', category: 'brewing', price: 650 },
  { accessoryId: 'A12', category: 'gift-sets', price: 5900 },
];

const ids = (list) => list.map((a) => a.accessoryId);

describe('arrangeAccessories (Accessories page sort and category)', () => {
  it('Featured keeps the server order', () => {
    expect(ids(arrangeAccessories(LIST, 'all', 'featured'))).toEqual(['A1', 'A5', 'A11', 'A12']);
  });

  it('Price: Low to High and High to Low reorder by price', () => {
    expect(ids(arrangeAccessories(LIST, 'all', 'price-asc'))).toEqual(['A11', 'A1', 'A5', 'A12']);
    expect(ids(arrangeAccessories(LIST, 'all', 'price-desc'))).toEqual(['A12', 'A5', 'A1', 'A11']);
  });

  it('sorts inside the chosen category and does not change the given list', () => {
    expect(ids(arrangeAccessories(LIST, 'brewing', 'price-asc'))).toEqual(['A11', 'A5']);
    expect(ids(LIST)).toEqual(['A1', 'A5', 'A11', 'A12']);
  });
});
