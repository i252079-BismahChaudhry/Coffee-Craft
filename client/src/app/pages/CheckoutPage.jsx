// Demo Checkout (/checkout), S-14 (PRD v1.4: FR-14, BR-26, BR-27, EC-25 to EC-28; ADR-002
// Amendment 9, ADR-003 Amendment 3, ADR-006 Amendment 2).
// - The coffee lines are checked again with POST /api/cart/check when the page opens; the order
//   can be placed only when the Cart is "Ready for confirmation" (or holds only accessory lines).
//   Totals come from the server check plus the accessory line totals, as in the Cart (BR-25).
// - The contact details (name, phone, email, address) are checked in the browser and kept in
//   memory only: never sent to the server, never saved in Local Storage. No card, no payment.
// - "Place demo order" empties the Cart and shows the demo confirmation. Nothing is sent or saved.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, CircleAlert, CircleCheck, Lock, ShoppingBag } from 'lucide-react';
import { checkCart } from '../../services/api/cartApi.js';
import { formatPrice } from '../../shared/format/formatPrice.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import {
  useCart,
  accessoriesSubtotal,
  accessoryLineTotal,
  findPriceChanges,
  isAccessoryLine,
} from '../../modules/cart/index.js';
import { EMPTY_DETAILS, firstInvalidField, validateCheckoutDetails } from './checkoutForm.js';
import './CheckoutPage.css';

export const PLACE_FAILED_MESSAGE = 'Your demo order could not be placed. Please try again.';

const FIELDS = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name', maxLength: 100 },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', maxLength: 20 },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', maxLength: 100 },
  { name: 'address', label: 'Delivery address', multiline: true, autoComplete: 'street-address', maxLength: 300 },
];

function lineDescription(line) {
  if (isAccessoryLine(line)) return null;
  return `${line.beanType}, ${line.roastLevel}, ${line.grind}, ${line.amount}`;
}

