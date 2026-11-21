// Cart line rules held by the browser (PRD BR-16, EC-20; ADR-005 Amendment 2, rule 6):
// line identity, merging the same configuration, Cart Quantity 1 to 10, at most 20 lines.
// Coffee line prices are never calculated here. S-12 accessory lines are the one exception (team
// decision, 21 Nov 2026): they are not sent to the server, so their line total and their part of
// the subtotal are price × Cart Quantity in the browser.
import { MAX_CART_LINES, ACCESSORY_LINE, isAccessoryLine } from './cartStorage.js';
import { CART_QUANTITY_MAX } from './CartQuantityControl.jsx';

export const CART_QUANTITY_LIMIT_MESSAGE = 'Cart Quantity must be between 1 and 10.';
export const CART_LINES_LIMIT_MESSAGE = 'Your Cart can hold at most 20 different items.';
// Local Storage refused a Cart change, or "Save changes" could not be completed. Not in PRD
// Appendix A; the team's S-06 wording (see the S-06 and S-09 notes).
export const SAVE_FAILED_MESSAGE = 'Your Cart could not be saved. Please try again.';
export const EDIT_MERGE_LIMIT_MESSAGE =
  'An identical item is already in your Cart. Together they would exceed Cart Quantity 10.';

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

// Another line (not the one being edited) with the same configuration as the edited line.
function findOtherSameLine(lines, lineId, configuration) {
  return lines.find((line) => line.lineId !== lineId && isSameConfiguration(line, configuration)) ?? null;
}

/**
 * Checks the Cart limits before an edited line is sent to the server (BR-16).
 * @returns {string | null} the limit message (PRD Appendix A), or null when the edit is allowed
 */
export function editLimitProblem(lines, lineId, edited) {
  if (!isCartQuantity(edited.cartQuantity)) return CART_QUANTITY_LIMIT_MESSAGE;
  const other = findOtherSameLine(lines, lineId, edited);
  if (other && other.cartQuantity + edited.cartQuantity > CART_QUANTITY_MAX) return EDIT_MERGE_LIMIT_MESSAGE;
  return null;
}

/**
 * Saves an edited line that the server checked as ok (BR-13, BR-16, EC-14).
 *   - No other line has the new configuration: the line is replaced in place (same lineId).
 *   - Another line has it: the two merge into that other line (it keeps its lineId and place,
 *     as a merge on add does); the Cart Quantities add up; above 10 the edit is blocked.
 * The package price is the one the server just sent for the edited configuration.
 * @param {object} edited { productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice }
 * @returns {Array} the new list of lines (the old list is not changed)
 */
export function editLine(lines, lineId, edited) {
  if (!lines.some((line) => line.lineId === lineId)) {
    throw new Error(`No Cart line with id ${lineId}.`);
  }
  const problem = editLimitProblem(lines, lineId, edited);
  if (problem) throw new CartLimitError(problem);

  const other = findOtherSameLine(lines, lineId, edited);
  if (!other) {
    return lines.map((line) => (line.lineId === lineId ? { ...line, ...edited, lineId } : line));
  }
  return lines
    .filter((line) => line.lineId !== lineId)
    .map((line) =>
      line === other
        ? { ...line, cartQuantity: line.cartQuantity + edited.cartQuantity, packagePrice: edited.packagePrice }
        : line,
    );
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

// ---------- S-12 accessory lines ----------

/**
 * Adds one of an accessory, or adds 1 to its line if it is already in the Cart (max 10, BR-16
 * rule reused). A new line needs room (at most 20 lines).
 * @param {object} accessory { accessoryId, name, price, imageUrl }
 * @param {string} lineId used only when a new line is created
 * @returns {Array} the new list of lines (the old list is not changed)
 */
export function addAccessoryLine(lines, accessory, lineId) {
  const existing = lines.find((line) => isAccessoryLine(line) && line.accessoryId === accessory.accessoryId);
  if (existing) {
    if (existing.cartQuantity + 1 > CART_QUANTITY_MAX) throw new CartLimitError(CART_QUANTITY_LIMIT_MESSAGE);
    return lines.map((line) =>
      line === existing
        ? { ...line, cartQuantity: line.cartQuantity + 1, imageUrl: accessory.imageUrl ?? line.imageUrl ?? null }
        : line,
    );
  }
  if (lines.length >= MAX_CART_LINES) throw new CartLimitError(CART_LINES_LIMIT_MESSAGE);
  return [
    ...lines,
    {
      lineId,
      accessoryId: accessory.accessoryId,
      name: accessory.name,
      price: accessory.price,
      cartQuantity: 1,
      type: ACCESSORY_LINE,
      imageUrl: accessory.imageUrl ?? null,
    },
  ];
}

export function accessoryLineTotal(line) {
  return line.price * line.cartQuantity;
}

export function accessoriesSubtotal(lines) {
  return lines.filter(isAccessoryLine).reduce((total, line) => total + accessoryLineTotal(line), 0);
}
