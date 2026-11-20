// One Product in the list. Shows only what the server returns.
import { Link } from 'react-router';
import { formatStrength } from '../../shared/format/displayText.js';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';

function listText(values) {
  return values.length > 0 ? values.join(', ') : 'Not available';
}

export default function ProductCard({ product }) {
  return (
    <article className="card">
      {/* h3: the Home page's results section already has an h2. */}
      <h3 className="card__title">
        <Link to={`/products/${encodeURIComponent(product.productId)}`}>{product.name}</Link>
      </h3>
      <AvailabilityLabel available={product.available} />
      <StartingPrice basePrice={product.basePrice} />
      <dl className="facts">
        <dt>Strength</dt>
        <dd>{formatStrength(product.strength)}</dd>
        <dt>Bean Type</dt>
        <dd>{listText(product.beanTypes)}</dd>
        <dt>Roast Level</dt>
        <dd>{listText(product.roastLevels)}</dd>
        <dt>Taste</dt>
        <dd>{listText(product.tasteTags)}</dd>
      </dl>
    </article>
  );
}
