// Starting price "From Rs. X for 250g" (PRD 13.2), using the base price the server sent.
import { formatPrice } from '../../shared/format/formatPrice.js';

export default function StartingPrice({ basePrice }) {
  return <p className="price">From {formatPrice(basePrice)} for 250g</p>;
}
