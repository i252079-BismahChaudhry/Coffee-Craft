// GET /api/accessories (S-12): every accessory as a JSON array.
import { Router } from 'express';
import { listAccessories } from '../modules/accessories/index.js';
import { sendError } from '../api/errorHandler.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    res.json(await listAccessories());
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'ACCESSORIES_LOAD_FAILED', 'Accessories could not be loaded.');
  }
});

export default router;
