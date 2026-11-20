// "Page not found" with a "Go to Home" link (PRD EC-17, Appendix A).
// In shared/ so both the app routes and the catalog screens (unknown Product) can show it.
import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main>
      <h1>Page not found</h1>
      <Link to="/">Go to Home</Link>
    </main>
  );
}
