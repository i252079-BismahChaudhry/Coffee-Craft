// One Product in the list. Shows only what the server returns (no description: the list
// response has none, ADR-005 Amendment 2; the taste tags take that line instead).
// D4 layout after the reference "Shop" design: photo on the left, details on the right.
// The photo is decorative (ADR-005 Amendment 3): it is not Product information and never claims
// to show this Product (PRD 13.1 has no product images).
import { Link } from 'react-router';
import { BarChart3, Bean, Flame, SlidersHorizontal } from 'lucide-react';
import { formatStrength } from '../../shared/format/displayText.js';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';
import { cardImageFor, cardImageSrcSetFor, CARD_IMAGE_ALT } from './cardImages.js';

function listText(values) {
  return values.length > 0 ? values.join(', ') : 'Not available';
}

export default function ProductCard({ product }) {
  const productPath = `/products/${encodeURIComponent(product.productId)}`;
  return (
    <article className="card product-card">
      <div className="product-card__media">
        <img
          src={cardImageFor(product.productId)}
          srcSet={cardImageSrcSetFor(product.productId)}
          sizes="(min-width: 860px) 200px, 100vw"
          alt={CARD_IMAGE_ALT}
          loading="lazy"
          referrerPolicy="no-referrer"
          width="800"
          height="560"
        />
      </div>
      <div className="product-card__body">
        <AvailabilityLabel available={product.available} />
        {/* h3: the Home page's results section already has an h2. */}
        <h3 className="card__title">
          <Link to={productPath}>{product.name}</Link>
        </h3>
        <p className="product-card__taste">
          <span className="visually-hidden">Taste: </span>
          {listText(product.tasteTags)}
        </p>
        <dl className="product-card__chips">
          <div className="product-card__chip">
            <dt className="visually-hidden">Bean Type</dt>
            <dd>
              <Bean className="icon" aria-hidden="true" />
              {listText(product.beanTypes)}
            </dd>
          </div>
          <div className="product-card__chip">
            <dt className="visually-hidden">Roast Level</dt>
            <dd>
              <Flame className="icon" aria-hidden="true" />
              {listText(product.roastLevels)}
            </dd>
          </div>
          <div className="product-card__chip">
            <dt className="visually-hidden">Strength</dt>
            <dd>
              <BarChart3 className="icon" aria-hidden="true" />
              {formatStrength(product.strength)}
            </dd>
          </div>
        </dl>
        <StartingPrice basePrice={product.basePrice} />
        <div className="product-card__actions">
          <Link
            to={`${productPath}/details`}
            className="button button--secondary"
            aria-label={`View details of ${product.name}`}
          >
            View Details
          </Link>
          <Link to={`${productPath}/customize`} className="button" aria-label={`Customize ${product.name}`}>
            <SlidersHorizontal className="icon" aria-hidden="true" />
            Customize
          </Link>
        </div>
      </div>
    </article>
  );
}
