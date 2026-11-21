// Saves and reads the Cart in browser Local Storage (ADR-003 Amendment 1, ADR-002 Amendment 3).
// One key, "coffeeCraftCart", holding a plain list of line objects:
//   { lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice }
// packagePrice is the price shown when the line was added — a snapshot only (BR-17).
// S-12 adds accessory lines in the same list (coffee lines have no type, or type "coffee"):
//   { lineId, accessoryId, name, price, cartQuantity, type: "accessory", imageUrl }
// imageUrl is the decorative photo for the Cart thumbnail (null or missing: the icon is shown).
// Saved data is untrusted: if any part of it is unreadable, the whole saved Cart is (EC-18).

export const CART_STORAGE_KEY = 'coffeeCraftCart';
export const MAX_CART_LINES = 20;

const REQUIRED_TEXT = ['lineId', 'productId', 'name'];
const SELECTION_TEXT = ['beanType', 'roastLevel', 'grind', 'amount'];

function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

export const ACCESSORY_LINE = 'accessory';

export function isAccessoryLine(line) {
  return line?.type === ACCESSORY_LINE;
}

function isCartQuantityValue(value) {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}

function isUsableAccessoryLine(line) {
  return (
    ['lineId', 'accessoryId', 'name'].every((key) => isNonEmptyText(line[key])) &&
    isCartQuantityValue(line.cartQuantity) &&
    Number.isInteger(line.price) &&
    line.price >= 0 &&
    (line.imageUrl === undefined || line.imageUrl === null || typeof line.imageUrl === 'string')
  );
}

function isUsableLine(line) {
  if (typeof line !== 'object' || line === null || Array.isArray(line)) return false;
  if (isAccessoryLine(line)) return isUsableAccessoryLine(line);
  if (line.type !== undefined && line.type !== 'coffee') return false;
  return (
    REQUIRED_TEXT.every((key) => isNonEmptyText(line[key])) &&
    // Option names the catalogue no longer knows are not "damaged"; the server flags them.
    SELECTION_TEXT.every((key) => typeof line[key] === 'string') &&
    Number.isInteger(line.cartQuantity) &&
    line.cartQuantity >= 1 &&
    line.cartQuantity <= 10 &&
    Number.isInteger(line.packagePrice) &&
    line.packagePrice >= 0
  );
}

// Keeps only the known fields, so nothing else stored under the key is carried along.
function toLine(line) {
  if (isAccessoryLine(line)) {
    const { lineId, accessoryId, name, price, cartQuantity, imageUrl = null } = line;
    return { lineId, accessoryId, name, price, cartQuantity, type: ACCESSORY_LINE, imageUrl };
  }
  const { lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice } = line;
  return { lineId, productId, name, beanType, roastLevel, grind, amount, cartQuantity, packagePrice };
}

const UNREADABLE = Object.freeze({ status: 'unreadable', lines: [] });

/**
 * @param {string | null} text the stored value (null when nothing is saved)
 * @returns {{ status: 'empty' | 'restored' | 'unreadable', lines: Array }}
 */
export function parseSavedCart(text) {
  if (text === null || text === undefined) return { status: 'empty', lines: [] };

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return UNREADABLE;
  }
  if (!Array.isArray(data) || data.length > MAX_CART_LINES || !data.every(isUsableLine)) {
    return UNREADABLE;
  }
  if (new Set(data.map((line) => line.lineId)).size !== data.length) return UNREADABLE;

  return { status: data.length === 0 ? 'empty' : 'restored', lines: data.map(toLine) };
}

function browserStorage() {
  return globalThis.localStorage;
}

export function loadCart(storage = browserStorage()) {
  let text;
  try {
    text = storage.getItem(CART_STORAGE_KEY);
  } catch {
    return UNREADABLE;
  }
  return parseSavedCart(text);
}

// Throws when the Cart cannot be saved; the caller treats the add as failed (EC-18, EC-11).
export function saveCart(lines, storage = browserStorage()) {
  storage.setItem(CART_STORAGE_KEY, JSON.stringify(lines.map(toLine)));
}
