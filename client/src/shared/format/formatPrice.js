// Money is shown as "Rs. 1,200" (PRD BR-15, CON-09). Formatting only; prices come from the server.
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function formatPrice(amount) {
  return `Rs. ${numberFormat.format(amount)}`;
}
