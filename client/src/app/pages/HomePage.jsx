// Home and Coffee Selection: Product list with the filter panel (PRD 4.2 rule 6, FR-01, FR-02).
// Filter choices live in the page address; every change fetches the matching Products from the
// server, which applies BR-21. The browser does not filter.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { FilterPanel, readFilters, writeFilters, hasActiveFilters, EMPTY_FILTERS } from '../../modules/filtering/index.js';
import { ProductList } from '../../modules/catalog/index.js';
import { fetchProducts } from '../../services/api/productsApi.js';
import './HomePage.css';

function countText(count) {
  return count === 1 ? '1 product found' : `${count} products found`;
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const filtersActive = hasActiveFilters(filters);
  // The API query is rebuilt from the filters so the address and the request always agree.
  const query = writeFilters(filters).toString();

  const [result, setResult] = useState({ status: 'loading', products: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    // Clear old results first, so they are never shown as the new results (EC-09).
    setResult({ status: 'loading', products: [] });

    fetchProducts(query, { signal: controller.signal })
      .then((products) => setResult({ status: 'success', products }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setResult({ status: 'error', products: [] });
      });

    return () => controller.abort();
  }, [query, attempt]);

  const changeFilters = (nextFilters) => setSearchParams(writeFilters(nextFilters));
  const clearFilters = () => changeFilters(EMPTY_FILTERS);
  const retry = () => setAttempt((count) => count + 1);

  return (
    <main className="home-page">
      <header className="home-page__header">
        <h1>Coffee Craft</h1>
        <p>Browse our coffee and narrow it down with the filters.</p>
      </header>

      <div className="home-page__layout">
        <FilterPanel filters={filters} onChange={changeFilters} />

        <section className="home-page__results" aria-labelledby="results-heading" aria-busy={result.status === 'loading'}>
          <h2 id="results-heading" className="visually-hidden">
            Products
          </h2>

          {result.status === 'loading' && (
            <p className="status-message" role="status">
              Loading products…
            </p>
          )}

          {result.status === 'error' && (
            <div className="status-message status-message--error" role="alert">
              <p>{filtersActive ? 'Filtering failed. Please try again.' : 'Products could not be loaded.'}</p>
              <button type="button" className="button" onClick={retry}>
                Retry
              </button>
            </div>
          )}

          {result.status === 'success' && (
            <>
              <p className="home-page__count" role="status">
                {countText(result.products.length)}
              </p>
              {result.products.length === 0 ? (
                <div className="status-message">
                  <p>No products found</p>
                  <button type="button" className="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                </div>
              ) : (
                <ProductList products={result.products} />
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
