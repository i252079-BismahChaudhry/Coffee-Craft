import { describe, it, expect } from 'vitest';
import { hasPreviousEntry } from './useBack.js';

describe('hasPreviousEntry', () => {
  it('is false on the first entry of the app (screen opened directly)', () => {
    expect(hasPreviousEntry('default')).toBe(false);
    expect(hasPreviousEntry(undefined)).toBe(false);
  });

  it('is true after navigating inside the app', () => {
    expect(hasPreviousEntry('x7k2m9')).toBe(true);
  });
});
