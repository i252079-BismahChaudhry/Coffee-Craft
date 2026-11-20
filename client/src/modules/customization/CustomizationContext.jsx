// Holds the Customization selections of every Product in browser memory (React Context and
// useReducer, ADR-002 Amendment 1). Placed above the routes in app/, so selections survive moving
// between Customization, Taste Information and Product Details (EC-10), but not a reload (BR-19).
import { createContext, useReducer } from 'react';
import { selectionsReducer, INITIAL_STATE } from './selectionState.js';

export const CustomizationContext = createContext(null);

export function CustomizationProvider({ children }) {
  const [state, dispatch] = useReducer(selectionsReducer, INITIAL_STATE);
  return (
    <CustomizationContext.Provider value={{ state, dispatch }}>{children}</CustomizationContext.Provider>
  );
}
