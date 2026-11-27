// Taste Information (/products/:productId/taste): FR-03, AC-03, PRD 6.5.
// Shows the Product's taste tags and strength (from the server) and its Bean Type and Roast Level
// options with the fixed PRD explanations. No value is invented (EC-03): a missing value shows
// "Not available". Customization selections are kept in the CustomizationProvider above the
// routes, so leaving and returning to Customization keeps them (EC-10).
// D4 "tasting experience" layout: a hero with the decorative card photo (ADR-005 Amendment 3,
// third extension), note cards with icons, a five-level strength meter (PRD 6.5 scale), and
// option cards. Every value is text; icons, swatches and the photo are decorative (NFR-06).
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Bean, Flame, Gauge, Info, SlidersHorizontal, Sparkles } from 'lucide-react';
import { orNotAvailable, formatStrength } from '../../shared/format/displayText.js';
import { useBack } from '../../shared/hooks/useBack.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import { OPTION_EXPLANATIONS, STRENGTH_SCALE_TEXT, STRENGTH_LEVELS } from './optionExplanations.js';
import { useProduct } from './useProduct.js';
import TasteNoteIcon from './TasteNoteIcon.jsx';
import { cardImageFor } from './cardImages.js';

// Section heading with a small gold ornament line on each side.
function SectionHeading({ id, Icon, children }) {
  return (
    <h2 id={id} className="tasting__heading">
      <span className="tasting__rule" aria-hidden="true" />
      <Icon className="icon" aria-hidden="true" />
      {children}
      <span className="tasting__rule" aria-hidden="true" />
    </h2>
  );
}

function OptionCards({ heading, field, options, Icon }) {
  return (
    <section className="tasting__section" aria-labelledby={`taste-${field}`}>
      <SectionHeading id={`taste-${field}`} Icon={Icon}>
        {heading}
      </SectionHeading>
      <dl className="taste-options">
        {options.map((option) => (
          <div
            key={option.name}
            className={`taste-option taste-option--${field}${option.available ? '' : ' taste-option--unavailable'}`}
            data-option={option.name}
          >
            {/* Decorative: an icon medallion; for Roast Level also a colour swatch of the roast. */}
            <span className="taste-option__medallion" aria-hidden="true">
              <Icon className="icon" />
            </span>
            <dt>
              {option.name}
              {!option.available && ' (Unavailable)'}
            </dt>
            <dd>{orNotAvailable(OPTION_EXPLANATIONS[field][option.name])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function TasteInformationScreen() {
  const { status, data: product, retry, notFound } = useProduct();
  const productPath = product ? `/products/${encodeURIComponent(product.productId)}` : '/';
  const goBack = useBack(productPath);
  // Opened while a Cart line is edited: "Customize" returns to that edit (S-09, EC-10).
  const [searchParams] = useSearchParams();
  const lineId = searchParams.get('lineId');
  const editQuery = lineId === null ? '' : `?lineId=${encodeURIComponent(lineId)}`;

  if (notFound) return <NotFoundPage />;

  const strengthValue = product?.strength?.value ?? null;

  return (
    <main className="tasting">
      <p className="back-link">
        <button type="button" className="button button--secondary" onClick={goBack}>
          <ArrowLeft className="icon" aria-hidden="true" />
          Back
        </button>
      </p>
      {status === 'loading' && <LoadingState text="Loading taste information…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <article>
          {/* Hero: decorative photo (alt=""); the text carries the meaning. */}
          <header className="tasting__hero">
            <img className="tasting__hero-image" src={cardImageFor(product.productId)} alt="" loading="lazy" referrerPolicy="no-referrer" />
            <div className="tasting__hero-content">
              <p className="eyebrow eyebrow--rule">Taste Information</p>
              <h1 className="tasting__title">{product.name}</h1>
              <p className="tasting__lead">{orNotAvailable(product.description)}</p>
              <ul className="tasting__chips" aria-label="At a glance">
                {product.tasteTags.map((tag) => (
                  <li key={tag}>
                    <TasteNoteIcon tag={tag} />
                    {tag}
                  </li>
                ))}
                <li>
                  <Gauge className="icon" aria-hidden="true" />
                  Strength {formatStrength(product.strength)}
                </li>
              </ul>
            </div>
          </header>

          {/* Taste notes and strength side by side on wide screens. */}
          <div className="tasting__profile">
            <section className="tasting__panel" aria-labelledby="taste-notes">
              <SectionHeading id="taste-notes" Icon={Sparkles}>
                Taste
              </SectionHeading>
              {product.tasteTags.length > 0 ? (
                <ul className="note-cards" aria-label="Taste notes">
                  {product.tasteTags.map((tag) => (
                    <li key={tag} className="note-card">
                      <span className="note-card__medallion" aria-hidden="true">
                        <TasteNoteIcon tag={tag} className="icon note-card__icon" />
                      </span>
                      <span className="note-card__name">{tag}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="tasting__empty">Not available</p>
              )}
            </section>

            <section className="tasting__panel" aria-labelledby="taste-strength">
              <SectionHeading id="taste-strength" Icon={Gauge}>
                Strength
              </SectionHeading>
              <p className="strength__value">{formatStrength(product.strength)}</p>
              {/* Five-level meter; the text above carries the value (NFR-06). */}
              {strengthValue !== null && (
                <ol className="strength-meter-lg" aria-hidden="true">
                  {STRENGTH_LEVELS.map((label, index) => (
                    <li
                      key={label}
                      className={`strength-meter-lg__level${index + 1 <= strengthValue ? ' strength-meter-lg__level--on' : ''}${index + 1 === strengthValue ? ' strength-meter-lg__level--current' : ''}`}
                    >
                      <span className="strength-meter-lg__bar" />
                      <span className="strength-meter-lg__label">
                        {index + 1} {label}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="taste-section__note">{STRENGTH_SCALE_TEXT}</p>
            </section>
          </div>

          <OptionCards heading="Bean Type" field="beanType" options={product.options.beanType} Icon={Bean} />
          <OptionCards heading="Roast Level" field="roastLevel" options={product.options.roastLevel} Icon={Flame} />

          <nav aria-label="Product information" className="tasting__actions product-links product-links--primary-first">
            <Link to={`${productPath}/customize${editQuery}`}>
              <SlidersHorizontal className="icon" aria-hidden="true" />
              Customize
            </Link>
            <Link to={`${productPath}/details`}>
              <Info className="icon" aria-hidden="true" />
              Product Details
            </Link>
          </nav>
        </article>
      )}
    </main>
  );
}
