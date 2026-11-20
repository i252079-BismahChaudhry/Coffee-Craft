// Thin controller for POST /api/cart/check (ADR-005 Amendment 2, operation 4).
import { checkCart } from '../modules/cart/index.js';
import { parseCartCheckRequest } from './requestValidation.js';

export async function checkCartLines(req, res) {
  const lines = parseCartCheckRequest(req.body);
  res.json(await checkCart(lines));
}
