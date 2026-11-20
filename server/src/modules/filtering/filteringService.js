// Filtering: applies the filter criteria of PRD BR-21 to the Product list.
//   - Bean Type, Roast Level and Strength are combined with AND.
//   - Several values inside one filter are combined with OR.
//   - Bean Type and Roast Level match any SUPPORTED option of the Product, even if it is
//     currently unavailable.
//   - Strength groups: Mild = 1–2, Medium = 3, Strong = 4–5.
//   - "Available only" hides Products that are unavailable.
// An empty filter (no values) does not narrow the list, so no filter shows every Product.
import { listProducts } from '../catalog/index.js';

export const STRENGTH_GROUPS = {
  Mild: [1, 2],
  Medium: [3],
  Strong: [4, 5],
};

function matchesAny(selected, productValues) {
  return selected.length === 0 || selected.some((value) => productValues.includes(value));
}

function matchesStrength(selectedGroups, strengthValue) {
  return (
    selectedGroups.length === 0 ||
    selectedGroups.some((group) => STRENGTH_GROUPS[group].includes(strengthValue))
  );
}

/**
 * @param {Array} products Product summaries from the Product Catalog.
 * @param {{ beanTypes?: string[], roastLevels?: string[], strengths?: string[], availableOnly?: boolean }} criteria
 */
export function filterProducts(products, criteria = {}) {
  const { beanTypes = [], roastLevels = [], strengths = [], availableOnly = false } = criteria;

  return products.filter(
    (product) =>
      matchesAny(beanTypes, product.beanTypes) &&
      matchesAny(roastLevels, product.roastLevels) &&
      matchesStrength(strengths, product.strength.value) &&
      (!availableOnly || product.available),
  );
}

export async function findMatchingProducts(criteria) {
  const products = await listProducts();
  return filterProducts(products, criteria);
}
