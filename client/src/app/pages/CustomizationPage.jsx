// Customization screen (/products/:productId/customize): FR-05, FR-06, FR-07; PRD AC-05 to AC-07.
// Composes parts from several modules (AGENTS.md section 3): the option fields and quote from
// Customization, the price display from Pricing, and Cart Quantity / Add to Cart from Cart.
// Every change asks the server for a quote; the browser only shows the answer (ADR-006).
// S-09: with ?lineId= the screen edits that Cart line (BR-13, BR-16, EC-14): it opens with the
// line's values and Cart Quantity, the button reads "Save changes", the one edited line is checked
// with the same lineId, and only an ok line replaces the old one or merges into an identical line.
// Then the Cart opens and checks the whole Cart. An unknown lineId is an unknown page (EC-17).
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Coffee, Info, Pencil } from 'lucide-react';
import { useProduct, OPTION_CATEGORIES } from '../../modules/catalog/index.js';
import {
  useSelections,
  useQuote,
  OptionField,
  QuoteProblems,
  SELECTION_FIELDS,
} from '../../modules/customization/index.js';
import { ConfiguredPrice } from '../../modules/pricing/index.js';
import {
  CartQuantityStepper,
  AddToCartButton,
  useAddToCart,
  useEditCartLine,
} from '../../modules/cart/index.js';
import LoadingState from '../../shared/components/LoadingState.jsx';
import ErrorState from '../../shared/components/ErrorState.jsx';
import NotFoundPage from '../../shared/components/NotFoundPage.jsx';
import './CustomizationPage.css';

const SELECTIONS_LOST = 'Your selections were lost. Please choose your options again.';

