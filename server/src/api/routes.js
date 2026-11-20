// REST routes under /api (ADR-005 Amendment 1).
//   GET  /api/products                 (S-02, filters added in S-03)
//   GET  /api/products/:productId      (S-02)
//   POST /api/configurations/quote     (S-04)
// Still to come in a later slice:
//   POST /api/cart/check
import { Router } from 'express';
import { getProducts, getProductById } from './productController.js';
import { quoteConfiguration } from './configurationController.js';

const router = Router();

router.get('/products', getProducts);
router.get('/products/:productId', getProductById);
router.post('/configurations/quote', quoteConfiguration);

export default router;
