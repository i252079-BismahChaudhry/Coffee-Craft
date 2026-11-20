import { describe, it, expect } from 'vitest';
import { readFilters, writeFilters, hasActiveFilters, toggleValue, EMPTY_FILTERS } from './filterParams.js';

describe('filter choices in the page address', () => {
  it('reads no filters from an empty address', () => {
    expect(readFilters(new URLSearchParams(''))).toEqual(EMPTY_FILTERS);
  });

  it('reads comma-separated values and availableOnly', () => {
    const filters = readFilters(
      new URLSearchParams('beanType=Arabica,Arabica–Robusta&roastLevel=Dark&strength=Strong&availableOnly=true'),
    );
    expect(filters).toEqual({
      beanType: ['Arabica', 'Arabica–Robusta'],
      roastLevel: ['Dark'],
      strength: ['Strong'],
      availableOnly: true,
    });
  });

  it('writes only the filters that are set, with the API parameter names', () => {
    const params = writeFilters({ ...EMPTY_FILTERS, roastLevel: ['Dark'], strength: ['Mild', 'Strong'] });
    expect(Object.fromEntries(params)).toEqual({ roastLevel: 'Dark', strength: 'Mild,Strong' });
    expect(writeFilters(EMPTY_FILTERS).toString()).toBe('');
  });

  it('round-trips through the address', () => {
    const filters = { beanType: ['Robusta'], roastLevel: [], strength: ['Medium'], availableOnly: true };
    expect(readFilters(new URLSearchParams(writeFilters(filters).toString()))).toEqual(filters);
  });

  it('knows when any filter is active', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, availableOnly: true })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, beanType: ['Arabica'] })).toBe(true);
  });

  it('toggles a value on and off', () => {
    const on = toggleValue(EMPTY_FILTERS, 'roastLevel', 'Dark');
    expect(on.roastLevel).toEqual(['Dark']);
    expect(toggleValue(on, 'roastLevel', 'Dark').roastLevel).toEqual([]);
  });
});
