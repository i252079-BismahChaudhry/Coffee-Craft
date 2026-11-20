// Technical checks of incoming requests (AGENTS.md section 11.2). No business rules here.
import { BEAN_TYPES, ROAST_LEVELS } from '../modules/catalog/index.js';
import { STRENGTH_GROUPS } from '../modules/filtering/index.js';

export class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
    this.status = 400;
  }
}

// One query value: absent, or comma-separated known names (ADR-005 Amendment 2, rule 1).
function parseNameList(query, key, allowed) {
  const raw = query[key];
  if (raw === undefined) return [];
  if (typeof raw !== 'string') {
    throw new BadRequestError(`"${key}" must be given once, as comma-separated values.`);
  }
  const values = raw.split(',');
  for (const value of values) {
    if (!allowed.includes(value)) {
      throw new BadRequestError(`"${value}" is not a known value for "${key}".`);
    }
  }
  return [...new Set(values)];
}

// Query values of GET /api/products. Unknown values give 400 (ADR-005 Amendment 2, rule 8).
export function parseProductFilters(query) {
  const availableOnly = query.availableOnly;
  if (availableOnly !== undefined && availableOnly !== 'true') {
    throw new BadRequestError('"availableOnly" can only be "true".');
  }

  return {
    beanTypes: parseNameList(query, 'beanType', BEAN_TYPES),
    roastLevels: parseNameList(query, 'roastLevel', ROAST_LEVELS),
    strengths: parseNameList(query, 'strength', Object.keys(STRENGTH_GROUPS)),
    availableOnly: availableOnly === 'true',
  };
}

const SELECTION_KEYS = ['beanType', 'roastLevel', 'grind', 'amount'];

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const MAX_CART_LINES = 20;

function isCartQuantity(value) {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}

// productId and the four selections of one configuration. Technical checks only: an absent,
// null or empty selection is NOT malformed — Customization reports it as MISSING_SELECTION.
// Unknown option names are left to Customization as well.
function parseConfiguration(source, where = '') {
  const { productId } = source;
  if (typeof productId !== 'string' || productId.trim() === '') {
    throw new BadRequestError(`${where}"productId" is required and must be text.`);
  }

  const configuration = { productId };
  for (const key of SELECTION_KEYS) {
    const value = source[key];
    if (value !== undefined && value !== null && typeof value !== 'string') {
      throw new BadRequestError(`${where}"${key}" must be text.`);
    }
    configuration[key] = value ?? null;
  }
  return configuration;
}

// Body of POST /api/configurations/quote (ADR-005 Amendment 2, operation 3).
export function parseQuoteRequest(body) {
  if (!isPlainObject(body)) {
    throw new BadRequestError('The request body must be a JSON object.');
  }

  const configuration = parseConfiguration(body);
  const { cartQuantity } = body;
  if (cartQuantity !== undefined && cartQuantity !== null) {
    if (!isCartQuantity(cartQuantity)) {
      throw new BadRequestError('"cartQuantity" must be a whole number from 1 to 10.');
    }
    configuration.cartQuantity = cartQuantity;
  }

  return configuration;
}

// Body of POST /api/cart/check (ADR-005 Amendment 2, operation 4 and rule 6):
// at most 20 lines; every line has a lineId and a cartQuantity from 1 to 10.
export function parseCartCheckRequest(body) {
  if (!isPlainObject(body) || !Array.isArray(body.lines)) {
    throw new BadRequestError('The request body must be a JSON object with a "lines" list.');
  }
  if (body.lines.length > MAX_CART_LINES) {
    throw new BadRequestError(`"lines" can hold at most ${MAX_CART_LINES} lines.`);
  }

  return body.lines.map((line, index) => {
    const where = `lines[${index}]: `;
    if (!isPlainObject(line)) {
      throw new BadRequestError(`${where}each line must be a JSON object.`);
    }
    if (typeof line.lineId !== 'string' || line.lineId.trim() === '') {
      throw new BadRequestError(`${where}"lineId" is required and must be text.`);
    }
    if (!isCartQuantity(line.cartQuantity)) {
      throw new BadRequestError(`${where}"cartQuantity" must be a whole number from 1 to 10.`);
    }
    return { lineId: line.lineId, ...parseConfiguration(line, where), cartQuantity: line.cartQuantity };
  });
}
