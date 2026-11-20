// Cart (/cart): FR-09 review, FR-10 check when the Cart is opened; BR-12, BR-16, BR-17;
// EC-18, EC-21, EC-22. Every line, price, status and the subtotal come from the server's Cart
// check; the browser never multiplies or adds (ADR-006).
// Changing Cart Quantity, editing, removing and "Recheck availability" come in a later slice.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { checkCart } from '../../services/api/cartApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import { useCart } from './CartContext.jsx';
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

function CartLine({ line, checked, priceNotice, checkDone }) {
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
        <dt>Cart Quantity</dt>
        <dd>{line.cartQuantity}</dd>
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
    </li>
  );
}

export default function CartScreen() {
  const { lines, restoreFailed, replacePrices } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [check, setCheck] = useState({ status: 'idle', result: null });
  const [priceNotices, setPriceNotices] = useState({});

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
      <h1>Your Cart</h1>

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
