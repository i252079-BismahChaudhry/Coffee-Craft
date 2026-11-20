// "Back" that returns to the previous screen in this tab. When the screen was opened directly
// (no earlier entry in this app's history), it goes to `fallbackPath` instead of leaving the app.
import { useLocation, useNavigate } from 'react-router';

// React Router gives the first history entry of the app the key "default".
export function hasPreviousEntry(locationKey) {
  return typeof locationKey === 'string' && locationKey !== 'default';
}

export function useBack(fallbackPath) {
  const location = useLocation();
  const navigate = useNavigate();
  return () => {
    if (hasPreviousEntry(location.key)) navigate(-1);
    else navigate(fallbackPath);
  };
}
