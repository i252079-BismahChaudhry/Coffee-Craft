// Cart Quantity on a Cart line as a − / + stepper (D4 design). Same rule as the list on the
// Customization screen: a whole number from 1 to 10 (BR-16); the buttons stop at the limits, so
// values outside the range cannot be chosen (EC-20). It only reports the new value through
// onChange; saving and the Cart check stay in CartScreen. Cart Quantity is not Amount (BR-06).
import { Minus, Plus } from 'lucide-react';
import { CART_QUANTITY_MIN, CART_QUANTITY_MAX } from './CartQuantityControl.jsx';

export default function CartQuantityStepper({ id, value, onChange, itemLabel }) {
  const labelId = `${id}-label`;
  return (
    <div className="qty">
      <span id={labelId} className="qty__label">
        Cart Quantity
      </span>
      <div className="qty__stepper" role="group" aria-labelledby={labelId}>
        <button
          type="button"
          className="qty__button"
          onClick={() => onChange(value - 1)}
          disabled={value <= CART_QUANTITY_MIN}
          aria-label={`Decrease Cart Quantity of ${itemLabel}`}
        >
          <Minus className="icon" aria-hidden="true" />
        </button>
        <output id={id} className="qty__value" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="qty__button"
          onClick={() => onChange(value + 1)}
          disabled={value >= CART_QUANTITY_MAX}
          aria-label={`Increase Cart Quantity of ${itemLabel}`}
        >
          <Plus className="icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
