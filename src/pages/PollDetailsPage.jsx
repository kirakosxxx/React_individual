import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { useNow } from '../hooks/useNow';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isPollOpen } from '../logic/rules';
import { countVotes } from '../logic/results';
import { formatDateTime } from '../logic/dates';
import StatusBadge from '../components/StatusBadge';
import VoteForm from '../components/VoteForm';
import { EmptyState, ErrorState, Loading } from '../components/StateViews';

export default function PollDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { polls, votes, status, error, reload, deletePoll, updatePoll } = usePolls();
  const now = useNow();
  const [confirming, setConfirming] = useState(false);
  const [actionError, setActionError] = useState('');

  const poll = polls.find((p) => p.id === id);
  useDocumentTitle(poll ? poll.question : 'Poll');

  if (status === 'loading') return <Loading label="Loading poll…" />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  if (!poll) {
    return (
      <EmptyState title="Poll not found">
        <p>It may have been deleted.</p>
        <Link to="/">Back to all polls</Link>
      </EmptyState>
    );
  }

  const open = isPollOpen(poll, now);
  const voteCount = countVotes(poll.id, votes);

  async function handleDelete() {
    setActionError('');
    try {
      await deletePoll(poll.id);
      navigate('/', { state: { flash: `Poll “${poll.question}” was deleted.` } });
    } catch (e) {
      setActionError(e.message);
    }
  }

  async function handleCloseNow() {
    setActionError('');
    try {
      await updatePoll(poll.id, { closesAt: new Date().toISOString() });
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <article aria-labelledby="poll-title">
      <p>
        <Link to="/">← All polls</Link>
      </p>
      <div className="page-head">
        <div>
          <StatusBadge open={open} />
          <h1 id="poll-title">{poll.question}</h1>
        </div>
      </div>
      {poll.description && <p className="lead">{poll.description}</p>}
      <p className="muted">
        {open ? 'Closes' : 'Closed'} {formatDateTime(poll.closesAt)} · {voteCount}{' '}
        {voteCount === 1 ? 'vote' : 'votes'} · created {formatDateTime(poll.createdAt)}
      </p>

      <div className="actions">
        <Link to={`/polls/${poll.id}/results`} className="btn">
          Results
        </Link>
        <Link to={`/polls/${poll.id}/edit`} className="btn">
          Edit
        </Link>
        {open && (
          <button type="button" className="btn" onClick={handleCloseNow}>
            Close now
          </button>
        )}
        <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
          Delete
        </button>
      </div>

      {confirming && (
        <div className="notice notice-warning" role="alertdialog" aria-labelledby="confirm-text">
          <p id="confirm-text">
            Delete this poll and its {voteCount} {voteCount === 1 ? 'vote' : 'votes'}? This cannot be undone.
          </p>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={handleDelete} autoFocus>
              Yes, delete
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {actionError && (
        <div className="notice notice-error" role="alert">
          <p>{actionError}</p>
        </div>
      )}

      <h2>Vote</h2>
      {open ? (
        <VoteForm poll={poll} />
      ) : (
        <div className="notice notice-info">
          <p>This poll is closed, so new votes are not accepted.</p>
          <Link to={`/polls/${poll.id}/results`}>See the final results</Link>
        </div>
      )}
    </article>
  );
}
