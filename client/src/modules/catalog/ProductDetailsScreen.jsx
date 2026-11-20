// Product Details (/products/:productId/details): the fields in PRD 13.2 (FR-04, AC-04).
import { Link } from 'react-router';
import { orNotAvailable } from '../../shared/format/displayText.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';
import { useProduct } from './useProduct.js';

const OPTION_FIELDS = [
  ['beanType', 'Bean Type'],
  ['roastLevel', 'Roast Level'],
  ['grind', 'Grind'],
  ['amount', 'Amount'],
];

function optionText(option) {
  return option.available ? option.name : `${option.name} (Unavailable)`;
}

export default function ProductDetailsScreen() {
  const { status, data: product, retry, notFound } = useProduct();

  if (notFound) return <NotFoundPage />;

  return (
    <main>
      {status === 'loading' && <LoadingState text="Loading product details…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <article>
          <p>
            <Link to={`/products/${encodeURIComponent(product.productId)}`}>
              Back to {product.name}
            </Link>
          </p>
          <h1>{product.name} — Product Details</h1>
          <AvailabilityLabel available={product.available} />
          <StartingPrice basePrice={product.basePrice} />
          <dl className="facts">
            <dt>Description</dt>
            <dd>{orNotAvailable(product.description)}</dd>
            <dt>Origin</dt>
            <dd>{orNotAvailable(product.origin)}</dd>
            <dt>Brewing suggestion</dt>
            <dd>{orNotAvailable(product.brewingSuggestion)}</dd>
            {OPTION_FIELDS.map(([field, label]) => (
              <div key={field} className="facts__row">
                <dt>{label} options</dt>
                <dd>{product.options[field].map(optionText).join(', ')}</dd>
              </div>
            ))}
            <dt>Last updated</dt>
            <dd>{orNotAvailable(product.lastUpdated)}</dd>
          </dl>
        </article>
      )}
    </main>
  );
}
