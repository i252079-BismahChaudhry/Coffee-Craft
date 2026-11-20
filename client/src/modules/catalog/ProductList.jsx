// Product list for Home / Coffee Selection (PRD FR-01). Shows only what the server returns.
import { Link } from 'react-router';
import { formatRupees } from '../../shared/format/currency.js';
import './ProductList.css';

function ProductCard({ product }) {
  return (
    <li className="product-card">
      <h3 className="product-card__name">
        <Link to={`/products/${encodeURIComponent(product.productId)}`}>{product.name}</Link>
      </h3>
      {!product.available && <p className="product-card__unavailable">Unavailable</p>}
      <dl className="product-card__facts">
        <div>
          <dt>Strength</dt>
          <dd>
            {product.strength.value} — {product.strength.label}
          </dd>
        </div>
        <div>
          <dt>Bean Type</dt>
          <dd>{product.beanTypes.join(', ')}</dd>
        </div>
        <div>
          <dt>Roast Level</dt>
          <dd>{product.roastLevels.join(', ')}</dd>
        </div>
        <div>
          <dt>Taste</dt>
          <dd>{product.tasteTags.join(', ')}</dd>
        </div>
      </dl>
      <p className="product-card__price">From {formatRupees(product.basePrice)} for 250g</p>
    </li>
  );
}

export default function ProductList({ products }) {
  return (
    <ul className="product-list">
      {products.map((product) => (
        <ProductCard key={product.productId} product={product} />
      ))}
    </ul>
  );
}
