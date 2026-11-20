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
