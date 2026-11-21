// Category filter and sort for the Accessories page (S-12, PRD FR-11). They only narrow and
// reorder the list the server sent; prices are compared, never calculated.

export const SORTS = {
  featured: { label: 'Featured', compare: null },
  'price-asc': { label: 'Price: Low to High', compare: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: High to Low', compare: (a, b) => b.price - a.price },
};

/**
 * @param {Array} accessories the list from GET /api/accessories (A1 to A12 order)
 * @param {string} category 'all' or a category value
 * @param {string} sort a key of SORTS ('featured' keeps the server order)
 * @returns {Array} a new list; the given list is not changed
 */
export function arrangeAccessories(accessories, category, sort) {
  const shown = accessories.filter((accessory) => category === 'all' || accessory.category === category);
  const compare = SORTS[sort]?.compare;
  return compare ? [...shown].sort(compare) : shown;
}
