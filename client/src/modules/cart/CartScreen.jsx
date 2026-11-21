// Cart (/cart): FR-09 review, FR-10 check when the Cart is opened; BR-12, BR-16, BR-17;
// EC-18, EC-21, EC-22. Every line, price, status and the subtotal come from the server's Cart
// check; the browser never multiplies or adds (ADR-006).
// S-06: Cart Quantity can be changed (1 to 10) and a line removed (BR-16). Each change is saved to
// Local Storage first and then the whole Cart is checked again, because the check runs whenever
// a line's Cart Quantity or the set of lines changes.
// S-07: "Recheck availability" runs the same check again on request (FR-10, BR-11).
// S-09: "Edit" opens the Customization screen for that line (?lineId=); "Save changes" there
// replaces or merges the line, then this screen opens and checks the whole Cart (BR-13, BR-16).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { checkCart } from '../../services/api/cartApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import { useCart } from './CartContext.jsx';
import CartQuantityControl from './CartQuantityControl.jsx';
import { CartLimitError, findPriceChanges, SAVE_FAILED_MESSAGE } from './cartLines.js';
import './Cart.css';

const READINESS_TEXT = { ready: 'Ready for confirmation', needs_attention: 'Needs attention' };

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

function CartLine({ line, checked, priceNotice, checkDone, onChangeQuantity, onRemove, actionError }) {
  const messages = lineMessages(line, checked);
  const unavailable = checked && checked.status !== 'ok';

  return (
    <li className="cart-line">
      <h2 className="cart-line__name">{line.name}</h2>
      {unavailable && checked.status === 'unavailable' && (
        <span className="badge badge--unavailable">Unavailable</span>
      )}
      {messages.length > 0 && (
        <ul className="cart-line__problems" role="alert">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      <dl className="facts">
        <dt>Bean Type</dt>
        <dd>{line.beanType}</dd>
        <dt>Roast Level</dt>
        <dd>{line.roastLevel}</dd>
        <dt>Grind</dt>
        <dd>{line.grind}</dd>
        <dt>Amount</dt>
        <dd>{line.amount}</dd>
        {checkDone ? (
          <>
            {checked?.packagePrice !== null && checked?.packagePrice !== undefined && (
              <div className="facts__row">
                <dt>Package price</dt>
                <dd>{formatPrice(checked.packagePrice)}</dd>
              </div>
            )}
            {checked?.status === 'ok' && checked.lineTotal !== null && (
              <div className="facts__row">
                <dt>Line total</dt>
                <dd className="price">{formatPrice(checked.lineTotal)}</dd>
              </div>
            )}
          </>
        ) : (
          // EC-21: while the check is not done, only the stored price, labelled "Saved price".
          <div className="facts__row">
            <dt>Saved price</dt>
            <dd>{formatPrice(line.packagePrice)}</dd>
          </div>
        )}
      </dl>
      {priceNotice && (
        <p className="cart-line__notice" role="status">
          Price updated from {formatPrice(priceNotice.from)} to {formatPrice(priceNotice.to)}
        </p>
      )}
      <div className="cart-line__actions">
        <CartQuantityControl
          id={`cart-quantity-${line.lineId}`}
          value={line.cartQuantity}
          onChange={(cartQuantity) => onChangeQuantity(line.lineId, cartQuantity)}
        />
        <Link
          className="button button--secondary"
          to={`/products/${encodeURIComponent(line.productId)}/customize?lineId=${encodeURIComponent(line.lineId)}`}
          // Marks an opening from the Cart: the screen starts from the line's current values.
          state={{ editFromCart: true }}
          aria-label={`Edit ${line.name}, ${line.beanType}, ${line.roastLevel}, ${line.grind}, ${line.amount}`}
        >
          Edit
        </Link>
        <button
          type="button"
          className="button button--secondary"
          onClick={() => onRemove(line.lineId)}
          // The configuration is named, so two lines of one Product are told apart (NFR-06).
          aria-label={`Remove ${line.name}, ${line.beanType}, ${line.roastLevel}, ${line.grind}, ${line.amount} from the Cart`}
        >
          Remove
        </button>
      </div>
      {actionError && (
        <p className="status-message status-message--error cart-line__error" role="alert">
          {actionError}
        </p>
      )}
    </li>
  );
}

export default function CartScreen() {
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

  const checkKey = checkKeyOf(lines);
  const isEmpty = lines.length === 0;
  // FR-10: "Recheck availability" and "Retry" run the same check of every current line again.
  const recheck = () => setAttempt((count) => count + 1);

  useEffect(() => {
    // EC-22: an empty Cart does not call the server and shows no readiness status.
    if (isEmpty) {
      setCheck({ status: 'idle', result: null });
      return undefined;
    }
    const controller = new AbortController();
    setCheck({ status: 'loading', result: null });

    checkCart(lines, { signal: controller.signal }).then(
      (result) => {
        // BR-17: show and keep the current price where it changed (saved to Local Storage).
        const { prices, notices } = findPriceChanges(lines, result.lines);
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

  return (
    <main className="cart-page">
      <h1 ref={headingRef} tabIndex={-1}>
        Your Cart
      </h1>

      {restoreFailed && (
        <p className="status-message status-message--error" role="alert">
          Your saved Cart could not be restored.
        </p>
      )}

      {isEmpty ? (
        <div className="status-message">
          <p>Your Cart is empty.</p>
          <p>
            <Link to="/">Go to Home</Link>
          </p>
        </div>
      ) : (
        <>
          <div className="cart-recheck">
            <button
              type="button"
              className="button button--secondary"
              onClick={recheck}
              disabled={check.status === 'loading'}
            >
              Recheck availability
            </button>
            {check.status === 'loading' && <LoadingState text="Checking availability…" />}
          </div>
          {check.status === 'error' && (
            <div className="status-message status-message--error" role="alert">
              <p>Availability could not be checked.</p>
              <button type="button" className="button" onClick={recheck}>
                Retry
              </button>
            </div>
          )}

          <ul className="cart-lines">
            {lines.map((line) => (
              <CartLine
                key={line.lineId}
                line={line}
                checked={checkedById[line.lineId]}
                priceNotice={checkDone ? priceNotices[line.lineId] : null}
                checkDone={checkDone}
                onChangeQuantity={changeQuantity}
                onRemove={remove}
                actionError={actionError?.lineId === line.lineId ? actionError.message : null}
              />
            ))}
          </ul>

          {checkDone && (
            <section className="cart-summary" aria-label="Cart summary">
              <dl className="facts">
                <dt>Subtotal</dt>
                <dd className="price">{formatPrice(check.result.availableSubtotal)}</dd>
              </dl>
              <p className="cart-summary__readiness" role="status">
                {READINESS_TEXT[check.result.readiness]}
              </p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
