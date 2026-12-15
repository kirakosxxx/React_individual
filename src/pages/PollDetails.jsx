import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePolls } from '../PollsContext';
import { isOpen } from '../logic';
import VoteForm from '../components/VoteForm';
import { Empty, ErrorBox, Loading } from '../components/StateViews';

// PAGE 2: details of one poll + voting
export default function PollDetails() {
  const { id } = useParams(); // the id from the address /polls/:id
  const navigate = useNavigate();
  const { polls, status, error, reload, deletePoll } = usePolls();

  if (status === 'loading') return <Loading />;
  if (status === 'error') return <ErrorBox message={error} onRetry={reload} />;

  const poll = polls.find((p) => p.id === id);
  if (!poll) return <Empty text="Poll not found." />;

  function handleDelete() {
    if (window.confirm('Delete this poll and all its votes?')) {
      deletePoll(poll.id);
      navigate('/');
    }
  }

  return (
    <section>
      <span className={isOpen(poll) ? 'badge open' : 'badge'}>{isOpen(poll) ? 'Open' : 'Closed'}</span>
      <h1>{poll.question}</h1>
      <p className="muted">Closes {new Date(poll.closesAt).toLocaleString()}</p>

      <div className="buttons">
        <Link className="button" to={`/polls/${poll.id}/results`}>
          Results
        </Link>
        <Link className="button" to={`/polls/${poll.id}/edit`}>
          Edit
        </Link>
        <button className="danger" onClick={handleDelete}>
          Delete
        </button>
      </div>

      {isOpen(poll) ? <VoteForm poll={poll} /> : <Empty text="This poll is closed. Voting is over." />}
    </section>
  );
}
