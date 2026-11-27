// S-14 demo Checkout (PRD v1.4, FR-14, BR-26, BR-27): the contact details form.
// The details are checked in the browser only, because they are never sent to the server and
// never saved (ADR-006 Amendment 2, ADR-003 Amendment 3). These checks are about the form only;
// no coffee rule (validation, pricing, availability) is decided here.

export const CHECKOUT_FIELDS = ['fullName', 'phone', 'email', 'address'];

export const EMPTY_DETAILS = { fullName: '', phone: '', email: '', address: '' };

// Exact texts (PRD v1.4 Appendix A).
export const CHECKOUT_MESSAGES = {
  fullNameMissing: 'Please enter your full name.',
  phoneMissing: 'Please enter your phone number.',
  phoneInvalid: 'Please enter a valid phone number (10 to 15 digits).',
  emailMissing: 'Please enter your email address.',
  emailInvalid: 'Please enter a valid email address.',
  addressMissing: 'Please enter your delivery address.',
};

// Digits with optional spaces or dashes, and an optional leading "+" (BR-27).
const PHONE_PATTERN = /^\+?[0-9][0-9 -]*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function digitCount(text) {
  return text.replace(/[^0-9]/g, '').length;
}

/**
 * Checks the contact details (PRD BR-27).
 * @param {{ fullName: string, phone: string, email: string, address: string }} details
 * @returns {Object<string, string>} one message per field with a problem; empty when all are fine
 */
export function validateCheckoutDetails(details) {
  const errors = {};
  const fullName = (details.fullName ?? '').trim();
  const phone = (details.phone ?? '').trim();
  const email = (details.email ?? '').trim();
  const address = (details.address ?? '').trim();

  if (!fullName) errors.fullName = CHECKOUT_MESSAGES.fullNameMissing;

  if (!phone) errors.phone = CHECKOUT_MESSAGES.phoneMissing;
  else if (!PHONE_PATTERN.test(phone) || digitCount(phone) < 10 || digitCount(phone) > 15) {
    errors.phone = CHECKOUT_MESSAGES.phoneInvalid;
  }

  if (!email) errors.email = CHECKOUT_MESSAGES.emailMissing;
  else if (!EMAIL_PATTERN.test(email)) errors.email = CHECKOUT_MESSAGES.emailInvalid;

  if (!address) errors.address = CHECKOUT_MESSAGES.addressMissing;

  return errors;
}

/** The first field (in form order) that has a problem, or null. */
export function firstInvalidField(errors) {
  return CHECKOUT_FIELDS.find((field) => field in errors) ?? null;
}
