// Filter choices live in the page address (PRD 4.2 rule 6; ADR-002 Amendment 3).
// Parameter names are the same as the API: beanType, roastLevel, strength, availableOnly.
// Several values in one filter are comma-separated. This file only reads and writes the
// address; which Products match is decided by the server (PRD BR-21).

export const LIST_FILTER_KEYS = ['beanType', 'roastLevel', 'strength'];

export const EMPTY_FILTERS = Object.freeze({
  beanType: [],
  roastLevel: [],
  strength: [],
  availableOnly: false,
});

/** @param {URLSearchParams} searchParams */
export function readFilters(searchParams) {
  const filters = { availableOnly: searchParams.get('availableOnly') === 'true' };
  for (const key of LIST_FILTER_KEYS) {
    const raw = searchParams.get(key);
    filters[key] = raw ? raw.split(',').filter(Boolean) : [];
  }
  return filters;
}

/** Builds the query for both the page address and the API call. Empty filters are left out. */
export function writeFilters(filters) {
  const params = new URLSearchParams();
  for (const key of LIST_FILTER_KEYS) {
    if (filters[key]?.length) params.set(key, filters[key].join(','));
  }
  if (filters.availableOnly) params.set('availableOnly', 'true');
  return params;
}

export function hasActiveFilters(filters) {
  return LIST_FILTER_KEYS.some((key) => filters[key]?.length > 0) || Boolean(filters.availableOnly);
}

/** Adds the value to the filter if it is not there, or removes it if it is. */
export function toggleValue(filters, key, value) {
  const current = filters[key];
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
  return { ...filters, [key]: next };
}
