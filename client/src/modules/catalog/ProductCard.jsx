// One Product in the list.
import { Link } from 'react-router';
import { formatStrength } from '../../shared/format/displayText.js';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';

export default function ProductCard({ product }) {
  return (
    <article className="card">
      <h2 className="card__title">
        <Link to={`/products/${encodeURIComponent(product.productId)}`}>{product.name}</Link>
      </h2>
      <AvailabilityLabel available={product.available} />
      <StartingPrice basePrice={product.basePrice} />
      <dl className="facts">
        <dt>Strength</dt>
        <dd>{formatStrength(product.strength)}</dd>
        <dt>Taste</dt>
        <dd>{product.tasteTags.length > 0 ? product.tasteTags.join(', ') : 'Not available'}</dd>
      </dl>
    </article>
  );
}
