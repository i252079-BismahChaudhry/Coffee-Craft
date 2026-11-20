// Small display helpers. They only format values the server sent; they decide nothing.

// An empty optional field shows "Not available" (PRD BR-18, EC-03).
export function orNotAvailable(text) {
  return typeof text === 'string' && text.trim() !== '' ? text : 'Not available';
}

// Strength as "3 — Medium" (PRD AC-03). The label comes from the server.
export function formatStrength(strength) {
  return strength?.label ? `${strength.value} — ${strength.label}` : 'Not available';
}
