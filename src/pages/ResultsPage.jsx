import { Link, useParams } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { usePollResults } from '../hooks/usePollResults';
import { useNow } from '../hooks/useNow';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPollOpen } from '../logic/rules';
import { formatDateTime } from '../logic/dates';
import ResultBars from '../components/ResultBars';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, Loading } from '../components/StateViews';

export default function ResultsPage() {
  const { id } = useParams();
  const { polls, votes, status, error, reload } = usePolls();
  const now = useNow();
  const poll = polls.find((p) => p.id === id);
  const results = usePollResults(poll, votes); // hook is called before any "return"
  useDocumentTitle(poll ? `Results: ${poll.question}` : 'Results');

  if (status === 'loading') return <Loading label="Loading results…" />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  if (!poll) {
    return (
      <EmptyState title="Poll not found">
        <Link to="/">Back to all polls</Link>
      </EmptyState>
    );
  }

  const open = isPollOpen(poll, now);

  return (
    <article aria-labelledby="results-title">
      <p>
        <Link to={`/polls/${poll.id}`}>← Back to the poll</Link>
      </p>
      <StatusBadge open={open} />
      <h1 id="results-title">Results: {poll.question}</h1>
      <p className="muted">
        {open ? 'Voting is open until' : 'Voting closed on'} {formatDateTime(poll.closesAt)}
      </p>

      <div className="card">
        <p className="total">
          Total votes: <strong>{results.total}</strong>
        </p>
        {results.total === 0 ? (
          <EmptyState title="No votes yet">
            {open ? <Link to={`/polls/${poll.id}`}>Be the first to vote</Link> : <p>Nobody voted in this poll.</p>}
          </EmptyState>
        ) : (
          <ResultBars results={results} />
        )}
      </div>
    </article>
  );
}
