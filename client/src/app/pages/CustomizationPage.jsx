// Customization screen (/products/:productId/customize): FR-05, FR-06, FR-07; PRD AC-05 to AC-07.
// Composes parts from several modules (AGENTS.md section 3): the option fields and quote from
// Customization, the price display from Pricing, and Cart Quantity / Add to Cart from Cart.
// Every change asks the server for a quote; the browser only shows the answer (ADR-006).
import { useState } from 'react';
import { Link } from 'react-router';
import { useProduct, OPTION_CATEGORIES } from '../../modules/catalog/index.js';
import {
  useSelections,
  useQuote,
  OptionField,
  QuoteProblems,
  SELECTION_FIELDS,
} from '../../modules/customization/index.js';
import { ConfiguredPrice } from '../../modules/pricing/index.js';
import { CartQuantityControl, AddToCartButton } from '../../modules/cart/index.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import './CustomizationPage.css';

const SELECTIONS_LOST = 'Your selections were lost. Please choose your options again.';

export default function CustomizationPage() {
  const { status, data: product, retry, notFound } = useProduct();
  const { selections, selectionsLost, select } = useSelections(
    status === 'success' ? product : null,
    OPTION_CATEGORIES,
  );
  const [cartQuantity, setCartQuantity] = useState(1);
  const quoteState = useQuote(product?.productId, selections, cartQuantity);

  if (notFound) return <NotFoundPage />;

  const quote = quoteState.status === 'success' ? quoteState.quote : null;
  const problems = quote?.problems ?? [];
  const fieldProblem = (field) => problems.find((problem) => problem.field === field);
  const productProblems = problems.filter((problem) => problem.field === 'product');
  // Add to Cart only for a configuration the server found valid and available (BR-14(h)).
  const canAdd = Boolean(quote?.valid && quote?.available && quote.packagePrice !== null);

  return (
    <main className="customize-page">
      {status === 'loading' && <LoadingState text="Loading product…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <>
          <p>
            <Link to={`/products/${encodeURIComponent(product.productId)}`}>Back to {product.name}</Link>
          </p>
          <h1>Customize {product.name}</h1>

          {selectionsLost && (
            <p className="status-message status-message--error" role="alert">
              {SELECTIONS_LOST}
            </p>
          )}

          {selections && (
            <div className="customize-page__layout">
              <form className="customize-page__options" onSubmit={(event) => event.preventDefault()}>
                {SELECTION_FIELDS.map(({ field, label }) => (
                  <OptionField
                    key={field}
                    field={field}
                    label={label}
                    categoryOptions={OPTION_CATEGORIES[field]}
                    productOptions={product.options[field]}
                    value={selections[field]}
                    onChange={select}
                    problem={fieldProblem(field)}
                  />
                ))}
              </form>

              <section className="customize-page__summary" aria-labelledby="summary-heading">
                <h2 id="summary-heading">Your configuration</h2>
                <QuoteProblems problems={productProblems} />
                <ConfiguredPrice
                  status={quoteState.status}
                  packagePrice={quote?.packagePrice}
                  lineTotal={quote?.lineTotal}
                  cartQuantity={cartQuantity}
                  onRetry={quoteState.retry}
                />
                <div className="customize-page__cart">
                  <CartQuantityControl value={cartQuantity} onChange={setCartQuantity} />
                  <AddToCartButton enabled={canAdd} />
                </div>
                <nav aria-label="Product information" className="customize-page__links">
                  <Link to={`/products/${encodeURIComponent(product.productId)}/details`}>
                    Product Details
                  </Link>
                </nav>
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}
