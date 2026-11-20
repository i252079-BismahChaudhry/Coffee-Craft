// Customization: the option rules of PRD BR-14 for one configuration (server only).
//   - Bean Type, Roast Level, grind and Amount are all required (BR-14(b)).
//   - A selection the Product does not list is invalid: UNSUPPORTED_OPTION (BR-14(f)).
//   - A supported option that is currently unavailable is unavailable, not invalid (BR-14(g)).
//   - An unavailable Product is reported as UNAVAILABLE_PRODUCT (BR-10, EC-05).
// Every problem found is reported (ADR-005 Amendment 2, rule 8). Messages are PRD Appendix A.
// Uses only Product Catalog; does not call Pricing (AGENTS.md section 3).
import { getProduct } from '../catalog/index.js';

export const SELECTION_FIELDS = [
  { field: 'beanType', missingMessage: 'Please choose a Bean Type.' },
  { field: 'roastLevel', missingMessage: 'Please choose a Roast Level.' },
  { field: 'grind', missingMessage: 'Please choose a grind option.' },
  { field: 'amount', missingMessage: 'Please choose an Amount.' },
];

const INVALID_CODES = ['MISSING_SELECTION', 'UNSUPPORTED_OPTION'];

// How an option is named in a message. Roast Levels read "Light Roast", "Dark Roast"
// (PRD AC-06, AC-AV-04); the other options use their name as it is.
function optionLabel(field, name) {
  return field === 'roastLevel' ? `${name} Roast` : name;
}

function isMissing(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

function problem(code, field, option, message) {
  return { code, field, option, message };
}

/**
 * Checks one configuration against one Product record (shape of GET /api/products/:productId).
 * @returns {{ valid: boolean, available: boolean, problems: Array }}
 */
export function checkConfiguration(product, selections) {
  const problems = [];

  if (!product.available) {
    problems.push(
      problem('UNAVAILABLE_PRODUCT', 'product', null, `${product.name} is currently unavailable.`),
    );
  }

  for (const { field, missingMessage } of SELECTION_FIELDS) {
    const value = selections[field];
    if (isMissing(value)) {
      problems.push(problem('MISSING_SELECTION', field, null, missingMessage));
      continue;
    }
    const supported = product.options[field].find((option) => option.name === value);
    const label = optionLabel(field, value);
    if (!supported) {
      problems.push(
        problem('UNSUPPORTED_OPTION', field, value, `${label} is not offered for ${product.name}.`),
      );
    } else if (!supported.available) {
      problems.push(
        problem(
          'UNAVAILABLE_OPTION',
          field,
          value,
          `${label} is currently unavailable for ${product.name}.`,
        ),
      );
    }
  }

  const valid = !problems.some((p) => INVALID_CODES.includes(p.code));
  // `available` is false whenever `valid` is false (ADR-005 Amendment 2, rule 8).
  const available = valid && problems.length === 0;
  return { valid, available, problems };
}

/**
 * Looks up the Product and checks the configuration.
 * @returns {Promise<null | { product, valid, available, problems }>} null for an unknown Product.
 */
export async function validateConfiguration(configuration) {
  const product = await getProduct(configuration.productId);
  if (!product) return null;
  return { product, ...checkConfiguration(product, configuration) };
}
