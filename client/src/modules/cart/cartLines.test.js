import { describe, it, expect } from 'vitest';
import {
  changeCartQuantity,
  removeLine,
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
