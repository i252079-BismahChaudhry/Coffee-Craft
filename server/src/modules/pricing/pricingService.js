// Pricing: the only place that calculates prices (PRD BR-15, AGENTS.md section 5.4).
//   Configured package price = (base price for 250g × Amount multiplier)
//                            + (Bean Type surcharge per 250g × Amount multiplier)
//   Line total = configured package price × Cart Quantity
// Roast Level and grind have no charge. Whole rupees; no rounding, taxes, fees or discounts.
// The base price and surcharge are read from the Product record given by Product Catalog.
import { AMOUNT_MULTIPLIERS } from './amountMultipliers.js';

/**
 * @param product a Product record (shape of GET /api/products/:productId)
 * @param {{ beanType: string, amount: string }} configuration a configuration Customization found valid
 */
export function calculatePackagePrice(product, { beanType, amount }) {
  const multiplier = AMOUNT_MULTIPLIERS[amount];
  const bean = product.options.beanType.find((option) => option.name === beanType);
  if (multiplier === undefined || !bean) {
    // Only a valid configuration may be priced; reaching this is a programming error.
    throw new Error(`Cannot price ${product.productId} with ${beanType} / ${amount}.`);
  }
  return product.basePrice * multiplier + bean.surcharge * multiplier;
}

export function calculateLineTotal(packagePrice, cartQuantity) {
  return packagePrice * cartQuantity;
}

// Cart subtotal = sum of the line totals it is given (BR-15). The Cart check decides which
// lines count (status ok); Pricing only adds (ADR-005 Amendment 2, rule 8).
export function calculateSubtotal(lineTotals) {
  return lineTotals.reduce((sum, lineTotal) => sum + lineTotal, 0);
}

// Price fields of the quote (ADR-005 Amendment 2, operation 3): the line total only when a
// Cart Quantity was sent.
export function quotePrice(product, configuration) {
  const packagePrice = calculatePackagePrice(product, configuration);
  const lineTotal =
    configuration.cartQuantity === undefined
      ? null
      : calculateLineTotal(packagePrice, configuration.cartQuantity);
  return { packagePrice, lineTotal };
}
