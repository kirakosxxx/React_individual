import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePolls } from '../PollsContext';
import { useFilteredPolls } from '../hooks';
import { isOpen } from '../logic';
import { Empty, ErrorBox, Loading } from '../components/StateViews';

// PAGE 1: list of polls with filter (all / open / closed) and search
export default function PollsList() {
  const { polls, votes, status, error, reload } = usePolls();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const shown = useFilteredPolls(polls, filter, search);

  if (status === 'loading') return <Loading />;
  if (status === 'error') return <ErrorBox message={error} onRetry={reload} />;

  return (
    <section>
      <h1>All polls</h1>

      <div className="card filters">
        <label htmlFor="search">Search</label>
        <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />

        <fieldset className="row">
          <legend>Show</legend>
          {['all', 'open', 'closed'].map((value) => (
            <label key={value} className="radio">
              <input type="radio" name="filter" checked={filter === value} onChange={() => setFilter(value)} />
              {value[0].toUpperCase() + value.slice(1)}
            </label>
          ))}
        </fieldset>
      </div>

      {shown.length === 0 ? (
        <Empty text="No polls found." />
      ) : (
        <ul className="list">
          {shown.map((poll) => {
            const count = votes.filter((v) => v.pollId === poll.id).length;
            return (
              <li key={poll.id} className="card">
                <span className={isOpen(poll) ? 'badge open' : 'badge'}>{isOpen(poll) ? 'Open' : 'Closed'}</span>
                <h2>
                  <Link to={`/polls/${poll.id}`}>{poll.question}</Link>
                </h2>
                <p className="muted">
                  {count} votes · closes {new Date(poll.closesAt).toLocaleString()}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
