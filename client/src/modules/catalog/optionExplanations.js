// Fixed display text from PRD 6.5 (AGENTS.md section 3: this file holds the full category lists).
// Display only: whether an option is supported or available for a Product is decided by the
// server (ADR-005 Amendment 2, rule 9).

// Every option of each category, in PRD order. The Customization screen shows the ones a
// Product does not list as "Not offered" (PRD BR-14(i)).
export const OPTION_CATEGORIES = {
  beanType: ['Arabica', 'Robusta', 'Arabica–Robusta'],
  roastLevel: ['Light', 'Medium', 'Dark'],
  grind: ['Whole Bean', 'Espresso', 'Filter', 'French Press'],
  amount: ['250g', '500g', '1kg'],
};

// Strength scale (PRD 6.5): the five levels, for the strength meter on the Taste Information page.
export const STRENGTH_LEVELS = ['Very Mild', 'Mild', 'Medium', 'Strong', 'Very Strong'];

// Strength scale (PRD 6.5). The Product's own label ("3 — Medium") comes from the server.
export const STRENGTH_SCALE_TEXT =
  'Strength scale: 1 Very Mild, 2 Mild, 3 Medium, 4 Strong, 5 Very Strong. ' +
  'Strength is a fixed value of the Product; it does not change with customization.';

// Novice-friendly explanations (PRD 6.5).
export const OPTION_EXPLANATIONS = {
  beanType: {
    Arabica: 'Smoother, slightly sweet, less bitter.',
    Robusta: 'Stronger, more bitter, more caffeine.',
    'Arabica–Robusta': 'A balance of smooth and strong.',
  },
  roastLevel: {
    Light: 'Bright and fruity.',
    Medium: 'Balanced.',
    Dark: 'Bold, smoky, more bitter.',
  },
  grind: {
    'Whole Bean': 'Grind it yourself.',
    Espresso: 'Very fine.',
    Filter: 'Medium.',
    'French Press': 'Coarse.',
  },
};
