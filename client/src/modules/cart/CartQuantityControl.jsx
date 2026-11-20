// Cart Quantity (number of configured packages, not Amount: BR-06), chosen next to Add to Cart.
// A whole number from 1 to 10, default 1 (BR-16); the list offers only those values (EC-20).
export const CART_QUANTITY_MIN = 1;
export const CART_QUANTITY_MAX = 10;

const CHOICES = Array.from(
  { length: CART_QUANTITY_MAX - CART_QUANTITY_MIN + 1 },
  (_, index) => CART_QUANTITY_MIN + index,
);

export default function CartQuantityControl({ value, onChange, id = 'cart-quantity' }) {
  return (
    <div className="cart-quantity">
      <label htmlFor={id}>Cart Quantity</label>
      <select id={id} value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {CHOICES.map((choice) => (
          <option key={choice} value={choice}>
            {choice}
          </option>
        ))}
      </select>
    </div>
  );
}
