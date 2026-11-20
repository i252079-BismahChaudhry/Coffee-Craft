// Product Catalog data access. The only file that imports the Mongoose model (AGENTS.md section 3).
// Tests replace this file with the seed data (ADR-002 Amendment 2 and 3).
import Product from '../../db/productModel.js';

// Option names of each category (PRD 6.5), re-exported for request validation.
export { BEAN_TYPES, ROAST_LEVELS } from '../../db/productModel.js';

export async function findAllProducts() {
  return Product.find({}, { _id: 0 }).sort({ productId: 1 }).lean();
}
