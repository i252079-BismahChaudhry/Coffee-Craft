// Product Details (/products/:productId/details): the fields in PRD 13.2 (FR-04, AC-04).
// Layout follows refrence image/Coffee Craft Classic Blend Product Page-5.png. The photo is
// decorative (ADR-005 Amendment 3 extension), not Product information; every PRD 13.2 field is
// shown as text. Ratings, favourites and in-page ordering in the reference are not in the PRD.
import { Link } from 'react-router';
import {
  ArrowLeft,
  Bean,
  CalendarDays,
  Coffee,
  Flame,
  Gauge,
  MapPin,
  Package,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { orNotAvailable, formatStrength } from '../../shared/format/displayText.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import AvailabilityLabel from './AvailabilityLabel.jsx';
import StartingPrice from './StartingPrice.jsx';
import TasteNoteIcon from './TasteNoteIcon.jsx';
import { useProduct } from './useProduct.js';
import { cardImageFor, cardImageSrcSetFor, CARD_IMAGE_ALT } from './cardImages.js';

const OPTION_FIELDS = [
  { field: 'beanType', label: 'Bean Type', Icon: Bean },
  { field: 'roastLevel', label: 'Roast Level', Icon: Flame },
  { field: 'grind', label: 'Grind', Icon: Coffee },
  { field: 'amount', label: 'Amount', Icon: Package },
];

const STRENGTH_STEPS = [1, 2, 3, 4, 5];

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
        <>
          <p className="back-link">
            <Link to={`/products/${encodeURIComponent(product.productId)}`}>
              <ArrowLeft className="icon" aria-hidden="true" />
              Back to {product.name}
            </Link>
          </p>
          <article className="details">
            <div className="details__aside">
              <div className="details__media">
                <img
                  src={cardImageFor(product.productId)}
                  srcSet={cardImageSrcSetFor(product.productId)}
                  sizes="(min-width: 900px) 560px, 100vw"
                  alt={CARD_IMAGE_ALT}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  width="800"
                  height="560"
                />
              </div>

              <section className="details__card details__notes" aria-labelledby="tasting-notes">
                <h2 id="tasting-notes" className="details__card-title">
                  <Sparkles className="icon" aria-hidden="true" />
                  Tasting Notes
                </h2>
                {product.tasteTags.length > 0 ? (
                  <ul className="tasting-notes">
                    {product.tasteTags.map((tag) => (
                      <li key={tag}>
                        <TasteNoteIcon tag={tag} className="icon tasting-notes__icon" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Not available</p>
                )}
              </section>
            </div>

            <div className="details__info">
              <div className="details__top">
                <AvailabilityLabel available={product.available} />
                <p className="eyebrow">Product Details</p>
              </div>
              <h1 className="page-title details__title">{product.name}</h1>
              <StartingPrice basePrice={product.basePrice} />
              <p className="details__lead">{orNotAvailable(product.description)}</p>

              <dl className="details__options" aria-label="Options offered">
                {OPTION_FIELDS.map(({ field, label, Icon }) => (
                  <div key={field} className="details__option">
                    <dt>
                      <Icon className="icon" aria-hidden="true" />
                      {label} options
                    </dt>
                    <dd>{product.options[field].map(optionText).join(', ')}</dd>
                  </div>
                ))}
              </dl>

              <dl className="details__facts">
                <div className="details__card details__fact">
                  <dt>
                    <MapPin className="icon" aria-hidden="true" />
                    Origin
                  </dt>
                  <dd>{orNotAvailable(product.origin)}</dd>
                </div>
                <div className="details__card details__fact">
                  <dt>
                    <Coffee className="icon" aria-hidden="true" />
                    Brewing suggestion
                  </dt>
                  <dd>{orNotAvailable(product.brewingSuggestion)}</dd>
                </div>
                <div className="details__card details__fact">
                  <dt>
                    <Gauge className="icon" aria-hidden="true" />
                    Strength
                  </dt>
                  <dd>
                    {/* Decorative dots; the text gives the value (NFR-06). */}
                    {product.strength?.value ? (
                      <span className="strength-dots" aria-hidden="true">
                        {STRENGTH_STEPS.map((step) => (
                          <span
                            key={step}
                            className={`strength-dots__dot${step <= product.strength.value ? ' strength-dots__dot--on' : ''}`}
                          />
                        ))}
                      </span>
                    ) : null}
                    {formatStrength(product.strength)}
                  </dd>
                </div>
              </dl>

              <p className="details__updated">
                <CalendarDays className="icon" aria-hidden="true" />
                Last updated <span>{orNotAvailable(product.lastUpdated)}</span>
              </p>

              <nav aria-label="Product information" className="product-links product-links--primary-first">
                <Link to={`/products/${encodeURIComponent(product.productId)}/customize`}>
                  <SlidersHorizontal className="icon" aria-hidden="true" />
                  Customize
                </Link>
                <Link to={`/products/${encodeURIComponent(product.productId)}/taste`}>
                  <Coffee className="icon" aria-hidden="true" />
                  Taste Information
                </Link>
              </nav>
            </div>
          </article>
        </>
      )}
    </main>
  );
}
