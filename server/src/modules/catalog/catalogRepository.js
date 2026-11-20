// The only file that imports the Mongoose model (AGENTS.md section 3).
// Tests replace this file with the seed data (ADR-002 Amendment 2 and 3).
import Product from '../../db/productModel.js';

// Option names of each category (PRD 6.5), re-exported for request validation.
export { BEAN_TYPES, ROAST_LEVELS } from '../../db/productModel.js';

const HIDE_MONGO_ID = { _id: 0 };

export async function findAllProducts() {
  return Product.find({}, HIDE_MONGO_ID).lean();
}

export async function findProductById(productId) {
  return Product.findOne({ productId: String(productId) }, HIDE_MONGO_ID).lean();
}
