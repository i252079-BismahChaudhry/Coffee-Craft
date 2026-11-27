// Cart (/cart): FR-09 review, FR-10 check when the Cart is opened; BR-12, BR-16, BR-17;
// EC-18, EC-21, EC-22. Every line, price, status and the subtotal come from the server's Cart
// check; the browser never multiplies or adds (ADR-006).
// S-06: Cart Quantity can be changed (1 to 10) and a line removed (BR-16). Each change is saved to
// Local Storage first and then the whole Cart is checked again, because the check runs whenever
// a line's Cart Quantity or the set of lines changes.
// S-07: "Recheck availability" runs the same check again on request (FR-10, BR-11).
// S-09: "Edit" opens the Customization screen for that line (?lineId=); "Save changes" there
// replaces or merges the line, then this screen opens and checks the whole Cart (BR-13, BR-16).
// S-12: accessory lines (type "accessory") are shown with name, price, Cart Quantity, line total
// and Remove. They are not sent to the Cart check; their line totals are price × Cart Quantity
// and are added to the server's coffee subtotal (team decision, 21 Nov 2026).
// S-14: "Proceed to Checkout" opens the demo Checkout page, only when the Cart is "Ready for
// confirmation", or holds only accessory lines (PRD v1.4 FR-14, BR-26).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Bean,
  CircleAlert,
  CircleCheck,
  Coffee,
  Flame,
  Mountain,
  Package,
  Pencil,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { checkCart } from '../../services/api/cartApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import { useCart } from './CartContext.jsx';
import CartQuantityStepper from './CartQuantityStepper.jsx';
import {
  accessoriesSubtotal,
  accessoryLineTotal,
  CartLimitError,
  findPriceChanges,
  SAVE_FAILED_MESSAGE,
} from './cartLines.js';
import { isAccessoryLine } from './cartStorage.js';
import './Cart.css';

const READINESS_TEXT = { ready: 'Ready for confirmation', needs_attention: 'Needs attention' };

// D4 design: the line's four selections as chips. The label stays as hidden text (NFR-06).
const OPTION_CHIPS = [
  { field: 'beanType', label: 'Bean Type', Icon: Bean },
  { field: 'roastLevel', label: 'Roast Level', Icon: Flame },
  { field: 'grind', label: 'Grind', Icon: Coffee },
  { field: 'amount', label: 'Amount', Icon: Package },
];

// Decorative highlights under the page title (D4 design). Display text only.
const CART_HIGHLIGHTS = [
  { text: 'Premium Blends', Icon: Bean },
  { text: 'Single Origins', Icon: Mountain },
  { text: 'Rich Flavours', Icon: Sparkles },
];

// What is sent to the check. The stored price and name are left out, so replacing the stored
// price after a check does not start another check.
function checkKeyOf(lines) {
  return JSON.stringify(
    lines.map(({ lineId, productId, beanType, roastLevel, grind, amount, cartQuantity }) => ({
      lineId,
      productId,
      beanType,
      roastLevel,
      grind,
      amount,
      cartQuantity,
    })),
  );
}

function lineMessages(line, checked) {
  if (!checked) return [];
  if (checked.status === 'no_longer_offered') return [`${line.name} is no longer offered.`];
  return checked.problems.map((problem) => problem.message);
}

