// The current selections for one Product (EC-10).
//   - First visit (nothing kept): start quietly from the catalogue defaults, or, when a Cart line
//     is edited, from that line's values (BR-16).
//   - Kept and usable: show them again.
//   - Kept but damaged: start again (defaults or the line) and report that the selections were lost.
// editLine: the Cart line being edited (?lineId=), or null for a new configuration.
import { useContext, useEffect } from 'react';
import { CustomizationContext } from './CustomizationContext.jsx';
import { defaultSelections, areUsableSelections, editKey, lineSelections } from './selectionState.js';

export function useSelections(product, categories, editLine = null) {
  const context = useContext(CustomizationContext);
  if (!context) throw new Error('useSelections must be used inside CustomizationProvider.');
  const { state, dispatch } = context;

  let key;
  if (product) key = editLine ? editKey(editLine.lineId) : product.productId;
  const kept = key === undefined ? undefined : state.byProduct[key];
  const usable = kept !== undefined && areUsableSelections(kept, categories);

  const startingSelections = () =>
    editLine ? lineSelections(editLine, categories) : defaultSelections(product);

  useEffect(() => {
    if (!product || usable) return;
    dispatch({
      type: 'reset',
      productId: key,
      selections: startingSelections(),
      lost: kept !== undefined, // damaged, not simply a first visit
    });
    // startingSelections only reads product, editLine and categories.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, key, kept, usable, dispatch, editLine, categories]);

  return {
    selections: usable ? kept : null,
    selectionsLost: Boolean(key && state.lostNotice[key]),
    select: (field, value) => dispatch({ type: 'select', productId: key, field, value }),
    // Start again from the line's values / the defaults, without a "lost" message.
    startOver: () => {
      if (product) dispatch({ type: 'reset', productId: key, selections: startingSelections(), lost: false });
    },
    // Forget the kept selections (used after a Cart line edit was saved).
    discard: () => {
      if (key !== undefined) dispatch({ type: 'discard', productId: key });
    },
  };
}
