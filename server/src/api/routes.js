// REST routes under /api. The four approved operations (ADR-005 Amendment 1) are added in later slices:
//   GET  /api/products
//   GET  /api/products/:productId
//   POST /api/configurations/quote
//   POST /api/cart/check
import { Router } from 'express';

const router = Router();

export default router;
