// REST routes under /api. The four approved operations (ADR-005 Amendment 1):
//   GET  /api/products                (done: S-03)
//   GET  /api/products/:productId      (later slice)
//   POST /api/configurations/quote     (later slice)
//   POST /api/cart/check               (later slice)
import { Router } from 'express';
import { getProducts } from './productsController.js';

const router = Router();

router.get('/products', getProducts);

export default router;
