// Shows the configured package price and line total that the server calculated (BR-15, FR-07).
// Display only: the browser never calculates or multiplies a price (ADR-006).
import { formatPrice } from '../../shared/format/formatPrice.js';

export default function ConfiguredPrice({ status, packagePrice, lineTotal, cartQuantity, onRetry }) {
  if (status === 'loading') {
    return (
      <p className="configured-price status" role="status">
        Calculating price…
      </p>
    );
  }

  if (status === 'error') {
    return (
      <div className="status-message status-message--error configured-price" role="alert">
        <p>The price could not be calculated. Please try again.</p>
        <button type="button" className="button" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  // No price for an invalid configuration (PRD Example 3); the problems explain why.
  if (status !== 'success' || packagePrice === null || packagePrice === undefined) return null;

  return (
    <dl className="configured-price facts" aria-live="polite">
      <dt>Package price</dt>
      <dd className="price">{formatPrice(packagePrice)}</dd>
      {lineTotal !== null && lineTotal !== undefined && (
        <div className="facts__row">
          <dt>Line total ({cartQuantity === 1 ? '1 package' : `${cartQuantity} packages`})</dt>
          <dd className="price">{formatPrice(lineTotal)}</dd>
        </div>
      )}
    </dl>
  );
}
