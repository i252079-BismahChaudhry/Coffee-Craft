// An error message with a "Retry" button (PRD EC-08, Appendix A).
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="status status--error" role="alert">
      <p>{message}</p>
      <button type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
