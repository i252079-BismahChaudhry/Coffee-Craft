// REST routes under /api — the four approved operations (ADR-005 Amendment 1).
//   GET  /api/products                 (S-02, filters added in S-03)
//   GET  /api/products/:productId      (S-02)
//   POST /api/configurations/quote     (S-04)
//   POST /api/cart/check               (S-05)
import { Router } from 'express';
import { getProducts, getProductById } from './productController.js';
import { quoteConfiguration } from './configurationController.js';
import { checkCartLines } from './cartController.js';

const router = Router();

router.get('/products', getProducts);
router.get('/products/:productId', getProductById);
router.post('/configurations/quote', quoteConfiguration);
router.post('/cart/check', checkCartLines);

export default router;
