// Thin controller for POST /api/configurations/quote (ADR-005 Amendment 2, operation 3).
// Parses the request, asks Customization to validate, and calls Pricing only when the
// configuration is valid (the one line of orchestration allowed by rule 9).
import { validateConfiguration } from '../modules/customization/index.js';
import { quotePrice } from '../modules/pricing/index.js';
import { parseQuoteRequest } from './requestValidation.js';
import { sendError } from './errorHandler.js';

const NO_PRICE = { packagePrice: null, lineTotal: null };

export async function quoteConfiguration(req, res) {
  const configuration = parseQuoteRequest(req.body);
  const check = await validateConfiguration(configuration);
  if (!check) {
    sendError(res, 404, 'NOT_FOUND', 'Product not found.');
    return;
  }

  const price = check.valid ? quotePrice(check.product, configuration) : NO_PRICE;
  res.json({
    valid: check.valid,
    available: check.available,
    problems: check.problems,
    packagePrice: price.packagePrice,
    lineTotal: price.lineTotal,
  });
}
