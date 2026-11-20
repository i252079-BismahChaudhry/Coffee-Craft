// Customization module (client): selection state kept across screens, the quote hook, and the
// option fields. It shows the server's answer; it never decides validity or prices (ADR-006).
export { CustomizationProvider } from './CustomizationContext.jsx';
export { useSelections } from './useSelections.js';
export { useQuote } from './useQuote.js';
export { SELECTION_FIELDS } from './selectionState.js';
export { default as OptionField } from './OptionField.jsx';
export { default as QuoteProblems } from './QuoteProblems.jsx';
import './Customization.css';
