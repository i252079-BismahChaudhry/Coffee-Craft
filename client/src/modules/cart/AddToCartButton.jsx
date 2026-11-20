// "Add to Cart" button. The screen enables it only when the server's quote says the configuration
// is valid and available (BR-14(h), ADR-005 Amendment 2). The add itself (Cart check, Cart state,
// Local Storage) is slice S-05.
export default function AddToCartButton({ enabled, onAdd, describedBy }) {
  return (
    <button
      type="button"
      className="button"
      disabled={!enabled}
      onClick={onAdd}
      aria-describedby={describedBy}
    >
      Add to Cart
    </button>
  );
}
