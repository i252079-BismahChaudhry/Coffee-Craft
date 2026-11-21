// "Page not found" with a "Go to Home" link (PRD EC-17, Appendix A).
// In shared/ so both the app routes and the catalog screens (unknown Product) can show it.
import { Link } from 'react-router';
import { Coffee } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main className="not-found panel">
      <Coffee className="icon" aria-hidden="true" />
      <h1>Page not found</h1>
      <Link to="/" className="button">
        Go to Home
      </Link>
    </main>
  );
}
