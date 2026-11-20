// Home and Coffee Selection: all Products (FR-01, AC-01). The filter panel is added in a later slice.
import { fetchProducts } from '../../services/api/productsApi.js';
import { useRequest } from '../../shared/hooks/useRequest.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import ProductCard from './ProductCard.jsx';

function productsFoundText(count) {
  return count === 1 ? '1 product found' : `${count} products found`;
}

export default function ProductListScreen() {
  const { status, data: products, retry } = useRequest(fetchProducts, 'all-products');

  return (
    <main>
      <h1>Our coffees</h1>
      {status === 'loading' && <LoadingState text="Loading products…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && products.length === 0 && <p className="status">No products found</p>}
      {status === 'success' && products.length > 0 && (
        <>
          <p className="status" aria-live="polite">
            {productsFoundText(products.length)}
          </p>
          <ul className="card-list">
            {products.map((product) => (
              <li key={product.productId}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
