// Asks the server for the quote of the current configuration whenever it changes (FR-06, FR-07).
// States: 'idle' | 'loading' | 'success' | 'error'. The old answer is cleared before every new
// request, so a price is never shown for selections it was not calculated for.
import { useEffect, useState } from 'react';
import { fetchQuote } from '../../services/api/configurationsApi.js';

export function useQuote(productId, selections, cartQuantity) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'idle', quote: null });

  // One text key, so the effect runs again only when a value really changes.
  const requestKey =
    productId && selections ? JSON.stringify({ productId, ...selections, cartQuantity }) : null;

  useEffect(() => {
    if (requestKey === null) {
      setState({ status: 'idle', quote: null });
      return undefined;
    }
    const controller = new AbortController();
    setState({ status: 'loading', quote: null });
    fetchQuote(JSON.parse(requestKey), { signal: controller.signal }).then(
      (quote) => setState({ status: 'success', quote }),
      (error) => {
        if (error?.name === 'AbortError') return;
        setState({ status: 'error', quote: null });
      },
    );
    return () => controller.abort();
  }, [requestKey, attempt]);

  return { ...state, retry: () => setAttempt((count) => count + 1) };
}
