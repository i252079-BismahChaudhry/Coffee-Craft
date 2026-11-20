// Product Catalog: reads catalogue records and shapes them for the API
// (field names: ADR-005 Amendment 2, operations 1 and 2). Uses no other module.
import { findAllProducts, findProductById } from './catalogRepository.js';

// Strength scale (PRD 6.5). The label is derived by the server (PRD 13.1).
const STRENGTH_LABELS = {
  1: 'Very Mild',
  2: 'Mild',
  3: 'Medium',
  4: 'Strong',
  5: 'Very Strong',
};

// Exported for other modules that need the same label (S-03).
export function strengthOf(value) {
  return { value, label: STRENGTH_LABELS[value] ?? null };
}

function emptyToNull(text) {
  return typeof text === 'string' && text.trim() !== '' ? text : null;
}

function optionNames(options) {
  return options.map((option) => option.name);
}

function toOption({ name, isDefault, available }) {
  return { name, isDefault, available };
}

function toProductSummary(product) {
  return {
    productId: product.productId,
    name: product.name,
    basePrice: product.basePrice,
    strength: strengthOf(product.strength),
    tasteTags: [...product.tasteTags],
    origin: emptyToNull(product.origin),
    available: product.available,
    beanTypes: optionNames(product.options.beanType),
    roastLevels: optionNames(product.options.roastLevel),
  };
}

function toProductDetail(product) {
  return {
    ...toProductSummary(product),
    description: emptyToNull(product.description),
    brewingSuggestion: emptyToNull(product.brewingSuggestion),
    lastUpdated: product.lastUpdated,
    options: {
      beanType: product.options.beanType.map((option) => ({
        ...toOption(option),
        surcharge: option.surcharge,
      })),
      roastLevel: product.options.roastLevel.map(toOption),
      grind: product.options.grind.map(toOption),
      amount: product.options.amount.map(toOption),
    },
  };
}

const byProductId = (a, b) =>
  a.productId.localeCompare(b.productId, undefined, { numeric: true });

export async function listProducts() {
  const products = await findAllProducts();
  return [...products].sort(byProductId).map(toProductSummary);
}

// Returns null when the Product is not in the catalogue.
export async function getProduct(productId) {
  const product = await findProductById(productId);
  return product ? toProductDetail(product) : null;
}
