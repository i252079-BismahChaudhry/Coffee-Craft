// "Save changes" for an edited Cart line (BR-13, BR-16, EC-14; ADR-005 Amendment 2, rule 9):
//   1. the browser checks the Cart limits (a merge may not go above Cart Quantity 10);
//   2. the one edited line is checked with POST /api/cart/check, with the SAME lineId;
//   3. only an "ok" line replaces the old line, or merges into an identical line, and is saved
//      with the package price the server sent. The Cart screen then checks the whole Cart.
// A failed request or save changes nothing: the old line stays as it was (NFR-03).
// States: 'idle' | 'saving' | 'blocked' (limit) | 'rejected' (server problems) | 'error'.
import { useCallback, useState } from 'react';
import { checkCart } from '../../services/api/cartApi.js';
import { useCart } from './CartContext.jsx';
import { editLimitProblem, CartLimitError, SAVE_FAILED_MESSAGE } from './cartLines.js';

const IDLE = { status: 'idle', message: null, problems: [] };

/**
 * @param {string | null} lineId the line being edited (from ?lineId=)
 * @returns {{ line: object | null, status, message, problems, save, reset }}
 *   line is null when the Cart has no line with that id.
 *   save(edited) — edited: { productId, name, beanType, roastLevel, grind, amount, cartQuantity };
 *   resolves true when the Cart holds the edited configuration.
 */
export function useEditCartLine(lineId) {
  const { lines, editLine } = useCart();
  const [state, setState] = useState(IDLE);
  const line = lineId ? (lines.find((candidate) => candidate.lineId === lineId) ?? null) : null;

  const save = useCallback(
    async (edited) => {
      const limit = editLimitProblem(lines, lineId, edited);
      if (limit) {
        setState({ status: 'blocked', message: limit, problems: [] });
        return false;
      }

      setState({ status: 'saving', message: null, problems: [] });

      let checked;
      try {
        const result = await checkCart([{ ...edited, lineId }]);
        checked = result.lines.find((candidate) => candidate.lineId === lineId);
      } catch {
        checked = null;
      }
      if (!checked) {
        setState({ status: 'error', message: SAVE_FAILED_MESSAGE, problems: [] });
        return false;
      }

      if (checked.status !== 'ok' || checked.packagePrice === null) {
        const problems =
          checked.status === 'no_longer_offered'
            ? [{ code: 'NO_LONGER_OFFERED', message: `${edited.name} is no longer offered.` }]
            : checked.problems;
        setState({ status: 'rejected', message: null, problems });
        return false;
      }

      try {
        editLine(lineId, { ...edited, packagePrice: checked.packagePrice });
      } catch (error) {
        setState(
          error instanceof CartLimitError
            ? { status: 'blocked', message: error.message, problems: [] }
            : { status: 'error', message: SAVE_FAILED_MESSAGE, problems: [] }, // saving failed
        );
        return false;
      }

      setState(IDLE);
      return true;
    },
    [lines, lineId, editLine],
  );

  const reset = useCallback(() => setState(IDLE), []);

  return { line, ...state, save, reset };
}
