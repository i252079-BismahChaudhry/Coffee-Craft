// Money is whole rupees, shown as "Rs. 1,200" (PRD BR-15, CON-09). Formatting only.
export function formatRupees(amount) {
  return `Rs. ${Number(amount).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}
