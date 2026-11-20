import { describe, it, expect } from 'vitest';
import {
  addLine,
  addLimitProblem,
  isSameConfiguration,
  CartLimitError,
  CART_QUANTITY_LIMIT_MESSAGE,
  CART_LINES_LIMIT_MESSAGE,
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