export default function CheckoutPage() {
  const { lines, replacePrices, clearCart } = useCart();
  const [attempt, setAttempt] = useState(0);
  const [check, setCheck] = useState({ status: 'idle', result: null });
  const [priceNotices, setPriceNotices] = useState({});
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [errors, setErrors] = useState({});
  const [placeError, setPlaceError] = useState(null);
  const [placed, setPlaced] = useState(null); // { fullName, total } after a demo order
  const inputRefs = useRef({});
  const confirmationRef = useRef(null);

  const coffeeLines = lines.filter((line) => !isAccessoryLine(line));
  const hasCoffee = coffeeLines.length > 0;

  // Check the coffee lines once when the page opens and on "Retry" (BR-26, EC-21).
  useEffect(() => {
    if (!hasCoffee) {
      setCheck({ status: 'idle', result: null });
      return undefined;
    }
    const controller = new AbortController();
    setCheck({ status: 'loading', result: null });
    checkCart(coffeeLines, { signal: controller.signal }).then(
      (result) => {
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
    // Checked when the page opens and on Retry only; the Cart is not changed on this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, hasCoffee]);

  useEffect(() => {
    if (placed) confirmationRef.current?.focus();
  }, [placed]);

  // ---------- Demo order placed ----------
  if (placed) {
    return (
      <main className="checkout-page">
        <section className="checkout-done" aria-labelledby="checkout-done-heading">
          <CircleCheck className="icon checkout-done__icon" aria-hidden="true" />
          <h1 id="checkout-done-heading" ref={confirmationRef} tabIndex={-1} className="page-title">
            Thank you, {placed.fullName}!
          </h1>
          <p className="checkout-done__lead" role="status">
            Your demo order has been placed.
          </p>
          <p className="checkout-done__total">
            Order total <strong className="price">{formatPrice(placed.total)}</strong>
          </p>
          <p className="checkout-note">
            <Lock className="icon" aria-hidden="true" />
            This is a demo: no payment was taken, and your details were not sent or saved.
          </p>
          <Link to="/" className="button">
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  // ---------- Empty Cart (EC-22) ----------
  if (lines.length === 0) {
    return (
      <main className="checkout-page">
        <h1 className="page-title">Checkout</h1>
        <div className="status-message cart-empty">
          <ShoppingBag className="icon cart-empty__icon" aria-hidden="true" />
          <p>Your Cart is empty.</p>
          <p>
            <Link to="/" className="button">
              Go to Home
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const checkDone = check.status === 'success';
  const checkedById = Object.fromEntries((check.result?.lines ?? []).map((line) => [line.lineId, line]));
  const ready = !hasCoffee || (checkDone && check.result.readiness === 'ready');
  const total = (checkDone ? check.result.availableSubtotal : 0) + accessoriesSubtotal(lines);

  const change = (name) => (event) => {
    const value = event.target.value;
    setDetails((previous) => ({ ...previous, [name]: value }));
    // A message goes away once its field is changed; the field is checked again on submit.
    setErrors((previous) => {
      if (!(name in previous)) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  };

  const placeOrder = (event) => {
    event.preventDefault();
    if (!ready) return;
    const found = validateCheckoutDetails(details);
    setErrors(found);
    const first = firstInvalidField(found);
    if (first) {
      inputRefs.current[first]?.focus();
      return;
    }
    const orderTotal = total;
    try {
      clearCart();
    } catch {
      // Local Storage refused the change: no false success (EC-28); the Cart and form stay.
      setPlaceError(PLACE_FAILED_MESSAGE);
      return;
    }
    setPlaceError(null);
    setPlaced({ fullName: details.fullName.trim(), total: orderTotal });
    setDetails(EMPTY_DETAILS);
  };

  return (
    <main className="checkout-page">
      <div className="checkout-page__header">
        <h1 className="page-title">
          Demo <span className="page-title__accent">Checkout</span>
        </h1>
        <p className="checkout-page__subtitle">
          Enter your contact details to place a demo order. No payment is taken.
        </p>
        <Link to="/cart" className="cart-line__link checkout-page__back">
          <ArrowLeft className="icon" aria-hidden="true" />
          Back to Cart
        </Link>
      </div>

      {hasCoffee && check.status === 'loading' && <LoadingState text="Checking availability…" />}

      {check.status === 'error' && (
        <div className="status-message status-message--error" role="alert">
          <p>Availability could not be checked.</p>
          <button type="button" className="button" onClick={() => setAttempt((count) => count + 1)}>
            Retry
          </button>
        </div>
      )}

      {checkDone && check.result.readiness === 'needs_attention' && (
        <div className="status-message status-message--error" role="alert">
          <p>
            <CircleAlert className="icon" aria-hidden="true" /> Needs attention
          </p>
          <p>Your Cart needs attention. Please review it in the Cart before placing the order.</p>
          <p>
            <Link to="/cart" className="button">
              Back to Cart
            </Link>
          </p>
        </div>
      )}

      {ready && (
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={placeOrder} noValidate aria-labelledby="checkout-form-heading">
            <h2 id="checkout-form-heading">Your details</h2>
            {FIELDS.map(({ name, label, type, autoComplete, maxLength, multiline }) => {
              const id = `checkout-${name}`;
              const error = errors[name];
              const shared = {
                id,
                name,
                value: details[name],
                onChange: change(name),
                autoComplete,
                maxLength,
                required: true,
                'aria-invalid': error ? 'true' : 'false',
                'aria-describedby': error ? `${id}-error` : undefined,
                ref: (element) => {
                  inputRefs.current[name] = element;
                },
                className: `checkout-field__input${error ? ' checkout-field__input--invalid' : ''}`,
              };
              return (
                <div key={name} className="checkout-field">
                  <label htmlFor={id}>{label}</label>
                  {multiline ? <textarea rows={3} {...shared} /> : <input type={type} {...shared} />}
                  {error && (
                    <p id={`${id}-error`} className="checkout-field__error">
                      <CircleAlert className="icon" aria-hidden="true" />
                      {error}
                    </p>
                  )}
                </div>
              );
            })}

            <p className="checkout-note">
              <Lock className="icon" aria-hidden="true" />
              Demo payment: no card is needed and no payment is taken. Your details stay on this page and are
              not sent or saved.
            </p>

            {placeError && (
              <p className="status-message status-message--error" role="alert">
                {placeError}
              </p>
            )}

            <button type="submit" className="button checkout-form__submit">
              Place demo order
            </button>
          </form>

          <section className="cart-summary checkout-summary" aria-labelledby="checkout-summary-heading">
            <div className="cart-summary__head">
              <h2 id="checkout-summary-heading">Order Summary</h2>
            </div>
            <ul className="checkout-summary__lines">
              {lines.map((line) => {
                const accessory = isAccessoryLine(line);
                const lineTotal = accessory ? accessoryLineTotal(line) : checkedById[line.lineId]?.lineTotal;
                const notice = priceNotices[line.lineId];
                return (
                  <li key={line.lineId} className="checkout-summary__line">
                    <div>
                      <p className="checkout-summary__name">{line.name}</p>
                      {lineDescription(line) && <p className="checkout-summary__options">{lineDescription(line)}</p>}
                      <p className="checkout-summary__options">Cart Quantity {line.cartQuantity}</p>
                      {notice && (
                        <p className="cart-line__notice" role="status">
                          Price updated from {formatPrice(notice.from)} to {formatPrice(notice.to)}
                        </p>
                      )}
                    </div>
                    {typeof lineTotal === 'number' && <p className="price">{formatPrice(lineTotal)}</p>}
                  </li>
                );
              })}
            </ul>
            <dl className="cart-summary__rows">
              <div className="cart-summary__row cart-summary__row--subtotal">
                <dt>Total</dt>
                <dd className="price">{formatPrice(total)}</dd>
              </div>
            </dl>
            {hasCoffee && (
              <p className="cart-summary__readiness cart-summary__readiness--ready" role="status">
                <CircleCheck className="icon" aria-hidden="true" />
                Ready for confirmation
              </p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
