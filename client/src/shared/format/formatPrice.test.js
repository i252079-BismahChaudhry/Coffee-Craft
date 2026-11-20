import { describe, it, expect } from 'vitest';
import { formatPrice } from './formatPrice.js';

describe('formatPrice', () => {
  it('formats whole rupees as in the PRD', () => {
    expect(formatPrice(1200)).toBe('Rs. 1,200');
    expect(formatPrice(10800)).toBe('Rs. 10,800');
    expect(formatPrice(12800)).toBe('Rs. 12,800');
    expect(formatPrice(0)).toBe('Rs. 0');
    expect(formatPrice(900)).toBe('Rs. 900');
  });
});
