import { Link, useParams } from 'react-router-dom';
import { usePolls } from '../PollsContext';
import { usePollResults } from '../hooks';
import { Empty, ErrorBox, Loading } from '../components/StateViews';

// PAGE 3: results — votes and percentage of every option
export default function PollResults() {
  const { id } = useParams();
  const { polls, votes, status, error, reload } = usePolls();
  const poll = polls.find((p) => p.id === id);
  const results = usePollResults(poll, votes);

  if (status === 'loading') return <Loading />;
  if (status === 'error') return <ErrorBox message={error} onRetry={reload} />;
  if (!poll) return <Empty text="Poll not found." />;

  return (
    <section>
      <Link to={`/polls/${poll.id}`}>← Back to the poll</Link>
      <h1>Results: {poll.question}</h1>
      <p>
        Total votes: <strong>{results.total}</strong>
      </p>

      {results.total === 0 ? (
        <Empty text="No votes yet." />
      ) : (
        <ul className="list">
          {results.rows.map((row) => (
            <li key={row.id} className="card">
              <div className="result-line">
                <span>{row.text}</span>
                <span>
                  <strong>{row.percent}%</strong> ({row.count})
                </span>
              </div>
              <div className="bar">
                <div className="fill" style={{ width: `${row.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
