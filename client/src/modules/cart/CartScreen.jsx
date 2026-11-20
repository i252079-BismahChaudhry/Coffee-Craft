// Cart (/cart): FR-09 review, FR-10 check when the Cart is opened; BR-12, BR-16, BR-17;
// EC-18, EC-21, EC-22. Every line, price, status and the subtotal come from the server's Cart
// check; the browser never multiplies or adds (ADR-006).
// S-06: Cart Quantity can be changed (1 to 10) and a line removed (BR-16). Each change is saved to
// Local Storage first and then the whole Cart is checked again, because the check runs whenever
// a line's Cart Quantity or the set of lines changes. Editing a line's configuration and
// "Recheck availability" come in a later slice.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { checkCart } from '../../services/api/cartApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import { useCart } from './CartContext.jsx';
import CartQuantityControl from './CartQuantityControl.jsx';
import { CartLimitError } from './cartLines.js';
import './Cart.css';

const READINESS_TEXT = { ready: 'Ready for confirmation', needs_attention: 'Needs attention' };

// Local Storage refused the change. Not in PRD Appendix A; see the S-06 notes.
const SAVE_FAILED_MESSAGE = 'Your Cart could not be saved. Please try again.';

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
        // BR-17: show and keep the current price where it changed.
        const changed = {};
        const notices = {};
        for (const checked of result.lines) {
          const stored = lines.find((line) => line.lineId === checked.lineId);
          if (stored && checked.packagePrice !== null && checked.packagePrice !== stored.packagePrice) {
            changed[checked.lineId] = checked.packagePrice;
            notices[checked.lineId] = { from: stored.packagePrice, to: checked.packagePrice };
          }
        }
        if (Object.keys(changed).length > 0) {
          setPriceNotices((previous) => ({ ...previous, ...notices }));
          replacePrices(changed);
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
          {check.status === 'loading' && <LoadingState text="Checking availability…" />}
          {check.status === 'error' && (
            <div className="status-message status-message--error" role="alert">
              <p>Availability could not be checked.</p>
              <button type="button" className="button" onClick={() => setAttempt((n) => n + 1)}>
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
