// Accessories (/accessories), S-12, after the "Accessories Collection" reference design: a hero,
// category tabs, a sort control and a grid of accessory cards. No customization. The list comes
// from GET /api/accessories; the tabs and the sort only reorder or narrow what the server sent.
// An accessory goes into the same Cart in Local Storage as a line with type "accessory" (no
// server check, team decision 21 Nov 2026). The photos are decorative.
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Coffee,
  Cog,
  CookingPot,
  FlaskConical,
  Gift,
  LayoutGrid,
  Scale,
  ShoppingCart,
} from 'lucide-react';
import { fetchAccessories } from '../../services/api/accessoriesApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import { useCart, CartLimitError, SAVE_FAILED_MESSAGE } from '../../modules/cart/index.js';
import { SORTS, arrangeAccessories } from './accessorySort.js';
import './AccessoriesPage.css';

const ADDED_MESSAGE = 'Added to your Cart.';

// Hero photo: team image (grinder, beans, pour-over), bundled in client/public/images/.
const HERO_PHOTO = '/images/accessories-hero.jpg';

const CATEGORIES = [
  { value: 'all', label: 'All Accessories', Icon: LayoutGrid },
  { value: 'mugs', label: 'Mugs & Cups', Icon: Coffee },
  { value: 'brewing', label: 'Brewing Tools', Icon: FlaskConical },
  { value: 'grinders', label: 'Grinders', Icon: Cog },
  { value: 'kettles', label: 'Kettles', Icon: CookingPot },
  { value: 'scales', label: 'Scales', Icon: Scale },
  { value: 'gift-sets', label: 'Gift Sets', Icon: Gift },
];

function AccessoryCard({ accessory, onAdd, feedback }) {
  const messageId = `accessory-message-${accessory.accessoryId}`;
  return (
    <article className="card product-card accessory-card">
      <div className="product-card__media accessory-card__media">
        <Coffee className="icon accessory-card__fallback" aria-hidden="true" />
        {accessory.imageUrl && (
          <img
            src={accessory.imageUrl}
            alt={accessory.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            width="800"
            height="560"
          />
        )}
        {accessory.available ? (
          <span className="badge accessory-card__badge">Available</span>
        ) : (
          <span className="badge badge--unavailable accessory-card__badge">Unavailable</span>
        )}
      </div>
      <div className="product-card__body accessory-card__body">
        <h3 className="card__title accessory-card__title">{accessory.name}</h3>
        <p className="accessory-card__description">{accessory.description}</p>
        <div className="accessory-card__footer">
          <p className="price accessory-card__price">{formatPrice(accessory.price)}</p>
          <button
            type="button"
            className="button accessory-card__add"
            onClick={() => onAdd(accessory)}
            disabled={!accessory.available}
            aria-describedby={feedback ? messageId : undefined}
            aria-label={`Add ${accessory.name} to Cart`}
          >
            <ShoppingCart className="icon" aria-hidden="true" />
            Add to Cart
          </button>
        </div>
        {feedback && (
          <p
            id={messageId}
            className={`accessory-card__message${feedback.ok ? '' : ' accessory-card__message--error'}`}
            role={feedback.ok ? 'status' : 'alert'}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </article>
  );
}

export default function AccessoriesPage() {
  const { addAccessory } = useCart();
  const [result, setResult] = useState({ status: 'loading', accessories: [] });
  const [attempt, setAttempt] = useState(0);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const [feedback, setFeedback] = useState({}); // accessoryId -> { ok, message }

  useEffect(() => {
    const controller = new AbortController();
    setResult({ status: 'loading', accessories: [] });
    fetchAccessories({ signal: controller.signal })
      .then((accessories) => setResult({ status: 'success', accessories }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setResult({ status: 'error', accessories: [] });
      });
    return () => controller.abort();
  }, [attempt]);

  const add = (accessory) => {
    let next;
    try {
      addAccessory(accessory);
      next = { ok: true, message: ADDED_MESSAGE };
    } catch (error) {
      next = { ok: false, message: error instanceof CartLimitError ? error.message : SAVE_FAILED_MESSAGE };
    }
    setFeedback((previous) => ({ ...previous, [accessory.accessoryId]: next }));
  };

  const sorted = arrangeAccessories(result.accessories, category, sort);

  return (
    <main className="accessories-page">
      {/* Hero. The photo is decorative (alt=""); the text carries the meaning. */}
      <header className="hero accessories-hero">
        <img className="hero__image" src={HERO_PHOTO} alt="" width="1305" height="600" />
        <div className="hero__content">
          <p className="eyebrow">Coffee Accessories</p>
          <h1 className="hero__title accessories-hero__title">Everything for a Better Coffee Experience</h1>
          <p className="hero__text">Mugs, brewing tools, grinders and more — curated for coffee lovers.</p>
          <div className="hero__actions">
            <a href="#collection" className="button">
              Shop Accessories
              <ArrowRight className="icon" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Category tabs: they narrow the list the server sent. */}
      <div className="accessory-tabs" role="group" aria-label="Accessory categories">
        {CATEGORIES.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            className={`accessory-tab${category === value ? ' accessory-tab--active' : ''}`}
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            <Icon className="icon" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <section id="collection" className="accessory-collection" aria-labelledby="collection-heading" aria-busy={result.status === 'loading'}>
        <div className="accessory-collection__head">
          <h2 id="collection-heading" className="accessory-collection__title">
            Accessories Collection
          </h2>
          <label className="accessory-sort">
            <span>Sort by:</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {Object.entries(SORTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {result.status === 'loading' && (
          <p className="status-message" role="status">
            Loading accessories…
          </p>
        )}

        {result.status === 'error' && (
          <div className="status-message status-message--error" role="alert">
            <p>Accessories could not be loaded.</p>
            <button type="button" className="button" onClick={() => setAttempt((count) => count + 1)}>
              Retry
            </button>
          </div>
        )}

        {result.status === 'success' &&
          (sorted.length === 0 ? (
            <p className="status-message">No accessories found</p>
          ) : (
            <ul className="accessory-grid">
              {sorted.map((accessory) => (
                <li key={accessory.accessoryId}>
                  <AccessoryCard
                    accessory={accessory}
                    onAdd={add}
                    feedback={feedback[accessory.accessoryId]}
                  />
                </li>
              ))}
            </ul>
          ))}
      </section>
    </main>
  );
}
