// Product page (/products/:productId): name, description, price, availability.
// Taste Information and Product Details are separate views reachable from here (PRD 4.2 rule 3).
import { Link } from 'react-router';
import { ArrowLeft, SlidersHorizontal, Coffee, Info } from 'lucide-react';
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
      <p className="back-link">
        <Link to="/">
          <ArrowLeft className="icon" aria-hidden="true" />
          Back to all products
        </Link>
      </p>
      {status === 'loading' && <LoadingState text="Loading product…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <article className="panel">
          <h1>{product.name}</h1>
          <AvailabilityLabel available={product.available} />
          <StartingPrice basePrice={product.basePrice} />
          <p className="panel__lead">{orNotAvailable(product.description)}</p>
          <nav aria-label="Product information" className="product-links product-links--primary-first">
            <Link to={`/products/${encodeURIComponent(product.productId)}/customize`}>
              <SlidersHorizontal className="icon" aria-hidden="true" />
              Customize
            </Link>
            <Link to={`/products/${encodeURIComponent(product.productId)}/taste`}>
              <Coffee className="icon" aria-hidden="true" />
              Taste Information
            </Link>
            <Link to={`/products/${encodeURIComponent(product.productId)}/details`}>
              <Info className="icon" aria-hidden="true" />
              Product Details
            </Link>
          </nav>
        </article>
      )}
    </main>
  );
}
