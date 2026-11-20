// The six-Product sample catalogue, exactly as in PRD section 6.5.
// Used by seed.js (MongoDB) and by the tests in place of the database (ADR-002 Amendment 2).
//
// Seed availability: everything is available except
//   - P6 Decaf Smooth (Product unavailable)
//   - P5 Highland Single Origin, Dark Roast (option unavailable)
//
// Option order follows the PRD table. Surcharges are per 250g (PRD BR-15).

const LAST_UPDATED = '2026-11-19'; // PRD 13.1

function option(name, { isDefault = false, available = true } = {}) {
  return { name, isDefault, available };
}

function beanType(name, surcharge, { isDefault = false, available = true } = {}) {
  return { name, surcharge, isDefault, available };
}

const seedProducts = [
  {
    productId: 'P1',
    name: 'Classic Blend',
    description: 'A smooth, balanced everyday coffee with nutty and caramel notes.',
    origin: 'Brazil, Colombia',
    brewingSuggestion: 'Works well with a filter or French press.',
    basePrice: 1200,
    strength: 3,
    tasteTags: ['Nutty', 'Caramel'],
    available: true,
    options: {
      beanType: [
        beanType('Arabica', 0, { isDefault: true }),
        beanType('Arabica–Robusta', 100),
      ],
      roastLevel: [option('Medium', { isDefault: true }), option('Light'), option('Dark')],
      grind: [
        option('Whole Bean', { isDefault: true }),
        option('Espresso'),
        option('Filter'),
        option('French Press'),
      ],
      amount: [option('250g', { isDefault: true }), option('500g'), option('1kg')],
    },
    lastUpdated: LAST_UPDATED,
  },
  {
    productId: 'P2',
    name: 'Espresso Blend',
    description: 'A bold blend made for espresso, with chocolate and smoky notes.',
    origin: 'Brazil, Vietnam',
    brewingSuggestion: 'Best as espresso or in a moka pot.',
    basePrice: 1400,
    strength: 4,
    tasteTags: ['Chocolatey', 'Smoky'],
    available: true,
    options: {
      beanType: [
        beanType('Arabica–Robusta', 0, { isDefault: true }),
        beanType('Arabica', 200),
      ],
      roastLevel: [option('Medium', { isDefault: true }), option('Dark')],
      grind: [option('Espresso', { isDefault: true }), option('Whole Bean')],
      amount: [option('250g', { isDefault: true }), option('500g'), option('1kg')],
    },
    lastUpdated: LAST_UPDATED,
  },
  {
    productId: 'P3',
    name: 'Morning Sunrise',
    description: 'A light, bright coffee with fruity and floral notes.',
    origin: 'Ethiopia',
    brewingSuggestion: 'Best with a filter or pour-over.',
    basePrice: 1100,
    strength: 2,
    tasteTags: ['Fruity', 'Floral'],
    available: true,
    options: {
      beanType: [
        beanType('Arabica', 0, { isDefault: true }),
        beanType('Arabica–Robusta', 100),
      ],
      roastLevel: [option('Light', { isDefault: true }), option('Medium')],
      grind: [option('Filter', { isDefault: true }), option('French Press'), option('Whole Bean')],
      amount: [option('250g', { isDefault: true }), option('500g'), option('1kg')],
    },
    lastUpdated: LAST_UPDATED,
  },
  {
    productId: 'P4',
    name: 'Midnight Dark',
    description: 'A very strong, dark roast with deep smoky notes.',
    origin: 'Vietnam',
    brewingSuggestion: 'Best as espresso or with milk.',
    basePrice: 1300,
    strength: 5,
    tasteTags: ['Smoky', 'Chocolatey'],
    available: true,
    options: {
      beanType: [
        beanType('Arabica–Robusta', 0, { isDefault: true }),
        beanType('Robusta', 0),
        beanType('Arabica', 150),
      ],
      roastLevel: [option('Dark', { isDefault: true })], // fixed
      grind: [
        option('Espresso', { isDefault: true }),
        option('Filter'),
        option('French Press'),
        option('Whole Bean'),
      ],
      amount: [option('250g', { isDefault: true }), option('500g'), option('1kg')],
    },
    lastUpdated: LAST_UPDATED,
  },
  {
    productId: 'P5',
    name: 'Highland Single Origin',
    description: 'A single-origin coffee from Colombia with fruity and caramel notes.',
    origin: 'Colombia',
    brewingSuggestion: 'Best with a filter or pour-over.',
    basePrice: 1800,
    strength: 3,
    tasteTags: ['Fruity', 'Caramel'],
    available: true,
    options: {
      beanType: [beanType('Arabica', 0, { isDefault: true })], // fixed
      roastLevel: [
        option('Medium', { isDefault: true }),
        option('Light'),
        option('Dark', { available: false }), // seed: option unavailable
      ],
      grind: [
        option('Whole Bean', { isDefault: true }),
        option('Filter'),
        option('French Press'),
        option('Espresso'),
      ],
      amount: [option('250g', { isDefault: true }), option('500g')],
    },
    lastUpdated: LAST_UPDATED,
  },
  {
    productId: 'P6',
    name: 'Decaf Smooth',
    description: 'A smooth decaffeinated coffee with nutty and caramel notes.',
    origin: 'Colombia',
    brewingSuggestion: 'Best with a French press or filter.',
    basePrice: 1500,
    strength: 2,
    tasteTags: ['Nutty', 'Caramel'],
    available: false, // seed: Product unavailable
    options: {
      beanType: [beanType('Arabica', 0, { isDefault: true })], // fixed
      roastLevel: [option('Medium', { isDefault: true }), option('Light')],
      grind: [option('Whole Bean', { isDefault: true }), option('Filter'), option('French Press')],
      amount: [option('250g', { isDefault: true }), option('500g')],
    },
    lastUpdated: LAST_UPDATED,
  },
];

export default seedProducts;
