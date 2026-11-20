// Runs one request and tracks its state: 'loading' | 'success' | 'error'.
// retry() runs it again. Old data is cleared first, so earlier results are never shown as new ones (EC-09).
// `key` identifies the request (for example the productId); a new key runs a new request.
import { useEffect, useState } from 'react';

export function useRequest(request, key) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', data: null, error: null });
    request().then(
      (data) => active && setState({ status: 'success', data, error: null }),
      (error) => active && setState({ status: 'error', data: null, error }),
    );
    return () => {
      active = false;
    };
    // `request` is recreated on every render; `key` and `attempt` decide when to run it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  return { ...state, retry: () => setAttempt((count) => count + 1) };
}
