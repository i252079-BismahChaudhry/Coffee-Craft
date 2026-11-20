// Thin controllers for the Product endpoints: parse the request, call the module, return JSON.
import { getProduct } from '../modules/catalog/index.js';
import { findMatchingProducts } from '../modules/filtering/index.js';
import { parseProductFilters } from './requestValidation.js';
import { sendError } from './errorHandler.js';

// GET /api/products — Product list with the BR-21 filters (FR-01, FR-02).
// With no filter query every Product is returned.
export async function getProducts(req, res) {
  const criteria = parseProductFilters(req.query);
  const products = await findMatchingProducts(criteria);
  res.json({ products });
}

// GET /api/products/:productId
export async function getProductById(req, res) {
  const product = await getProduct(req.params.productId);
  if (!product) {
    sendError(res, 404, 'NOT_FOUND', 'Product not found.');
    return;
  }
  res.json(product);
}
