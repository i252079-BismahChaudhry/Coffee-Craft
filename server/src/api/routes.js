// REST routes under /api (ADR-005 Amendment 1).
//   GET  /api/products                 (S-02, filters added in S-03)
//   GET  /api/products/:productId      (S-02)
// Still to come in later slices:
//   POST /api/configurations/quote
//   POST /api/cart/check
import { Router } from 'express';
import { getProducts, getProductById } from './productController.js';

const router = Router();

router.get('/products', getProducts);
router.get('/products/:productId', getProductById);

export default router;
