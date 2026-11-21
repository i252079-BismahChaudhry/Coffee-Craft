import { describe, it, expect } from 'vitest';
import { CART_STORAGE_KEY, parseSavedCart, loadCart, saveCart } from './cartStorage.js';

const LINE = {
  lineId: 'a',
  productId: 'P1',
  name: 'Classic Blend',
  beanType: 'Arabica',
  roastLevel: 'Medium',
  grind: 'Whole Bean',
  amount: '250g',
  cartQuantity: 2,
  packagePrice: 1200,
};

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

describe('parseSavedCart', () => {
  it('nothing saved → empty, no message (first visit)', () => {
    expect(parseSavedCart(null)).toEqual({ status: 'empty', lines: [] });
  });

  it('a saved empty list → empty', () => {
    expect(parseSavedCart('[]')).toEqual({ status: 'empty', lines: [] });
  });

  it('a valid saved Cart is restored as it was (AC-CA-04)', () => {
    expect(parseSavedCart(JSON.stringify([LINE]))).toEqual({ status: 'restored', lines: [LINE] });
  });

  it('keeps option names the catalogue may no longer know (the server flags them)', () => {
    const line = { ...LINE, roastLevel: 'Extra Dark' };
    expect(parseSavedCart(JSON.stringify([line])).status).toBe('restored');
  });

  it('drops unknown extra fields', () => {
    const saved = parseSavedCart(JSON.stringify([{ ...LINE, secret: 'x' }]));
    expect(saved.lines[0]).toEqual(LINE);
  });

  // ADR-002 Amendment 3: what "unreadable" means.
  it.each([
    ['not JSON', '{oops'],
    ['not a list', JSON.stringify({ lines: [LINE] })],
    ['a line is not an object', JSON.stringify([LINE, 'x'])],
    ['a missing field', JSON.stringify([{ ...LINE, grind: undefined }])],
    ['a field of the wrong type', JSON.stringify([{ ...LINE, packagePrice: '1200' }])],
    ['an empty lineId', JSON.stringify([{ ...LINE, lineId: '' }])],
    ['Cart Quantity 0', JSON.stringify([{ ...LINE, cartQuantity: 0 }])],
    ['Cart Quantity 11', JSON.stringify([{ ...LINE, cartQuantity: 11 }])],
    ['Cart Quantity not whole', JSON.stringify([{ ...LINE, cartQuantity: 1.5 }])],
    ['more than 20 lines', JSON.stringify(Array.from({ length: 21 }, (_, i) => ({ ...LINE, lineId: `l${i}` })))],
    ['a duplicate lineId', JSON.stringify([LINE, { ...LINE, amount: '500g' }])],
  ])('%s → the whole saved Cart is unreadable (EC-18)', (_name, text) => {
    expect(parseSavedCart(text)).toEqual({ status: 'unreadable', lines: [] });
  });

  it('one bad line makes the whole Cart unreadable — no line is silently dropped', () => {
    const good = { ...LINE, lineId: 'good' };
    const bad = { ...LINE, lineId: 'bad', cartQuantity: 99 };
    expect(parseSavedCart(JSON.stringify([good, bad])).lines).toEqual([]);
  });
});

describe('loadCart / saveCart', () => {
  it('saves under "coffeeCraftCart" and reads the same Cart back after a reload', () => {
    const storage = memoryStorage();
    saveCart([LINE], storage);
    expect(Object.keys(storage.data)).toEqual([CART_STORAGE_KEY]);
    expect(loadCart(storage)).toEqual({ status: 'restored', lines: [LINE] });
  });

  it('reports unreadable when storage cannot be read', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(loadCart(storage).status).toBe('unreadable');
  });

  it('throws when the Cart cannot be saved (the add is then treated as failed)', () => {
    const storage = {
      setItem: () => {
        throw new Error('quota exceeded');
      },
    };
    expect(() => saveCart([LINE], storage)).toThrow();
  });
});

// S-12: accessory lines are saved and restored with coffee lines.

describe('S-12 accessory lines in the saved Cart', () => {
  const accessory = { lineId: 'x1', accessoryId: 'A1', name: 'Espresso Cup', price: 850, cartQuantity: 2, type: 'accessory', imageUrl: '/images/cup.jpg' };
  const coffee = { lineId: 'c1', productId: 'P1', name: 'Classic Blend', beanType: 'Arabica', roastLevel: 'Medium', grind: 'Whole Bean', amount: '250g', cartQuantity: 1, packagePrice: 1200 };

  it('restores a Cart with coffee and accessory lines', () => {
    const result = parseSavedCart(JSON.stringify([coffee, accessory]));
    expect(result).toEqual({ status: 'restored', lines: [coffee, accessory] });
  });

  it('restores an older accessory line without imageUrl, with imageUrl null', () => {
    const { imageUrl, ...older } = accessory;
    expect(imageUrl).toBe('/images/cup.jpg');
    expect(parseSavedCart(JSON.stringify([older])).lines).toEqual([{ ...older, imageUrl: null }]);
    expect(parseSavedCart(JSON.stringify([{ ...accessory, imageUrl: 5 }])).status).toBe('unreadable');
  });

  it('treats a damaged accessory line as an unreadable Cart (EC-18)', () => {
    expect(parseSavedCart(JSON.stringify([coffee, { ...accessory, price: 'x' }])).status).toBe('unreadable');
    expect(parseSavedCart(JSON.stringify([{ ...accessory, cartQuantity: 11 }])).status).toBe('unreadable');
    expect(parseSavedCart(JSON.stringify([{ ...coffee, type: 'gift' }])).status).toBe('unreadable');
  });
});
