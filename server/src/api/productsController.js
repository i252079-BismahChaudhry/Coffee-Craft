// Thin controller: parse the request, call the module, return the response.
import { parseProductFilters } from './requestValidation.js';
import { findMatchingProducts } from '../modules/filtering/index.js';

// GET /api/products — Product list with the BR-21 filters (FR-01, FR-02).
export async function getProducts(req, res) {
  const criteria = parseProductFilters(req.query);
  const products = await findMatchingProducts(criteria);
  res.json({ products });
}
