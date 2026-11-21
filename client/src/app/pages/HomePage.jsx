// Home and Coffee Selection: Product list with the filter panel (PRD 4.2 rule 6, FR-01, FR-02).
// Filter choices live in the page address; every change fetches the matching Products from the
// server, which applies BR-21. The browser does not filter.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { FilterPanel, readFilters, writeFilters, hasActiveFilters, EMPTY_FILTERS } from '../../modules/filtering/index.js';
import { ArrowRight, Bean, Coffee, Leaf, Mountain, Sprout } from 'lucide-react';
import { ProductList } from '../../modules/catalog/index.js';
// Hero photo supplied by the team; bundled with the app (ADR-002 Amendment 6).
import heroImage from './home-hero.jpeg';
import { fetchProducts } from '../../services/api/productsApi.js';
import './HomePage.css';

// Brand highlights under the hero (D4 redesign). Display text only.
// Each text is split over two lines, as in the reference design.
const HIGHLIGHTS = [
  { first: 'Premium Coffee', second: 'Selection', Icon: Bean },
  { first: 'Carefully', second: 'Selected Beans', Icon: Sprout },
  { first: 'Rich', second: 'Flavour Profiles', Icon: Mountain },
  { first: 'Crafted for', second: 'Coffee Lovers', Icon: Coffee },
];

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
      {/* Hero. The photo is decorative (alt="", ADR-005 Amendment 3); the text carries the meaning.
          Both buttons jump within this page: to the Products and to the filters. */}
      <header className="hero">
        <img className="hero__image" src={heroImage} alt="" width="673" height="354" />
        <div className="hero__content">
          <p className="eyebrow eyebrow--rule">Handcrafted Coffee</p>
          <h1 className="hero__title">
            Every Cup
            <br />
            Tells a <em>Story.</em>
          </h1>
          <p className="hero__text">Discover carefully selected coffee blends, crafted for unforgettable moments.</p>
          <div className="hero__actions">
            <a href="#products" className="button">
              <Coffee className="icon" aria-hidden="true" />
              Explore Coffee
              <ArrowRight className="icon" aria-hidden="true" />
            </a>
            <a href="#filters" className="button button--secondary">
              <Leaf className="icon" aria-hidden="true" />
              Our Blends
            </a>
          </div>
        </div>
      </header>

      <ul className="highlights" aria-label="Coffee Craft highlights">
        {HIGHLIGHTS.map(({ first, second, Icon }) => (
          <li key={first} className="highlights__item">
            <Icon className="icon" aria-hidden="true" />
            <span>
              {first}
              <br />
              {second}
            </span>
          </li>
        ))}
      </ul>

      {/* Coffee Selection heading (Home and Coffee Selection are one page, PRD 4.2 rule 6). */}
      <header className="collection-intro">
        <p className="eyebrow eyebrow--rule">Our Coffee Collection</p>
        <h2 className="collection-intro__title">
          Discover Our <em>Coffee Blends</em>
        </h2>
        <p className="collection-intro__text">Handpicked beans, rich flavours, and roasts for every coffee lover.</p>
      </header>

      <div className="home-page__layout">
        <FilterPanel filters={filters} onChange={changeFilters} />

        <section id="products" className="home-page__results" aria-labelledby="results-heading" aria-busy={result.status === 'loading'}>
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
