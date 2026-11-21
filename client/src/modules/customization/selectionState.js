// Customization selections held in browser memory, per Product (PRD 4.2 rule 5, EC-10, ADR-006).
// Not saved in Local Storage: a reload returns to the defaults (BR-19).
// These helpers only hold and check the SHAPE of the state. Whether a configuration is valid,
// available, or how much it costs is decided by the server through the quote.

export const SELECTION_FIELDS = [
  { field: 'beanType', label: 'Bean Type' },
  { field: 'roastLevel', label: 'Roast Level' },
  { field: 'grind', label: 'Grind' },
  { field: 'amount', label: 'Amount' },
];

// The defaults the catalogue marks for this Product (BR-14(d)). Nothing is invented: a field
// without a marked default stays empty, and the server then names the missing selection.
export function defaultSelections(product) {
  const selections = {};
  for (const { field } of SELECTION_FIELDS) {
    const option = product.options[field].find((candidate) => candidate.isDefault);
    selections[field] = option ? option.name : null;
  }
  return selections;
}

// While a Cart line is edited, its selections are kept under their own key, so an edit never
// overwrites the selections of a new configuration of the same Product (and the other way round).
export function editKey(lineId) {
  return `line:${lineId}`;
}

// The selections of a saved Cart line (BR-16: the screen opens with the line's values).
// A saved name that is not one of the category names is not shown as something else: the field
// stays empty, and the server names the missing selection (no silent substitution, BR-12).
export function lineSelections(line, categories) {
  const selections = {};
  for (const { field } of SELECTION_FIELDS) {
    selections[field] = categories[field].includes(line[field]) ? line[field] : null;
  }
  return selections;
}

// True when kept selections can be shown again: an object with each field set to null or to a
// name from the category lists. Anything else counts as damaged (EC-10).
export function areUsableSelections(selections, categories) {
  if (typeof selections !== 'object' || selections === null || Array.isArray(selections)) {
    return false;
  }
  return SELECTION_FIELDS.every(({ field }) => {
    const value = selections[field];
    return value === null || (typeof value === 'string' && categories[field].includes(value));
  });
}

export const INITIAL_STATE = { byProduct: {}, lostNotice: {} };

// Actions (`productId` is the key: a productId, or editKey(lineId) while a Cart line is edited):
//   { type: 'reset', productId, selections, lost }   start (again) from the defaults / the line
//   { type: 'select', productId, field, value }      the user chose an option
//   { type: 'discard', productId }                   forget the kept selections (after Save changes)
export function selectionsReducer(state, action) {
  switch (action.type) {
    case 'reset':
      return {
        byProduct: { ...state.byProduct, [action.productId]: { ...action.selections } },
        lostNotice: { ...state.lostNotice, [action.productId]: Boolean(action.lost) },
      };
    case 'select':
      return {
        byProduct: {
          ...state.byProduct,
          [action.productId]: { ...state.byProduct[action.productId], [action.field]: action.value },
        },
        // The "selections were lost" notice is cleared once the user chooses again.
        lostNotice: { ...state.lostNotice, [action.productId]: false },
      };
    case 'discard': {
      const { [action.productId]: _selections, ...byProduct } = state.byProduct;
      const { [action.productId]: _notice, ...lostNotice } = state.lostNotice;
      return { byProduct, lostNotice };
    }
    default:
      return state;
  }
}
