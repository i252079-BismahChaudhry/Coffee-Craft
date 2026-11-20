// Availability as text (never by colour alone, NFR-06). The value comes from the server.
export default function AvailabilityLabel({ available }) {
  return (
    <span className={available ? 'badge' : 'badge badge--unavailable'}>
      {available ? 'Available' : 'Unavailable'}
    </span>
  );
}
