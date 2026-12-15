import { formatPercent } from '../logic/results';

/** Horizontal bars: one per option, with the number of votes and the percentage. */
export default function ResultBars({ results }) {
  return (
    <ul className="result-list" aria-label="Results by option">
      {results.rows.map((row) => {
        const leader = results.leaders.includes(row.optionId);
        return (
          <li key={row.optionId} className={`result-row${leader ? ' is-leader' : ''}`}>
            <div className="result-label">
              <span className="result-text">
                {row.text}
                {leader && <span className="leader-tag"> · leading</span>}
              </span>
              <span className="result-numbers">
                <strong>{formatPercent(row.percent)}</strong> ({row.count} {row.count === 1 ? 'vote' : 'votes'})
              </span>
            </div>
            <div
              className="bar"
              role="meter"
              aria-label={`${row.text}: ${formatPercent(row.percent)}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={row.percent}
            >
              <div className="bar-fill" style={{ width: `${row.percent}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
