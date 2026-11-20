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
