import { describe, it, expect } from 'vitest';
import { orNotAvailable, formatStrength } from './displayText.js';

describe('orNotAvailable', () => {
  it('shows the text when present and "Not available" when empty (EC-03)', () => {
    expect(orNotAvailable('Ethiopia')).toBe('Ethiopia');
    expect(orNotAvailable(null)).toBe('Not available');
    expect(orNotAvailable('')).toBe('Not available');
    expect(orNotAvailable('   ')).toBe('Not available');
  });
});

describe('formatStrength', () => {
  it('shows number and label (AC-03)', () => {
    expect(formatStrength({ value: 3, label: 'Medium' })).toBe('3 — Medium');
  });

  it('does not invent a label', () => {
    expect(formatStrength(null)).toBe('Not available');
    expect(formatStrength({ value: 3, label: null })).toBe('Not available');
  });
});
