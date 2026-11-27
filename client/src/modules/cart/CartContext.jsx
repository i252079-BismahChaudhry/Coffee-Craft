// Cart state in the browser (React Context and useReducer, ADR-002 Amendment 1), saved in
// Local Storage (ADR-003). The Cart is read once when the app starts (EC-12, EC-18).
// Every change is saved first; only if saving works does the state change, so a failed save
// never shows a Cart that was not kept (EC-11, EC-18).
import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from 'react';
import { loadCart, saveCart } from './cartStorage.js';
import {
  addAccessoryLine as addAccessoryToList,
  addLine as addLineToList,
  changeCartQuantity as changeQuantityInList,
  editLine as editLineInList,
  removeLine as removeLineFromList,
} from './cartLines.js';

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'setLines':
      // Once a new Cart has been saved, the "could not be restored" notice no longer applies.
      return { lines: action.lines, restoreFailed: false };
    default:
      return state;
  }
}

function initialCart() {
  const saved = loadCart();
  return { lines: saved.lines, restoreFailed: saved.status === 'unreadable' };
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, initialCart);
  const linesRef = useRef(state.lines);
  linesRef.current = state.lines;

  // Saves, then updates the state. Throws if the Cart could not be saved.
  const commit = useCallback((nextLines) => {
    saveCart(nextLines);
    linesRef.current = nextLines;
    dispatch({ type: 'setLines', lines: nextLines });
  }, []);

  // Adds a line the server checked as ok. Throws CartLimitError or a save error.
  const addLine = useCallback((line) => commit(addLineToList(linesRef.current, line)), [commit]);

  // S-12: adds one of an accessory (no server check). Throws CartLimitError or a save error.
  const addAccessory = useCallback(
    (accessory) => commit(addAccessoryToList(linesRef.current, accessory, crypto.randomUUID())),
    [commit],
  );

  // Replaces or merges an edited line the server checked as ok (BR-16). Throws CartLimitError
  // or a save error, and then changes nothing.
  const editLine = useCallback(
    (lineId, edited) => commit(editLineInList(linesRef.current, lineId, edited)),
    [commit],
  );

  // BR-16 Cart management. Both throw (CartLimitError or a save error) and then change nothing.
  const setCartQuantity = useCallback(
    (lineId, cartQuantity) => commit(changeQuantityInList(linesRef.current, lineId, cartQuantity)),
    [commit],
  );
  const removeLine = useCallback(
    (lineId) => commit(removeLineFromList(linesRef.current, lineId)),
    [commit],
  );

  // S-14 demo Checkout (PRD v1.4 BR-26): after the demo order is placed the Cart is emptied.
  // Throws a save error and then changes nothing.
  const clearCart = useCallback(() => commit([]), [commit]);

  // BR-17: after a Cart check the stored price is replaced by the current one.
  // If saving fails here the new prices are still shown; the next check replaces them again.
  const replacePrices = useCallback(
    (pricesByLineId) => {
      const next = linesRef.current.map((line) =>
        line.lineId in pricesByLineId ? { ...line, packagePrice: pricesByLineId[line.lineId] } : line,
      );
      try {
        commit(next);
      } catch {
        linesRef.current = next;
        dispatch({ type: 'setLines', lines: next });
      }
    },
    [commit],
  );

  const value = useMemo(
    () => ({
      lines: state.lines,
      restoreFailed: state.restoreFailed,
      addLine,
      addAccessory,
      editLine,
      setCartQuantity,
      removeLine,
      replacePrices,
      clearCart,
    }),
    [state, addLine, addAccessory, editLine, setCartQuantity, removeLine, replacePrices, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider.');
  return context;
}
