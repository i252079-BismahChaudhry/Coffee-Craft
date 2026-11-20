// Product page (/products/:productId): name, description, price, availability.
// Taste Information and Product Details are separate views reachable from here (PRD 4.2 rule 3).
import { Link } from 'react-router';
import { orNotAvailable } from '../../shared/format/displayText.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';
import { useProduct } from './useProduct.js';

export default function ProductScreen() {
  const { status, data: product, retry, notFound } = useProduct();

  if (notFound) return <NotFoundPage />;

  return (
    <main>
      <p>
        <Link to="/">Back to all products</Link>
      </p>
      {status === 'loading' && <LoadingState text="Loading product…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <article>
          <h1>{product.name}</h1>
          <AvailabilityLabel available={product.available} />
          <StartingPrice basePrice={product.basePrice} />
          <p>{orNotAvailable(product.description)}</p>
          <nav aria-label="Product information" className="product-links">
            <Link to={`/products/${encodeURIComponent(product.productId)}/customize`}>
              Customize
            </Link>
            <Link to={`/products/${encodeURIComponent(product.productId)}/taste`}>
              Taste Information
            </Link>
            <Link to={`/products/${encodeURIComponent(product.productId)}/details`}>
              Product Details
            </Link>
          </nav>
        </article>
      )}
    </main>
  );
}