export default function CustomizationPage() {
  const { status, data: product, retry, notFound } = useProduct();
  const [searchParams] = useSearchParams();
  const lineId = searchParams.get('lineId');
  const editing = lineId !== null;
  const editState = useEditCartLine(lineId);
  // The line must exist and belong to this Product; anything else is an unknown page (EC-17).
  const editLine =
    editing && editState.line && product && editState.line.productId === product.productId
      ? editState.line
      : null;
  const lineNotFound = editing && status === 'success' && !editLine;

  const { selections, selectionsLost, select, startOver, discard } = useSelections(
    status === 'success' && (!editing || editLine) ? product : null,
    OPTION_CATEGORIES,
    editLine,
  );
  const [cartQuantity, setCartQuantity] = useState(() => editState.line?.cartQuantity ?? 1);
  const quoteState = useQuote(product?.productId, selections, cartQuantity);
  const addState = useAddToCart();
  // One action state for the screen: "Save changes" when editing, otherwise "Add to Cart".
  const actionState = editing ? editState : addState;
  const navigate = useNavigate();
  const location = useLocation();

  // "Edit" in the Cart always opens the line's current values (BR-16). Coming back from Taste
  // Information or Product Details keeps the selections being edited (EC-10). The marker is then
  // removed from this history entry, so Back to this screen keeps the edit too.
  const openedFromCart = Boolean(location.state?.editFromCart);
  const hasEditLine = editLine !== null;
  useEffect(() => {
    if (!openedFromCart || !hasEditLine) return;
    startOver();
    setCartQuantity(editLine.cartQuantity);
    navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null });
    // Runs once per opening from the Cart; the other values are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openedFromCart, hasEditLine]);

  // A message about an earlier add or save attempt no longer applies once the configuration changes.
  const { reset: resetAction } = actionState;
  const configurationKey = JSON.stringify({ selections, cartQuantity });
  useEffect(() => resetAction(), [configurationKey, resetAction]);

  if (notFound || lineNotFound) return <NotFoundPage />;

  const quote = quoteState.status === 'success' ? quoteState.quote : null;
  const problems = quote?.problems ?? [];
  const fieldProblem = (field) => problems.find((problem) => problem.field === field);
  const productProblems = problems.filter((problem) => problem.field === 'product');
  // Add to Cart / Save changes only for a configuration the server found valid and available
  // (BR-14(h), BR-13).
  const canAdd = Boolean(quote?.valid && quote?.available && quote.packagePrice !== null);

  const configuration = () => ({
    productId: product.productId,
    name: product.name,
    ...selections,
    cartQuantity,
  });

  // FR-08: the Cart checks the one new line again on the server, then adds it; then go to the Cart.
  const addToCart = async () => {
    const added = await addState.add(configuration());
    if (added) navigate('/cart');
  };

  // BR-16: the edited line alone is checked (same lineId); only if ok is it replaced or merged.
  const saveChanges = async () => {
    const saved = await editState.save(configuration());
    if (saved) {
      navigate('/cart');
      discard();
    }
  };

  const submit = editing ? saveChanges : addToCart;
  const busy = actionState.status === 'adding' || actionState.status === 'saving';
  const productPath = product ? `/products/${encodeURIComponent(product.productId)}` : '/';
  // Taste Information and Product Details keep ?lineId=, so their links come back to this edit.
  const editQuery = editing ? `?lineId=${encodeURIComponent(lineId)}` : '';

  return (
    <main className="customize-page">
      {status === 'loading' && <LoadingState text="Loading product…" />}
      {status === 'error' && <ErrorState message="Products could not be loaded." onRetry={retry} />}
      {status === 'success' && (
        <>
          <p className="back-link">
            {editing ? (
              <Link to="/cart">
                <ArrowLeft className="icon" aria-hidden="true" />
                Back to Cart
              </Link>
            ) : (
              <Link to={productPath}>
                <ArrowLeft className="icon" aria-hidden="true" />
                Back to {product.name}
              </Link>
            )}
          </p>
          <header className="customize-page__header">
            <h1>Customize {product.name}</h1>
            {editing && (
              <p className="customize-page__editing">
                <Pencil className="icon" aria-hidden="true" />
                You are changing an item in your Cart.
              </p>
            )}
          </header>

          {selectionsLost && (
            <p className="status-message status-message--error" role="alert">
              {SELECTIONS_LOST}
            </p>
          )}

          {selections && (
            <div className="customize-page__layout">
              <form className="customize-page__options" onSubmit={(event) => event.preventDefault()}>
                {SELECTION_FIELDS.map(({ field, label }) => (
                  <OptionField
                    key={field}
                    field={field}
                    label={label}
                    categoryOptions={OPTION_CATEGORIES[field]}
                    productOptions={product.options[field]}
                    value={selections[field]}
                    onChange={select}
                    problem={fieldProblem(field)}
                  />
                ))}
              </form>

              <section className="customize-page__summary" aria-labelledby="summary-heading">
                <h2 id="summary-heading">Your configuration</h2>
                {/* The current selections, shown again for review. Validity and price come from
                    the server's quote below. */}
                <dl className="summary-selections">
                  {SELECTION_FIELDS.map(({ field, label }) => (
                    <div key={field} className="summary-selections__row">
                      <dt>{label}</dt>
                      <dd>{selections[field] ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
                <QuoteProblems problems={productProblems} />
                <ConfiguredPrice
                  status={quoteState.status}
                  packagePrice={quote?.packagePrice}
                  lineTotal={quote?.lineTotal}
                  cartQuantity={cartQuantity}
                  onRetry={quoteState.retry}
                />
                <div className="customize-page__cart">
                  <CartQuantityStepper
                    id="cart-quantity"
                    value={cartQuantity}
                    onChange={setCartQuantity}
                    itemLabel={product.name}
                  />
                  <AddToCartButton
                    enabled={canAdd && !busy}
                    onAdd={submit}
                    describedBy="add-to-cart-message"
                    label={editing ? 'Save changes' : 'Add to Cart'}
                  />
                </div>
                <div id="add-to-cart-message" className="cart-add__message">
                  {busy && (
                    <p className="status" role="status">
                      {editing ? 'Saving your changes…' : 'Adding to your Cart…'}
                    </p>
                  )}
                  {actionState.status === 'blocked' && (
                    <p className="status-message status-message--error" role="alert">
                      {actionState.message}
                    </p>
                  )}
                  {actionState.status === 'rejected' && <QuoteProblems problems={actionState.problems} />}
                  {actionState.status === 'error' && (
                    <div className="status-message status-message--error" role="alert">
                      <p>{actionState.message}</p>
                      <button type="button" className="button" onClick={submit}>
                        Retry
                      </button>
                    </div>
                  )}
                </div>
                {/* Selections are kept while visiting these screens and coming back (EC-10). */}
                <nav aria-label="Product information" className="customize-page__links product-links">
                  <Link to={`${productPath}/taste${editQuery}`}>
                    <Coffee className="icon" aria-hidden="true" />
                    Taste Information
                  </Link>
                  <Link to={`${productPath}/details${editQuery}`}>
                    <Info className="icon" aria-hidden="true" />
                    Product Details
                  </Link>
                </nav>
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}
