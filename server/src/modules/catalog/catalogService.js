// Product Catalog: reads Products and shapes them for the Product list (ADR-005 Amendment 2, rule 1).
import { findAllProducts } from './catalogRepository.js';

// Strength scale (PRD 6.5). The label is derived by the server from the number (PRD 13.1).
const STRENGTH_LABELS = {
  1: 'Very Mild',
  2: 'Mild',
  3: 'Medium',
  4: 'Strong',
  5: 'Very Strong',
};

export function strengthOf(value) {
  return { value, label: STRENGTH_LABELS[value] ?? null };
}

// The fields of one Product in GET /api/products.
// beanTypes and roastLevels list every supported option, available or not.
export function toProductSummary(product) {
  return {
    productId: product.productId,
    name: product.name,
    basePrice: product.basePrice,
    strength: strengthOf(product.strength),
    tasteTags: [...product.tasteTags],
    origin: product.origin ?? null,
    available: product.available,
    beanTypes: product.options.beanType.map((option) => option.name),
    roastLevels: product.options.roastLevel.map((option) => option.name),
  };
}

export async function listProducts() {
  const products = await findAllProducts();
  return products.map(toProductSummary);
}
