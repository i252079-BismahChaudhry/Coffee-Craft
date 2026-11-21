// Availability as text (never by colour alone, NFR-06). The value comes from the server.
// The icon is decorative; the word is the information.
import { CircleCheck, CircleSlash } from 'lucide-react';

export default function AvailabilityLabel({ available }) {
  const Icon = available ? CircleCheck : CircleSlash;
  return (
    <span className={available ? 'badge' : 'badge badge--unavailable'}>
      <Icon className="icon" aria-hidden="true" />
      {available ? 'Available' : 'Unavailable'}
    </span>
  );
}
