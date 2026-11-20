import { describe, it, expect } from 'vitest';
import { formatRupees } from './currency.js';

describe('formatRupees', () => {
  it('shows whole rupees with a thousands separator', () => {
    expect(formatRupees(1200)).toBe('Rs. 1,200');
    expect(formatRupees(12800)).toBe('Rs. 12,800');
    expect(formatRupees(0)).toBe('Rs. 0');
  });
});
