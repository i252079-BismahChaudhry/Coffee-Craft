// Number of packages in the Cart, shown next to "Cart" in the navigation bar (D4 redesign).
// Total packages = the sum of Cart Quantity over all lines in the Cart held by the browser (team
// decision, 21 Nov 2026). Display only: no price, no server call. Nothing is shown for an empty Cart.
import { useCart } from './CartContext.jsx';

export default function CartCount() {
  const { lines } = useCart();
  const packages = lines.reduce((total, line) => total + line.cartQuantity, 0);
  if (packages === 0) return null;
  return (
    <span className="cart-count">
      <span aria-hidden="true">{packages}</span>
      <span className="visually-hidden">, {packages === 1 ? '1 package' : `${packages} packages`}</span>
    </span>
  );
}
