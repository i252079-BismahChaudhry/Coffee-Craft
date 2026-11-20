export default function LoadingState({ text = 'Loading…' }) {
  return (
    <p className="status" role="status">
      {text}
    </p>
  );
}
