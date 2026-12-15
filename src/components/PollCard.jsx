import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../logic/dates';

export default function PollCard({ poll, open, voteCount }) {
  return (
    <li className="card poll-card">
      <div className="poll-card-top">
        <StatusBadge open={open} />
        <span className="muted">
          {voteCount} {voteCount === 1 ? 'vote' : 'votes'} · {poll.options.length} options
        </span>
      </div>
      <h2 className="poll-card-title">
        <Link to={`/polls/${poll.id}`}>{poll.question}</Link>
      </h2>
      <p className="muted">
        {open ? 'Closes' : 'Closed'} {formatDateTime(poll.closesAt)}
      </p>
      <div className="poll-card-links">
        <Link to={`/polls/${poll.id}`}>{open ? 'Vote' : 'Details'}</Link>
        <Link to={`/polls/${poll.id}/results`}>Results</Link>
      </div>
    </li>
  );
}
