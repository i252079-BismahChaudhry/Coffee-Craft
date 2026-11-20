// Thin controllers for the Product endpoints: parse the request, call Catalog, return JSON.
import { listProducts, getProduct } from '../modules/catalog/index.js';
import { sendError } from './errorHandler.js';

// GET /api/products
export async function getProducts(req, res) {
  const products = await listProducts();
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