function CartLine({ line, checked, priceNotice, checkDone, onChangeQuantity, onRemove, actionError, lineImage, lineImageAlt }) {
  const messages = lineMessages(line, checked);
  const unavailable = checked && checked.status !== 'ok';
  const itemLabel = `${line.name}, ${line.beanType}, ${line.roastLevel}, ${line.grind}, ${line.amount}`;
  const hasPackagePrice = checked?.packagePrice !== null && checked?.packagePrice !== undefined;
  const hasLineTotal = checkDone && checked?.status === 'ok' && checked.lineTotal !== null;

  return (
    <li className="cart-line">
      {/* The same decorative bean photo as the Product's card (ADR-005 Amendment 3), given by app/.
          Not Product information. The tile and its icon stay as the fallback when no photo loads. */}
      <div className="cart-line__media">
        <Coffee className="icon" aria-hidden="true" />
        {lineImage && (
          <img
            src={lineImage(line.productId)}
            alt={lineImageAlt}
            loading="lazy"
            referrerPolicy="no-referrer"
            width="400"
            height="400"
          />
        )}
      </div>

      <div className="cart-line__main">
        <div className="cart-line__head">
          <h2 className="cart-line__name">{line.name}</h2>
          {unavailable && checked.status === 'unavailable' && (
            <span className="badge badge--unavailable">Unavailable</span>
          )}
        </div>
        {messages.length > 0 && (
          <ul className="cart-line__problems" role="alert">
            {messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}

        <dl className="cart-line__chips">
          {OPTION_CHIPS.map(({ field, label, Icon }) => (
            <div key={field} className="chip">
              <dt className="visually-hidden">{label}</dt>
              <dd>
                <Icon className="icon" aria-hidden="true" />
                {line[field]}
              </dd>
            </div>
          ))}
        </dl>

        {checkDone ? (
          hasPackagePrice && (
            <p className="cart-line__price">
              <strong>{formatPrice(checked.packagePrice)}</strong> per package
            </p>
          )
        ) : (
          // EC-21: while the check is not done, only the stored price, labelled "Saved price".
          <p className="cart-line__price">
            Saved price <strong>{formatPrice(line.packagePrice)}</strong>
          </p>
        )}
        {priceNotice && (
          <p className="cart-line__notice" role="status">
            Price updated from {formatPrice(priceNotice.from)} to {formatPrice(priceNotice.to)}
          </p>
        )}

        <div className="cart-line__actions">
          <CartQuantityStepper
            id={`cart-quantity-${line.lineId}`}
            value={line.cartQuantity}
            onChange={(cartQuantity) => onChangeQuantity(line.lineId, cartQuantity)}
            itemLabel={itemLabel}
          />
          {/* A line whose Product is no longer in the catalogue can only be removed (PRD v1.1
              BR-17, D3-OI-4): there is no Product to customize. */}
          {checked?.status !== 'no_longer_offered' && (
            <>
              <Link
                className="cart-line__link"
                to={`/products/${encodeURIComponent(line.productId)}/customize?lineId=${encodeURIComponent(line.lineId)}`}
                // Marks an opening from the Cart: the screen starts from the line's current values.
                state={{ editFromCart: true }}
                aria-label={`Edit ${itemLabel}`}
              >
                <Pencil className="icon" aria-hidden="true" />
                Edit
              </Link>
              <span className="cart-line__divider" aria-hidden="true" />
            </>
          )}
          <button
            type="button"
            className="cart-line__link cart-line__link--danger"
            onClick={() => onRemove(line.lineId)}
            // The configuration is named, so two lines of one Product are told apart (NFR-06).
            aria-label={`Remove ${itemLabel} from the Cart`}
          >
            <Trash2 className="icon" aria-hidden="true" />
            Remove
          </button>
        </div>
        {actionError && (
          <p className="status-message status-message--error cart-line__error" role="alert">
            {actionError}
          </p>
        )}
      </div>

      <div className="cart-line__total">
        <Bean className="icon cart-line__decor" aria-hidden="true" />
        {hasLineTotal && (
          <dl>
            <dt>Line total</dt>
            <dd className="price">{formatPrice(checked.lineTotal)}</dd>
          </dl>
        )}
      </div>
    </li>
  );
}

// S-12: one accessory in the Cart. No customization, no availability flag.
function AccessoryCartLine({ line, onChangeQuantity, onRemove, actionError }) {
  return (
    <li className="cart-line cart-line--accessory">
      {/* The accessory's photo; the icon under it shows when there is no photo or it fails. */}
      <div className="cart-line__media">
        <ShoppingBag className="icon" aria-hidden="true" />
        {line.imageUrl && (
          <img
            src={line.imageUrl}
            alt={line.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            width="400"
            height="400"
          />
        )}
      </div>

      <div className="cart-line__main">
        <div className="cart-line__head">
          <h2 className="cart-line__name">{line.name}</h2>
        </div>
        <p className="cart-line__price">
          <strong>{formatPrice(line.price)}</strong> per item
        </p>
        <div className="cart-line__actions">
          <CartQuantityStepper
            id={`cart-quantity-${line.lineId}`}
            value={line.cartQuantity}
            onChange={(cartQuantity) => onChangeQuantity(line.lineId, cartQuantity)}
            itemLabel={line.name}
          />
          <span className="cart-line__divider" aria-hidden="true" />
          <button
            type="button"
            className="cart-line__link cart-line__link--danger"
            onClick={() => onRemove(line.lineId)}
            aria-label={`Remove ${line.name} from the Cart`}
          >
            <Trash2 className="icon" aria-hidden="true" />
            Remove
          </button>
        </div>
        {actionError && (
          <p className="status-message status-message--error cart-line__error" role="alert">
            {actionError}
          </p>
        )}
      </div>

      <div className="cart-line__total">
        <Bean className="icon cart-line__decor" aria-hidden="true" />
        <dl>
          <dt>Line total</dt>
          <dd className="price">{formatPrice(accessoryLineTotal(line))}</dd>
        </dl>
      </div>
    </li>
  );
}

// lineImage(productId) and lineImageAlt: the decorative photo for a line, passed in by app/.
export default function CartScreen({ lineImage = null, lineImageAlt = '' }) {
  const { lines, restoreFailed, replacePrices, setCartQuantity, removeLine } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [check, setCheck] = useState({ status: 'idle', result: null });
  const [priceNotices, setPriceNotices] = useState({});
  // A failed change is shown at its line; the Cart stays as it was (NFR-03).
  const [actionError, setActionError] = useState(null); // { lineId, message }
  const headingRef = useRef(null);

  // Runs one change. If it throws, nothing was saved or changed.
  const runChange = (lineId, change) => {
    try {
      change();
      setActionError(null);
      return true;
    } catch (error) {
      setActionError({
        lineId,
        message: error instanceof CartLimitError ? error.message : SAVE_FAILED_MESSAGE,
      });
      return false;
    }
  };

  const changeQuantity = (lineId, cartQuantity) =>
    runChange(lineId, () => setCartQuantity(lineId, cartQuantity));

  const remove = (lineId) => {
    // Keyboard users keep their place: focus moves to the Cart heading after the line is gone.
    if (runChange(lineId, () => removeLine(lineId))) headingRef.current?.focus();
  };

  // Only coffee lines go to the Cart check (S-12).
  const coffeeLines = lines.filter((line) => !isAccessoryLine(line));
  const hasCoffee = coffeeLines.length > 0;
  const checkKey = checkKeyOf(coffeeLines);
  const isEmpty = lines.length === 0;
  // FR-10: "Recheck availability" and "Retry" run the same check of every current line again.
  const recheck = () => setAttempt((count) => count + 1);

  useEffect(() => {
    // EC-22: an empty Cart does not call the server and shows no readiness status.
    // S-12: a Cart with only accessory lines does not call the server either.
    if (!hasCoffee) {
      setCheck({ status: 'idle', result: null });
      return undefined;
    }
    const controller = new AbortController();
    setCheck({ status: 'loading', result: null });

    checkCart(coffeeLines, { signal: controller.signal }).then(
      (result) => {
        // BR-17: show and keep the current price where it changed (saved to Local Storage).
        const { prices, notices } = findPriceChanges(coffeeLines, result.lines);
        if (Object.keys(prices).length > 0) {
          setPriceNotices((previous) => ({ ...previous, ...notices }));
          replacePrices(prices);
        }
        setCheck({ status: 'success', result });
      },
      (error) => {
        if (error?.name === 'AbortError') return;
        setCheck({ status: 'error', result: null });
      },
    );
    return () => controller.abort();
    // `lines` is read for this check only; `checkKey` decides when to check again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkKey, attempt]);

  const checkedById = Object.fromEntries((check.result?.lines ?? []).map((line) => [line.lineId, line]));
  const checkDone = check.status === 'success';
  // The summary needs the coffee check to have succeeded (EC-21), unless there is no coffee line.
  const showSummary = !isEmpty && (checkDone || !hasCoffee);
  const subtotal = (checkDone ? check.result.availableSubtotal : 0) + accessoriesSubtotal(lines);
  // Number of packages shown in the summary: the sum of Cart Quantity (same as the navigation bar).
  const totalPackages = lines.reduce((total, line) => total + line.cartQuantity, 0);
  // S-14: checkout only from a Cart that is ready (or holds no coffee line to check).
  const canCheckout = showSummary && (!hasCoffee || check.result.readiness === 'ready');

  return (
    <main className="cart-page">
      <div className="cart-page__header">
        <div className="cart-page__intro">
          <h1 ref={headingRef} tabIndex={-1} className="page-title">
            Your Coffee <span className="page-title__accent">Cart</span>
          </h1>
          <p className="cart-page__subtitle">A curated selection of your favorite coffee blends.</p>
          <ul className="cart-highlights" aria-label="Coffee Craft highlights">
            {CART_HIGHLIGHTS.map(({ text, Icon }) => (
              <li key={text}>
                <Icon className="icon" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        {hasCoffee && (
          <div className="cart-recheck">
            <button
              type="button"
              className="button button--secondary"
              onClick={recheck}
              disabled={check.status === 'loading'}
            >
              <RefreshCw className="icon" aria-hidden="true" />
              Recheck availability
            </button>
            {check.status === 'loading' && <LoadingState text="Checking availability…" />}
          </div>
        )}
      </div>

      {restoreFailed && (
        <p className="status-message status-message--error" role="alert">
          Your saved Cart could not be restored.
        </p>
      )}

      {isEmpty ? (
        <div className="status-message cart-empty">
          <ShoppingBag className="icon cart-empty__icon" aria-hidden="true" />
          <p>Your Cart is empty.</p>
          <p>
            <Link to="/" className="button">
              Go to Home
            </Link>
          </p>
        </div>
      ) : (
        <>
          {check.status === 'error' && (
            <div className="status-message status-message--error" role="alert">
              <p>Availability could not be checked.</p>
              <button type="button" className="button" onClick={recheck}>
                Retry
              </button>
            </div>
          )}

          <div className="cart-layout">
            <ul className="cart-lines">
              {lines.map((line) =>
                isAccessoryLine(line) ? (
                  <AccessoryCartLine
                    key={line.lineId}
                    line={line}
                    onChangeQuantity={changeQuantity}
                    onRemove={remove}
                    actionError={actionError?.lineId === line.lineId ? actionError.message : null}
                  />
                ) : (
                <CartLine
                  key={line.lineId}
                  line={line}
                  checked={checkedById[line.lineId]}
                  priceNotice={checkDone ? priceNotices[line.lineId] : null}
                  checkDone={checkDone}
                  onChangeQuantity={changeQuantity}
                  onRemove={remove}
                  actionError={actionError?.lineId === line.lineId ? actionError.message : null}
                  lineImage={lineImage}
                  lineImageAlt={lineImageAlt}
                />
                ),
              )}
            </ul>

            {showSummary && (
              <section className="cart-summary" aria-labelledby="cart-summary-heading">
                <div className="cart-summary__head">
                  <h2 id="cart-summary-heading">Cart Summary</h2>
                  <Coffee className="icon" aria-hidden="true" />
                </div>
                <dl className="cart-summary__rows">
                  <div className="cart-summary__row">
                    <dt>
                      <ShoppingCart className="icon" aria-hidden="true" />
                      Total Packages
                    </dt>
                    <dd>{totalPackages}</dd>
                  </div>
                  <div className="cart-summary__row cart-summary__row--subtotal">
                    <dt>Subtotal</dt>
                    <dd className="price">{formatPrice(subtotal)}</dd>
                  </div>
                </dl>
                {checkDone && (
                <p
                  className={`cart-summary__readiness cart-summary__readiness--${check.result.readiness}`}
                  role="status"
                >
                  {check.result.readiness === 'ready' ? (
                    <CircleCheck className="icon" aria-hidden="true" />
                  ) : (
                    <CircleAlert className="icon" aria-hidden="true" />
                  )}
                  {READINESS_TEXT[check.result.readiness]}
                </p>
                )}
                {canCheckout && (
                  <Link to="/checkout" className="button cart-summary__checkout">
                    Proceed to Checkout
                    <ArrowRight className="icon" aria-hidden="true" />
                  </Link>
                )}
                <Link to="/" className="button button--secondary cart-summary__continue">
                  <ArrowLeft className="icon" aria-hidden="true" />
                  Continue Shopping
                </Link>
              </section>
            )}
          </div>
        </>
      )}
    </main>
  );
}
