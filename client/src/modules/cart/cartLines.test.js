import { describe, it, expect } from 'vitest';
import {
  addAccessoryLine,
  accessoryLineTotal,
  accessoriesSubtotal,
  findPriceChanges,
  changeCartQuantity,
  removeLine,
  addLine,
  addLimitProblem,
  editLine,
  editLimitProblem,
  isSameConfiguration,
  CartLimitError,
  CART_QUANTITY_LIMIT_MESSAGE,
  CART_LINES_LIMIT_MESSAGE,
  EDIT_MERGE_LIMIT_MESSAGE,
} from './cartLines.js';

// PRD 9.1 Example 1.
const EXAMPLE_1 = {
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

describe('isSameConfiguration', () => {
  it('compares Product and all four selections, not Cart Quantity or lineId', () => {
    expect(isSameConfiguration(EXAMPLE_1, { ...EXAMPLE_1, lineId: 'b', cartQuantity: 5 })).toBe(true);
    for (const key of ['productId', 'beanType', 'roastLevel', 'grind', 'amount']) {
      expect(isSameConfiguration(EXAMPLE_1, { ...EXAMPLE_1, [key]: 'other' })).toBe(false);
    }
  });
});

describe('addLine (BR-16)', () => {
  it('adds a first line', () => {
    expect(addLine([], EXAMPLE_1)).toEqual([EXAMPLE_1]);
  });

  it('AC-CA-01: adding Example 1 twice gives one line with Cart Quantity 2', () => {
    const lines = addLine(addLine([], EXAMPLE_1), { ...EXAMPLE_1, lineId: 'b' });
    expect(lines).toEqual([{ ...EXAMPLE_1, cartQuantity: 2 }]);
  });

  it('AC-CA-02: Classic Blend with a different Roast Level is a new line', () => {
    const lines = addLine([EXAMPLE_1], { ...EXAMPLE_1, lineId: 'b', roastLevel: 'Dark' });
    expect(lines.map((l) => l.lineId)).toEqual(['a', 'b']);
  });

  it('does not change the list it was given', () => {
    const lines = [EXAMPLE_1];
    addLine(lines, { ...EXAMPLE_1, lineId: 'b' });
    expect(lines).toEqual([EXAMPLE_1]);
  });

  it('AC-CA-03: a merge above Cart Quantity 10 is blocked with the limit message', () => {
    const lines = [{ ...EXAMPLE_1, cartQuantity: 9 }];
    expect(addLimitProblem(lines, { ...EXAMPLE_1, cartQuantity: 1 })).toBeNull();
    expect(addLimitProblem(lines, { ...EXAMPLE_1, cartQuantity: 2 })).toBe(CART_QUANTITY_LIMIT_MESSAGE);
    expect(() => addLine(lines, { ...EXAMPLE_1, lineId: 'b', cartQuantity: 2 })).toThrow(CartLimitError);
  });

  it('AC-CA-03: a 21st line is blocked, but merging into a full Cart is allowed', () => {
    const full = Array.from({ length: 20 }, (_, i) => ({ ...EXAMPLE_1, lineId: `l${i}`, productId: `P${i}` }));
    expect(addLimitProblem(full, { ...EXAMPLE_1, productId: 'P99' })).toBe(CART_LINES_LIMIT_MESSAGE);
    expect(addLimitProblem(full, { ...EXAMPLE_1, productId: 'P3' })).toBeNull();
  });
});

describe('changeCartQuantity (BR-16, EC-20)', () => {
  const lines = [EXAMPLE_1, { ...EXAMPLE_1, lineId: 'b', roastLevel: 'Dark' }];

  it('changes only that line', () => {
    expect(changeCartQuantity(lines, 'b', 3)).toEqual([EXAMPLE_1, { ...lines[1], cartQuantity: 3 }]);
  });

  it('accepts the limits 1 and 10', () => {
    expect(changeCartQuantity(lines, 'a', 1)[0].cartQuantity).toBe(1);
    expect(changeCartQuantity(lines, 'a', 10)[0].cartQuantity).toBe(10);
  });

  it.each([0, 11, 2.5, '3', null])('blocks %s with the limit message (AC-CA-03)', (value) => {
    expect(() => changeCartQuantity(lines, 'a', value)).toThrow(CartLimitError);
    expect(() => changeCartQuantity(lines, 'a', value)).toThrow(CART_QUANTITY_LIMIT_MESSAGE);
  });

  it('does not change the list it was given', () => {
    changeCartQuantity(lines, 'a', 5);
    expect(lines[0].cartQuantity).toBe(1);
  });

  it('throws for an unknown line instead of silently doing nothing', () => {
    expect(() => changeCartQuantity(lines, 'nope', 2)).toThrow();
  });
});

describe('removeLine (BR-16)', () => {
  it('removes only that line and keeps the order of the others', () => {
    const lines = [EXAMPLE_1, { ...EXAMPLE_1, lineId: 'b' }, { ...EXAMPLE_1, lineId: 'c' }];
    expect(removeLine(lines, 'b').map((l) => l.lineId)).toEqual(['a', 'c']);
  });

  it('removing the last line gives an empty Cart', () => {
    expect(removeLine([EXAMPLE_1], 'a')).toEqual([]);
  });
});

describe('findPriceChanges (BR-17, EC-19)', () => {
  const checked = (lineId, status, packagePrice) => ({ lineId, status, problems: [], packagePrice, lineTotal: null });

  it('Example 8: Rs. 1,200 → Rs. 1,300 is reported for that line only', () => {
    const lines = [EXAMPLE_1, { ...EXAMPLE_1, lineId: 'b', amount: '500g', packagePrice: 2400 }];
    expect(findPriceChanges(lines, [checked('a', 'ok', 1300), checked('b', 'ok', 2400)])).toEqual({
      prices: { a: 1300 },
      notices: { a: { from: 1200, to: 1300 } },
    });
  });

  it('an unavailable line that is still priced gets its new price too', () => {
    expect(findPriceChanges([EXAMPLE_1], [checked('a', 'unavailable', 1250)]).prices).toEqual({ a: 1250 });
  });

  it('a line with no price (invalid, no longer offered) keeps its stored price', () => {
    expect(findPriceChanges([EXAMPLE_1], [checked('a', 'invalid', null)])).toEqual({ prices: {}, notices: {} });
    expect(findPriceChanges([EXAMPLE_1], [checked('a', 'no_longer_offered', null)])).toEqual({
      prices: {},
      notices: {},
    });
  });

  it('no change gives no notice', () => {
    expect(findPriceChanges([EXAMPLE_1], [checked('a', 'ok', 1200)])).toEqual({ prices: {}, notices: {} });
  });

  it('ignores lines the Cart no longer has', () => {
    expect(findPriceChanges([], [checked('a', 'ok', 1300)])).toEqual({ prices: {}, notices: {} });
  });
});

// S-09 Edit Cart line (BR-13, BR-16, EC-14). PRD 9.1 Examples 2 and 4 with Example 1 above.
describe('editLine (BR-16)', () => {
  const EXAMPLE_2 = {
    ...EXAMPLE_1,
    lineId: 'b',
    beanType: 'Arabica–Robusta',
    roastLevel: 'Dark',
    grind: 'Espresso',
    amount: '500g',
    cartQuantity: 2,
    packagePrice: 2600,
  };
  const EXAMPLE_4 = {
    ...EXAMPLE_1,
    lineId: 'c',
    productId: 'P2',
    name: 'Espresso Blend',
    beanType: 'Arabica',
    roastLevel: 'Dark',
    grind: 'Espresso',
    amount: '1kg',
    packagePrice: 6400,
  };
  const CART = [EXAMPLE_1, EXAMPLE_2, EXAMPLE_4];
  // What the Customization screen sends: the configuration without lineId or stored price.
  const configurationOf = ({ lineId: _lineId, packagePrice: _price, ...rest }) => rest;

  it('Example 7 / AC-AV-05: line 2 edited to Arabica is replaced in place with Rs. 2,400, Cart Quantity 2', () => {
    const edited = { ...configurationOf(EXAMPLE_2), beanType: 'Arabica', packagePrice: 2400 };
    expect(editLine(CART, 'b', edited)).toEqual([
      EXAMPLE_1,
      { ...EXAMPLE_2, beanType: 'Arabica', packagePrice: 2400 },
      EXAMPLE_4,
    ]);
  });

  it('keeps the lineId and the place of the edited line', () => {
    const next = editLine(CART, 'b', { ...configurationOf(EXAMPLE_2), grind: 'Filter', packagePrice: 2600 });
    expect(next.map((l) => l.lineId)).toEqual(['a', 'b', 'c']);
  });

  it('an edit that only changes Cart Quantity replaces the line', () => {
    const next = editLine(CART, 'a', { ...configurationOf(EXAMPLE_1), cartQuantity: 4, packagePrice: 1200 });
    expect(next[0]).toEqual({ ...EXAMPLE_1, cartQuantity: 4 });
  });

  it('identical to another line → the two merge into that line; Cart Quantities add up', () => {
    // Line 2 edited to exactly Example 1's configuration, Cart Quantity 2.
    const edited = { ...configurationOf(EXAMPLE_1), cartQuantity: 2, packagePrice: 1200 };
    expect(editLine(CART, 'b', edited)).toEqual([{ ...EXAMPLE_1, cartQuantity: 3 }, EXAMPLE_4]);
  });

  it('a merge to exactly Cart Quantity 10 is allowed', () => {
    const lines = [{ ...EXAMPLE_1, cartQuantity: 8 }, EXAMPLE_2];
    const edited = { ...configurationOf(EXAMPLE_1), cartQuantity: 2, packagePrice: 1200 };
    expect(editLimitProblem(lines, 'b', edited)).toBeNull();
    expect(editLine(lines, 'b', edited)).toEqual([{ ...EXAMPLE_1, cartQuantity: 10 }]);
  });

  it('a merge above Cart Quantity 10 is blocked with the exact message; the Cart is unchanged', () => {
    const lines = [{ ...EXAMPLE_1, cartQuantity: 9 }, EXAMPLE_2];
    const edited = { ...configurationOf(EXAMPLE_1), cartQuantity: 2, packagePrice: 1200 };
    expect(EDIT_MERGE_LIMIT_MESSAGE).toBe(
      'An identical item is already in your Cart. Together they would exceed Cart Quantity 10.',
    );
    expect(editLimitProblem(lines, 'b', edited)).toBe(EDIT_MERGE_LIMIT_MESSAGE);
    expect(() => editLine(lines, 'b', edited)).toThrow(CartLimitError);
    expect(() => editLine(lines, 'b', edited)).toThrow(EDIT_MERGE_LIMIT_MESSAGE);
    expect(lines).toEqual([{ ...EXAMPLE_1, cartQuantity: 9 }, EXAMPLE_2]);
  });

  it('the edited line itself is never counted as the identical line', () => {
    const lines = [{ ...EXAMPLE_1, cartQuantity: 10 }];
    const edited = { ...configurationOf(EXAMPLE_1), cartQuantity: 10, packagePrice: 1200 };
    expect(editLimitProblem(lines, 'a', edited)).toBeNull();
    expect(editLine(lines, 'a', edited)).toEqual(lines);
  });

  it('a Cart Quantity outside 1 to 10 is blocked (EC-20)', () => {
    const edited = { ...configurationOf(EXAMPLE_1), cartQuantity: 11, packagePrice: 1200 };
    expect(editLimitProblem(CART, 'a', edited)).toBe(CART_QUANTITY_LIMIT_MESSAGE);
  });

  it('an edit is never blocked by the 20-line limit (it does not add a line)', () => {
    const full = Array.from({ length: 20 }, (_, i) => ({ ...EXAMPLE_1, lineId: `l${i}`, productId: `P${i}` }));
    const edited = { ...configurationOf(full[0]), grind: 'Filter', packagePrice: 1200 };
    expect(editLine(full, 'l0', edited)).toHaveLength(20);
  });

  it('throws for an unknown line instead of adding one', () => {
    expect(() => editLine(CART, 'nope', { ...configurationOf(EXAMPLE_1), packagePrice: 1200 })).toThrow();
  });
});

// S-12 accessory lines.

describe('S-12 accessory lines', () => {
  const cup = { accessoryId: 'A1', name: 'Espresso Cup', price: 850, imageUrl: '/images/cup.jpg' };

  it('adds a new accessory line with Cart Quantity 1 and type "accessory"', () => {
    const lines = addAccessoryLine([], cup, 'x1');
    expect(lines).toEqual([
      { lineId: 'x1', accessoryId: 'A1', name: 'Espresso Cup', price: 850, cartQuantity: 1, type: 'accessory', imageUrl: '/images/cup.jpg' },
    ]);
  });

  it('adds 1 to the same accessory instead of a new line, and stops at 10', () => {
    let lines = addAccessoryLine([], cup, 'x1');
    lines = addAccessoryLine(lines, cup, 'x2');
    expect(lines).toHaveLength(1);
    expect(lines[0].cartQuantity).toBe(2);
    const full = [{ ...lines[0], cartQuantity: 10 }];
    expect(() => addAccessoryLine(full, cup, 'x3')).toThrow('Cart Quantity must be between 1 and 10.');
  });

  it('never merges an accessory with a coffee line, and keeps the 20-line limit', () => {
    const coffee = { lineId: 'c1', productId: 'P1', name: 'Classic Blend', beanType: 'Arabica', roastLevel: 'Medium', grind: 'Whole Bean', amount: '250g', cartQuantity: 1, packagePrice: 1200 };
    expect(addAccessoryLine([coffee], cup, 'x1')).toHaveLength(2);
    const twenty = Array.from({ length: 20 }, (_, i) => ({ ...coffee, lineId: `c${i}` }));
    expect(() => addAccessoryLine(twenty, cup, 'x1')).toThrow('Your Cart can hold at most 20 different items.');
  });

  it('line total is price × Cart Quantity; the subtotal counts only accessory lines', () => {
    const line = { lineId: 'x1', accessoryId: 'A1', name: 'Espresso Cup', price: 850, cartQuantity: 3, type: 'accessory' };
    expect(accessoryLineTotal(line)).toBe(2550);
    const coffee = { lineId: 'c1', productId: 'P1', cartQuantity: 2, packagePrice: 1200 };
    expect(accessoriesSubtotal([line, coffee, { ...line, lineId: 'x2', price: 1200, cartQuantity: 1 }])).toBe(3750);
  });
});
