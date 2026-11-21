// Taste Information (/products/:productId/taste): FR-03, AC-03, PRD 6.5.
// Shows the Product's taste tags and strength (from the server) and its Bean Type and Roast Level
// options with the fixed PRD explanations. No value is invented (EC-03): a missing value shows
// "Not available". Customization selections are kept in the CustomizationProvider above the
// routes, so leaving and returning to Customization keeps them (EC-10).
import { orNotAvailable, formatStrength } from '../../shared/format/displayText.js';
import { useBack } from '../../shared/hooks/useBack.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import { OPTION_EXPLANATIONS, STRENGTH_SCALE_TEXT } from './optionExplanations.js';
import { useProduct } from './useProduct.js';
import { Link, useSearchParams } from 'react-router';

function OptionExplanations({ heading, field, options }) {
  return (
    <section className="taste-section" aria-labelledby={`taste-${field}`}>
      <h2 id={`taste-${field}`}>{heading}</h2>
      <dl className="facts">
        {options.map((option) => (
          <div key={option.name} className="facts__row">
            <dt>
              {option.name}
              {!option.available && ' (Unavailable)'}
            </dt>
            <dd>{orNotAvailable(OPTION_EXPLANATIONS[field][option.name])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function TasteInformationScreen() {
  const { status, data: product, retry, notFound } = useProduct();
  const productPath = product ? `/products/${encodeURIComponent(product.productId)}` : '/';
  const goBack = useBack(productPath);
  // Opened while a Cart line is edited: "Customize" returns to that edit (S-09, EC-10).
  const [searchParams] = useSearchParams();
  const lineId = searchParams.get('lineId');
  const editQuery = lineId === null ? '' : `?lineId=${encodeURIComponent(lineId)}`;

  if (notFound) return <NotFoundPage />;

  return (
    <main>
      <p>
        <button type="button" className="button button--secondary" onClick={goBack}>
          Back
        </button>
      </p>
      {status === 'loading' && <LoadingState text="Loading taste information…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <article>
          <h1>{product.name} — Taste Information</h1>

          <section className="taste-section" aria-labelledby="taste-profile">
            <h2 id="taste-profile">Taste and strength</h2>
            <dl className="facts">
              <dt>Taste</dt>
              <dd>{product.tasteTags.length > 0 ? product.tasteTags.join(', ') : 'Not available'}</dd>
              <dt>Strength</dt>
              <dd>{formatStrength(product.strength)}</dd>
            </dl>
            <p className="taste-section__note">{STRENGTH_SCALE_TEXT}</p>
          </section>

          <OptionExplanations heading="Bean Type" field="beanType" options={product.options.beanType} />
          <OptionExplanations heading="Roast Level" field="roastLevel" options={product.options.roastLevel} />

          <nav aria-label="Product information" className="product-links">
            <Link to={`${productPath}/customize${editQuery}`}>Customize</Link>
            <Link to={`${productPath}/details`}>Product Details</Link>
          </nav>
        </article>
      )}
    </main>
  );
}
