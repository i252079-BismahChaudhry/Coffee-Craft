// Cart line rules held by the browser (PRD BR-16, EC-20; ADR-005 Amendment 2, rule 6):
// line identity, merging the same configuration, Cart Quantity 1 to 10, at most 20 lines.
// No prices are calculated here.
import { MAX_CART_LINES } from './cartStorage.js';
import { CART_QUANTITY_MAX } from './CartQuantityControl.jsx';

export const CART_QUANTITY_LIMIT_MESSAGE = 'Cart Quantity must be between 1 and 10.';
export const CART_LINES_LIMIT_MESSAGE = 'Your Cart can hold at most 20 different items.';

// A Cart line is one Product with one exact configuration (BR-16).
const IDENTITY_KEYS = ['productId', 'beanType', 'roastLevel', 'grind', 'amount'];

export function isSameConfiguration(a, b) {
  return IDENTITY_KEYS.every((key) => a[key] === b[key]);
}

export function findSameLine(lines, configuration) {
  return lines.find((line) => isSameConfiguration(line, configuration)) ?? null;
}

/**
 * Checks the Cart limits before an add is sent to the server.
 * @returns {string | null} the limit message (PRD Appendix A), or null when the add is allowed
 */
export function addLimitProblem(lines, configuration) {
  const sameLine = findSameLine(lines, configuration);
  if (sameLine) {
    return sameLine.cartQuantity + configuration.cartQuantity > CART_QUANTITY_MAX
      ? CART_QUANTITY_LIMIT_MESSAGE
      : null;
  }
  return lines.length >= MAX_CART_LINES ? CART_LINES_LIMIT_MESSAGE : null;
}

export class CartLimitError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CartLimitError';
  }
}

export function isCartQuantity(value) {
  return Number.isInteger(value) && value >= 1 && value <= CART_QUANTITY_MAX;
}

/**
 * Sets the Cart Quantity of one line (BR-16: a whole number from 1 to 10; EC-20 blocks others).
 * @returns {Array} the new list of lines (the old list is not changed)
 */
export function changeCartQuantity(lines, lineId, cartQuantity) {
  if (!isCartQuantity(cartQuantity)) throw new CartLimitError(CART_QUANTITY_LIMIT_MESSAGE);
  if (!lines.some((line) => line.lineId === lineId)) {
    throw new Error(`No Cart line with id ${lineId}.`);
  }
  return lines.map((line) => (line.lineId === lineId ? { ...line, cartQuantity } : line));
}

/** Removes one line (BR-16). Other lines are not changed. */
export function removeLine(lines, lineId) {
  return lines.filter((line) => line.lineId !== lineId);
}

/**
 * BR-17 / EC-19: compares the stored prices with the prices of a Cart check. No price is
 * calculated: the new price is the one the server sent. Lines without a price (invalid,
 * no longer offered) keep their stored price.
 * @returns {{ prices: Object<string, number>, notices: Object<string, { from: number, to: number }> }}
 *   both keyed by lineId, only for lines whose price changed
 */
export function findPriceChanges(storedLines, checkedLines) {
  const prices = {};
  const notices = {};
  for (const checked of checkedLines) {
    const stored = storedLines.find((line) => line.lineId === checked.lineId);
    if (!stored || checked.packagePrice === null || checked.packagePrice === undefined) continue;
    if (checked.packagePrice !== stored.packagePrice) {
      prices[checked.lineId] = checked.packagePrice;
      notices[checked.lineId] = { from: stored.packagePrice, to: checked.packagePrice };
    }
  }
  return { prices, notices };
}

/**
 * Adds a checked line, or merges it into the line with the same configuration (BR-16).
 * A merged line keeps its lineId, gets the larger Cart Quantity and the price just shown.
 * @returns {Array} the new list of lines (the old list is not changed)
 */
export function addLine(lines, line) {
  const problem = addLimitProblem(lines, line);
  if (problem) throw new CartLimitError(problem);

  const sameLine = findSameLine(lines, line);
  if (!sameLine) return [...lines, line];
  return lines.map((existing) =>
    existing === sameLine
      ? {
          ...existing,
          cartQuantity: existing.cartQuantity + line.cartQuantity,
          packagePrice: line.packagePrice,
        }
      : existing,
  );
}
