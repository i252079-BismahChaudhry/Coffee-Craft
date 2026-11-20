// The Add to Cart action (FR-08, BR-10, BR-16; ADR-005 Amendment 2, rules 6 and 8):
//   1. the browser checks the Cart limits (Cart Quantity 1 to 10, at most 20 lines);
//   2. the one new line is checked with POST /api/cart/check (new lineId from crypto.randomUUID);
//   3. only an "ok" line is added (or merged) and saved, with the package price the server sent.
// A failed request or save adds nothing and leaves the Cart unchanged (EC-11).
// States: 'idle' | 'adding' | 'blocked' (limit) | 'rejected' (server problems) | 'error'.
import { useCallback, useState } from 'react';
import { checkCart } from '../../services/api/cartApi.js';
import { useCart } from './CartContext.jsx';
import { addLimitProblem, CartLimitError } from './cartLines.js';

export const ADD_FAILED_MESSAGE = 'The item was not added to your Cart. Please try again.';

const IDLE = { status: 'idle', message: null, problems: [] };

/**
 * add(item) — item: { productId, name, beanType, roastLevel, grind, amount, cartQuantity }.
 * Resolves true when the item is in the Cart.
 */
export function useAddToCart() {
  const { lines, addLine } = useCart();
  const [state, setState] = useState(IDLE);

  const add = useCallback(
    async (item) => {
      const limit = addLimitProblem(lines, item);
      if (limit) {
        setState({ status: 'blocked', message: limit, problems: [] });
        return false;
      }

      setState({ status: 'adding', message: null, problems: [] });
      const lineId = crypto.randomUUID();

      let checked;
      try {
        const result = await checkCart([{ ...item, lineId }]);
        checked = result.lines.find((line) => line.lineId === lineId);
      } catch {
        checked = null;
      }
      if (!checked) {
        setState({ status: 'error', message: ADD_FAILED_MESSAGE, problems: [] });
        return false;
      }

      if (checked.status !== 'ok' || checked.packagePrice === null) {
        const problems =
          checked.status === 'no_longer_offered'
            ? [{ code: 'NO_LONGER_OFFERED', message: `${item.name} is no longer offered.` }]
            : checked.problems;
        setState({ status: 'rejected', message: null, problems });
        return false;
      }

      try {
        addLine({ ...item, lineId, packagePrice: checked.packagePrice });
      } catch (error) {
        setState(
          error instanceof CartLimitError
            ? { status: 'blocked', message: error.message, problems: [] }
            : { status: 'error', message: ADD_FAILED_MESSAGE, problems: [] }, // saving failed (EC-18)
        );
        return false;
      }

      setState(IDLE);
      return true;
    },
    [lines, addLine],
  );

  const reset = useCallback(() => setState(IDLE), []);

  return { ...state, add, reset };
}
