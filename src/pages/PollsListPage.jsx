import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePolls } from '../context/PollsContext';
import { useFilteredPolls } from '../hooks/useFilteredPolls';
import { useNow } from '../hooks/useNow';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import PollCard from '../components/PollCard';
import { EmptyState, ErrorState, Loading } from '../components/StateViews';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
];

export default function PollsListPage() {
  useDocumentTitle('All polls');
  const { polls, votes, status, error, reload } = usePolls();
  const now = useNow();
  const location = useLocation();

  // LOCAL STATE: search text, filter and sort belong only to this page.
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  const { visible, total, openCount, closedCount } = useFilteredPolls(
    polls,
    votes,
    { query, status: filter, sort },
    now,
  );

  const flash = location.state?.flash;

  return (
    <section aria-labelledby="page-title">
      <div className="page-head">
        <h1 id="page-title">All polls</h1>
        <Link to="/polls/new" className="btn btn-primary">
          + New poll
        </Link>
      </div>

      {flash && (
        <div className="notice notice-success" role="status">
          <p>{flash}</p>
        </div>
      )}

      <div className="toolbar card">
        <div className="field">
          <label htmlFor="search">Search by question</label>
          <input
            id="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="For example: exam"
          />
        </div>

        <fieldset className="filter-group">
          <legend>Show</legend>
          {FILTERS.map((f) => (
            <label key={f.value} className="chip-radio">
              <input
                type="radio"
                name="status-filter"
                value={f.value}
                checked={filter === f.value}
                onChange={() => setFilter(f.value)}
              />
              <span>
                {f.label}
                {f.value === 'open' && ` (${openCount})`}
                {f.value === 'closed' && ` (${closedCount})`}
                {f.value === 'all' && ` (${total})`}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="closing">Closing soonest</option>
            <option value="votes">Most votes</option>
          </select>
        </div>
      </div>

      {status === 'loading' && <Loading label="Loading polls…" />}

      {status === 'error' && <ErrorState message={error} onRetry={reload} />}

      {status === 'ready' && total === 0 && (
        <EmptyState title="No polls yet">
          <p>Create the first poll to start voting.</p>
          <Link to="/polls/new" className="btn btn-primary">
            Create a poll
          </Link>
        </EmptyState>
      )}

      {status === 'ready' && total > 0 && visible.length === 0 && (
        <EmptyState title="No polls match">
          <p>Try another search word or choose “All”.</p>
        </EmptyState>
      )}

      {status === 'ready' && visible.length > 0 && (
        <>
          <p className="muted" aria-live="polite">
            Showing {visible.length} of {total} polls
          </p>
          <ul className="poll-grid">
            {visible.map(({ poll, open, voteCount }) => (
              <PollCard key={poll.id} poll={poll} open={open} voteCount={voteCount} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
