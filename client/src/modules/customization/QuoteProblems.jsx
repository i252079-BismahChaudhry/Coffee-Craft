// The problems the server found in the configuration, with its exact messages (PRD Appendix A).
export default function QuoteProblems({ problems }) {
  if (!problems || problems.length === 0) return null;
  return (
    <div className="status-message status-message--error quote-problems" role="alert">
      <ul>
        {problems.map((problem) => (
          <li key={`${problem.code}-${problem.field}`}>{problem.message}</li>
        ))}
      </ul>
    </div>
  );
}
