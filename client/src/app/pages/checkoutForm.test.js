import { describe, it, expect } from 'vitest';
import {
  CHECKOUT_MESSAGES,
  EMPTY_DETAILS,
  firstInvalidField,
  validateCheckoutDetails,
} from './checkoutForm.js';

const VALID = {
  fullName: 'Ayesha Khan',
  phone: '0300 1234567',
  email: 'ayesha@example.com',
  address: 'House 12, Street 4, F-7, Islamabad',
};

describe('validateCheckoutDetails (PRD v1.4 BR-27)', () => {
  it('accepts complete, valid details', () => {
    expect(validateCheckoutDetails(VALID)).toEqual({});
  });

  it('names every missing field (AC-CO-03)', () => {
    expect(validateCheckoutDetails(EMPTY_DETAILS)).toEqual({
      fullName: CHECKOUT_MESSAGES.fullNameMissing,
      phone: CHECKOUT_MESSAGES.phoneMissing,
      email: CHECKOUT_MESSAGES.emailMissing,
      address: CHECKOUT_MESSAGES.addressMissing,
    });
  });

  it('treats text of only spaces as missing', () => {
    const errors = validateCheckoutDetails({ ...VALID, fullName: '   ', address: '  ' });
    expect(errors).toEqual({
      fullName: CHECKOUT_MESSAGES.fullNameMissing,
      address: CHECKOUT_MESSAGES.addressMissing,
    });
  });

  it('phone: 10 and 15 digits are accepted (boundaries)', () => {
    expect(validateCheckoutDetails({ ...VALID, phone: '0300123456' })).toEqual({});
    expect(validateCheckoutDetails({ ...VALID, phone: '+92 300 123 4567' })).toEqual({});
    expect(validateCheckoutDetails({ ...VALID, phone: '123456789012345' })).toEqual({});
    expect(validateCheckoutDetails({ ...VALID, phone: '0300-1234567' })).toEqual({});
  });

  it('phone: 9 or 16 digits, letters, or a "+" in the middle are rejected (AC-CO-04)', () => {
    for (const phone of ['030012345', '1234567890123456', '0300abc4567', '0300+1234567', '+ 0300']) {
      expect(validateCheckoutDetails({ ...VALID, phone })).toEqual({ phone: CHECKOUT_MESSAGES.phoneInvalid });
    }
  });

  it('email: rejects addresses without "@", domain dot or with spaces (AC-CO-04)', () => {
    for (const email of ['ayesha', 'ayesha@example', 'ayesha @example.com', '@example.com']) {
      expect(validateCheckoutDetails({ ...VALID, email })).toEqual({ email: CHECKOUT_MESSAGES.emailInvalid });
    }
  });

  it('gives the first invalid field in form order', () => {
    expect(firstInvalidField(validateCheckoutDetails({ ...VALID, email: '', phone: '1' }))).toBe('phone');
    expect(firstInvalidField({})).toBeNull();
  });
});
