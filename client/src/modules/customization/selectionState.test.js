import { describe, it, expect } from 'vitest';
import {
  defaultSelections,
  areUsableSelections,
  selectionsReducer,
  INITIAL_STATE,
  editKey,
  lineSelections,
} from './selectionState.js';

const CATEGORIES = {
  beanType: ['Arabica', 'Robusta', 'Arabica–Robusta'],
  roastLevel: ['Light', 'Medium', 'Dark'],
  grind: ['Whole Bean', 'Espresso', 'Filter', 'French Press'],
  amount: ['250g', '500g', '1kg'],
};

function option(name, isDefault = false) {
  return { name, isDefault, available: true };
}

// Classic Blend as GET /api/products/P1 sends it (PRD 6.5).
const CLASSIC_BLEND = {
  productId: 'P1',
  options: {
    beanType: [{ ...option('Arabica', true), surcharge: 0 }, { ...option('Arabica–Robusta'), surcharge: 100 }],
    roastLevel: [option('Medium', true), option('Light'), option('Dark')],
    grind: [option('Whole Bean', true), option('Espresso'), option('Filter'), option('French Press')],
    amount: [option('250g', true), option('500g'), option('1kg')],
  },
};

describe('defaultSelections (BR-14(d), AC-05)', () => {
  it('preselects Arabica, Medium, Whole Bean and 250g for Classic Blend', () => {
    expect(defaultSelections(CLASSIC_BLEND)).toEqual({
      beanType: 'Arabica',
      roastLevel: 'Medium',
      grind: 'Whole Bean',
      amount: '250g',
    });
  });

  it('leaves a field empty instead of inventing a default when none is marked', () => {
    const product = structuredClone(CLASSIC_BLEND);
    product.options.grind = product.options.grind.map((o) => ({ ...o, isDefault: false }));
    expect(defaultSelections(product).grind).toBeNull();
  });
});

describe('areUsableSelections (EC-10)', () => {
  it('accepts kept selections, including an option the Product does not offer', () => {
    // A "Not offered" choice is a real user choice; the server flags it, the state keeps it.
    expect(
      areUsableSelections({ beanType: 'Robusta', roastLevel: 'Light', grind: 'Filter', amount: '1kg' }, CATEGORIES),
    ).toBe(true);
  });

  it('accepts an empty (null) field', () => {
    expect(
      areUsableSelections({ beanType: null, roastLevel: 'Light', grind: 'Filter', amount: '1kg' }, CATEGORIES),
    ).toBe(true);
  });

  it.each([
    ['not an object', 'Arabica'],
    ['null', null],
    ['a list', ['Arabica']],
    ['a missing field', { beanType: 'Arabica', roastLevel: 'Medium', grind: 'Whole Bean' }],
    ['an unknown name', { beanType: 'Liberica', roastLevel: 'Medium', grind: 'Whole Bean', amount: '250g' }],
    ['a wrong data type', { beanType: 'Arabica', roastLevel: 'Medium', grind: 'Whole Bean', amount: 250 }],
  ])('treats %s as damaged', (_label, selections) => {
    expect(areUsableSelections(selections, CATEGORIES)).toBe(false);
  });
});

describe('selectionsReducer', () => {
  it('keeps selections per Product (PRD 4.2 rule 5)', () => {
    let state = selectionsReducer(INITIAL_STATE, {
      type: 'reset',
      productId: 'P1',
      selections: defaultSelections(CLASSIC_BLEND),
    });
    state = selectionsReducer(state, { type: 'select', productId: 'P1', field: 'amount', value: '500g' });
    state = selectionsReducer(state, {
      type: 'reset',
      productId: 'P2',
      selections: { beanType: 'Arabica–Robusta', roastLevel: 'Medium', grind: 'Espresso', amount: '250g' },
    });

    expect(state.byProduct.P1.amount).toBe('500g');
    expect(state.byProduct.P1.beanType).toBe('Arabica');
    expect(state.byProduct.P2.amount).toBe('250g');
  });

  it('shows the "selections were lost" notice after a damaged reset, and clears it on the next choice', () => {
    let state = selectionsReducer(INITIAL_STATE, {
      type: 'reset',
      productId: 'P1',
      selections: defaultSelections(CLASSIC_BLEND),
      lost: true,
    });
    expect(state.lostNotice.P1).toBe(true);
    state = selectionsReducer(state, { type: 'select', productId: 'P1', field: 'grind', value: 'Filter' });
    expect(state.lostNotice.P1).toBe(false);
  });

  it('does not change the state for an unknown action', () => {
    expect(selectionsReducer(INITIAL_STATE, { type: 'other' })).toBe(INITIAL_STATE);
  });
});

// S-09: editing a Cart line (BR-16, EC-10).
describe('lineSelections (BR-16)', () => {
  it("opens with the line's values (Example 2)", () => {
    const line = { productId: 'P1', beanType: 'Arabica–Robusta', roastLevel: 'Dark', grind: 'Espresso', amount: '500g' };
    expect(lineSelections(line, CATEGORIES)).toEqual({
      beanType: 'Arabica–Robusta',
      roastLevel: 'Dark',
      grind: 'Espresso',
      amount: '500g',
    });
  });

  it('keeps an option the Product does not offer, so the server can flag it', () => {
    const line = { productId: 'P2', beanType: 'Arabica', roastLevel: 'Light', grind: 'Espresso', amount: '250g' };
    expect(lineSelections(line, CATEGORIES).roastLevel).toBe('Light');
  });

  it('an unknown saved name is left empty, never replaced by another option', () => {
    const line = { productId: 'P1', beanType: 'Arabica', roastLevel: 'Extra Dark', grind: 'Whole Bean', amount: '250g' };
    expect(lineSelections(line, CATEGORIES).roastLevel).toBeNull();
  });
});

describe('selectionsReducer with an edit key (EC-10)', () => {
  it('an edit is kept apart from the new configuration of the same Product', () => {
    let state = selectionsReducer(INITIAL_STATE, {
      type: 'reset',
      productId: 'P1',
      selections: defaultSelections(CLASSIC_BLEND),
    });
    state = selectionsReducer(state, {
      type: 'reset',
      productId: editKey('line-2'),
      selections: { beanType: 'Arabica–Robusta', roastLevel: 'Dark', grind: 'Espresso', amount: '500g' },
    });
    state = selectionsReducer(state, {
      type: 'select',
      productId: editKey('line-2'),
      field: 'beanType',
      value: 'Arabica',
    });
    expect(state.byProduct.P1).toEqual(defaultSelections(CLASSIC_BLEND));
    expect(state.byProduct[editKey('line-2')]).toEqual({
      beanType: 'Arabica',
      roastLevel: 'Dark',
      grind: 'Espresso',
      amount: '500g',
    });
  });

  it('discard forgets only that key', () => {
    const reset = (state, productId) =>
      selectionsReducer(state, { type: 'reset', productId, selections: defaultSelections(CLASSIC_BLEND) });
    let state = reset(reset(INITIAL_STATE, 'P1'), editKey('x'));
    state = selectionsReducer(state, { type: 'discard', productId: editKey('x') });
    expect(Object.keys(state.byProduct)).toEqual(['P1']);
    expect(Object.keys(state.lostNotice)).toEqual(['P1']);
  });
});
