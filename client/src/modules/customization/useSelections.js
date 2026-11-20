// The current selections for one Product (EC-10).
//   - First visit (nothing kept): start quietly from the catalogue defaults.
//   - Kept and usable: show them again.
//   - Kept but damaged: return to the defaults and report that the selections were lost.
import { useContext, useEffect } from 'react';
import { CustomizationContext } from './CustomizationContext.jsx';
import { defaultSelections, areUsableSelections } from './selectionState.js';

export function useSelections(product, categories) {
  const context = useContext(CustomizationContext);
  if (!context) throw new Error('useSelections must be used inside CustomizationProvider.');
  const { state, dispatch } = context;

  const productId = product?.productId;
  const kept = productId === undefined ? undefined : state.byProduct[productId];
  const usable = kept !== undefined && areUsableSelections(kept, categories);

  useEffect(() => {
    if (!product || usable) return;
    dispatch({
      type: 'reset',
      productId: product.productId,
      selections: defaultSelections(product),
      lost: kept !== undefined, // damaged, not simply a first visit
    });
  }, [product, kept, usable, dispatch]);

  return {
    selections: usable ? kept : null,
    selectionsLost: Boolean(productId && state.lostNotice[productId]),
    select: (field, value) => dispatch({ type: 'select', productId, field, value }),
  };
}
