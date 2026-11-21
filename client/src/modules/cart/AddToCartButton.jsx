// "Add to Cart" button. The screen enables it only when the server's quote says the configuration
// is valid and available (BR-14(h), ADR-005 Amendment 2). The add itself is useAddToCart.
// When a Cart line is edited the same button reads "Save changes" (BR-16); see useEditCartLine.
export default function AddToCartButton({ enabled, onAdd, describedBy, label = 'Add to Cart' }) {
  return (
    <button
      type="button"
      className="button"
      disabled={!enabled}
      onClick={onAdd}
      aria-describedby={describedBy}
    >
      {label}
    </button>
  );
}
