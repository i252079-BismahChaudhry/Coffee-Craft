// Cart: the stateless Cart check (ADR-006; contract ADR-005 Amendment 2, operation 4 and rule 8).
// It stores nothing. For every line it asks Customization for the problems and Pricing for the
// current prices, then returns each line's status, the available subtotal and the readiness.
// Uses Customization and Pricing only through their index.js (AGENTS.md section 3).
import { validateConfiguration } from '../customization/index.js';
import { calculatePackagePrice, calculateLineTotal, calculateSubtotal } from '../pricing/index.js';

export const LINE_STATUS = {
  OK: 'ok',
  UNAVAILABLE: 'unavailable',
  INVALID: 'invalid',
  NO_LONGER_OFFERED: 'no_longer_offered',
};

async function checkLine(line) {
  const check = await validateConfiguration(line);

  // The Product is not in the catalogue: a line status, not a 404 (rule 8: problems is empty).
  if (!check) {
    return {
      lineId: line.lineId,
      status: LINE_STATUS.NO_LONGER_OFFERED,
      problems: [],
      packagePrice: null,
      lineTotal: null,
    };
  }

  // invalid wins over unavailable (rule 8). Customization sets available = false when invalid.
  let status = LINE_STATUS.OK;
  if (!check.valid) status = LINE_STATUS.INVALID;
  else if (!check.available) status = LINE_STATUS.UNAVAILABLE;

  // Prices whenever the configuration is valid, also for unavailable lines.
  const packagePrice = check.valid ? calculatePackagePrice(check.product, line) : null;
  const lineTotal = packagePrice === null ? null : calculateLineTotal(packagePrice, line.cartQuantity);

  return { lineId: line.lineId, status, problems: check.problems, packagePrice, lineTotal };
}

/**
 * @param {Array<{ lineId, productId, beanType, roastLevel, grind, amount, cartQuantity }>} lines
 * @returns {Promise<{ lines: Array, availableSubtotal: number, readiness: 'ready' | 'needs_attention' }>}
 */
export async function checkCart(lines) {
  const checked = await Promise.all(lines.map(checkLine));
  const okLines = checked.filter((line) => line.status === LINE_STATUS.OK);
  return {
    lines: checked,
    availableSubtotal: calculateSubtotal(okLines.map((line) => line.lineTotal)),
    readiness: okLines.length === checked.length ? 'ready' : 'needs_attention',
  };
}
